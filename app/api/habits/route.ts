import { connection } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    await connection();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        habits: {
          where: { isActive: true },
          include: { logs: true },
          orderBy: { createdAt: "asc" },
        },
        garden: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    if (user.habits.length === 0) {
      const starterHabits = [
        { title: "Drink 2L water", emoji: "💧", xpReward: 20 },
        { title: "Read for 20 minutes", emoji: "📚", xpReward: 30 },
        { title: "Exercise", emoji: "🏃‍♀️", xpReward: 25 },
        { title: "Meditate", emoji: "🧘", xpReward: 20 },
        { title: "Sleep on time", emoji: "🌙", xpReward: 25 },
      ];

      await prisma.habit.createMany({
        data: starterHabits.map((habit) => ({
          ...habit,
          userId: user.id,
        })),
      });
    }

    const habits = await prisma.habit.findMany({
      where: { userId: user.id, isActive: true },
      include: { logs: true },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      habits,
      garden: user.garden,
    });
  } catch (error) {
    console.error("Fetch habits error:", error);

    return NextResponse.json(
      { message: "Could not fetch habits." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const emoji =
      typeof body.emoji === "string" && body.emoji.trim()
        ? body.emoji.trim()
        : "🌱";

    const xpReward = Number(body.xpReward ?? 20);

    if (!title || title.length > 80) {
      return NextResponse.json(
        { message: "Enter a habit name (maximum 80 characters)." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(xpReward) || xpReward < 5 || xpReward > 100) {
      return NextResponse.json(
        { message: "XP reward must be between 5 and 100." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    const habit = await prisma.habit.create({
      data: {
        title,
        emoji,
        xpReward,
        userId: user.id,
      },
      include: { logs: true },
    });

    return NextResponse.json(
      {
        message: "Habit created successfully!",
        habit,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create habit error:", error);

    return NextResponse.json(
      { message: "Could not create habit." },
      { status: 500 }
    );
  }
}
