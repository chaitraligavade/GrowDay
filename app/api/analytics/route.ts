import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function isValidDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(new Date(`${date}T00:00:00.000Z`).getTime());
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const session = await auth();

    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const todayParam = request.nextUrl.searchParams.get("today");

    const today = todayParam && isValidDate(todayParam)
      ? todayParam
      : new Date().toISOString().slice(0, 10);

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        habits: {
          include: {
            logs: {
              where: { completed: true },
              orderBy: { date: "asc" },
            },
          },
        },
        garden: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Generate the last 7 dates, including today.
    const weeklyActivity = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(`${today}T00:00:00.000Z`);
      date.setUTCDate(date.getUTCDate() - i);

      const dateKey = date.toISOString().slice(0, 10);

      const completions = user.habits.reduce(
        (total, habit) =>
          total +
          habit.logs.filter(
            (log) => log.date.toISOString().slice(0, 10) === dateKey
          ).length,
        0
      );

      weeklyActivity.push({
        date: dateKey,
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
          timeZone: "UTC",
        }),
        completions,
      });
    }

    const weeklyCompletions = weeklyActivity.reduce(
      (total, day) => total + day.completions,
      0
    );

    const activeDays = weeklyActivity.filter(
      (day) => day.completions > 0
    ).length;

    const mostConsistentHabit = [...user.habits]
      .sort((a, b) => b.logs.length - a.logs.length)[0];

    const totalCompletions = user.habits.reduce(
      (total, habit) => total + habit.logs.length,
      0
    );

    return NextResponse.json({
      weeklyActivity,
      weeklyCompletions,
      activeDays,
      weeklyConsistency: Math.round((activeDays / 7) * 100),
      totalCompletions,
      totalXP: user.garden?.xp ?? 0,
      level: user.garden?.level ?? 1,
      coins: user.garden?.coins ?? 0,
      mostConsistentHabit: mostConsistentHabit
        ? {
            title: mostConsistentHabit.title,
            emoji: mostConsistentHabit.emoji,
            completions: mostConsistentHabit.logs.length,
          }
        : null,
    });
  } catch (error) {
    console.error("Analytics API error:", error);

    return NextResponse.json(
      { error: "Failed to load analytics" },
      { status: 500 }
    );
  }
}
