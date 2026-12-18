
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const habitId = Number(id);

    if (!Number.isInteger(habitId) || habitId <= 0) {
      return NextResponse.json(
        { message: "Invalid habit ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { completed, date } = body;

    if (typeof completed !== "boolean") {
      return NextResponse.json(
        { message: "Invalid completion status." },
        { status: 400 }
      );
    }

    if (
      typeof date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return NextResponse.json(
        { message: "Invalid date." },
        { status: 400 }
      );
    }

    const completionDate = new Date(`${date}T00:00:00.000Z`);

    if (
      Number.isNaN(completionDate.getTime()) ||
      completionDate.toISOString().slice(0, 10) !== date
    ) {
      return NextResponse.json(
        { message: "Invalid date." },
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

    const habit = await prisma.habit.findFirst({
      where: {
        id: habitId,
        userId: user.id,
        isActive: true,
      },
    });

    if (!habit) {
      return NextResponse.json(
        { message: "Habit not found." },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const existingLog = await tx.habitLog.findUnique({
        where: {
          habitId_date: {
            habitId,
            date: completionDate,
          },
        },
      });

      if (completed && !existingLog) {
        await tx.habitLog.create({
          data: {
            habitId,
            date: completionDate,
            completed: true,
          },
        });

        await tx.garden.update({
          where: { userId: user.id },
          data: {
            xp: { increment: habit.xpReward },
            coins: { increment: 10 },
          },
        });
      }

      if (!completed && existingLog) {
        await tx.habitLog.delete({
          where: { id: existingLog.id },
        });

        await tx.garden.update({
          where: { userId: user.id },
          data: {
            xp: { decrement: habit.xpReward },
            coins: { decrement: 10 },
          },
        });
      }

      return {
        completed,
        xpReward: habit.xpReward,
      };
    });

    const garden = await prisma.garden.findUnique({
      where: { userId: user.id },
    });

    return NextResponse.json({
      message: "Habit updated successfully!",
      ...result,
      garden,
    });
  } catch (error) {
    console.error("Habit completion error:", error);

    return NextResponse.json(
      { message: "Could not update habit." },
      { status: 500 }
    );
  }
}
