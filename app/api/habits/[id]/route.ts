
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = {
  params: Promise<{ id: string }>;
};

// EDIT HABIT
export async function PATCH(
  request: Request,
  { params }: RouteContext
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

    const data: {
      title?: string;
      emoji?: string;
      xpReward?: number;
    } = {};

    if (body.title !== undefined) {
      if (
        typeof body.title !== "string" ||
        !body.title.trim() ||
        body.title.trim().length > 80
      ) {
        return NextResponse.json(
          { message: "Enter a valid habit name (maximum 80 characters)." },
          { status: 400 }
        );
      }

      data.title = body.title.trim();
    }

    if (body.emoji !== undefined) {
      if (
        typeof body.emoji !== "string" ||
        !body.emoji.trim() ||
        body.emoji.length > 20
      ) {
        return NextResponse.json(
          { message: "Enter a valid emoji." },
          { status: 400 }
        );
      }

      data.emoji = body.emoji.trim();
    }

    if (body.xpReward !== undefined) {
      const xpReward = Number(body.xpReward);

      if (
        !Number.isInteger(xpReward) ||
        xpReward < 5 ||
        xpReward > 100
      ) {
        return NextResponse.json(
          { message: "XP reward must be between 5 and 100." },
          { status: 400 }
        );
      }

      data.xpReward = xpReward;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { message: "No changes provided." },
        { status: 400 }
      );
    }

    const result = await prisma.habit.updateMany({
      where: {
        id: habitId,
        userId: user.id,
        isActive: true,
      },
      data,
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Habit not found." },
        { status: 404 }
      );
    }

    const habit = await prisma.habit.findUnique({
      where: { id: habitId },
      include: { logs: true },
    });

    return NextResponse.json({
      message: "Habit updated successfully!",
      habit,
    });
  } catch (error) {
    console.error("Update habit error:", error);

    return NextResponse.json(
      { message: "Could not update habit." },
      { status: 500 }
    );
  }
}

// DELETE HABIT (SOFT DELETE)
export async function DELETE(
  request: Request,
  { params }: RouteContext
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

    const result = await prisma.habit.updateMany({
      where: {
        id: habitId,
        userId: user.id,
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { message: "Habit not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Habit deleted successfully!",
    });
  } catch (error) {
    console.error("Delete habit error:", error);

    return NextResponse.json(
      { message: "Could not delete habit." },
      { status: 500 }
    );
  }
}
