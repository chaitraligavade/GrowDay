import { connection } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

function calculateLongestStreak(dates: string[]) {
  const uniqueDates = [...new Set(dates)].sort();

  let longest = 0;
  let current = 0;
  let previous = "";

  const oneDay = 24 * 60 * 60 * 1000;

  for (const date of uniqueDates) {
    const [year, month, day] = date.split("-").map(Number);
    const currentTime = Date.UTC(year, month - 1, day);

    const [prevYear, prevMonth, prevDay] = previous
      ? previous.split("-").map(Number)
      : [0, 0, 0];

    const previousTime = previous
      ? Date.UTC(prevYear, prevMonth - 1, prevDay)
      : 0;

    if (previous && currentTime - previousTime === oneDay) {
      current++;
    } else {
      current = 1;
    }

    longest = Math.max(longest, current);
    previous = date;
  }

  return longest;
}

export async function GET() {
  await connection();

  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 }
      );
    }

    // Get user's habits and achievements
    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      include: {
        habits: {
          include: {
            logs: {
              where: {
                completed: true,
              },
              select: {
                date: true,
              },
            },
          },
        },
        achievements: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    // Collect completed dates
    const completedDates = user.habits.flatMap((habit) =>
      habit.logs.map((log) => log.date.toISOString().slice(0, 10))
    );

    const uniqueDates = [...new Set(completedDates)];

    const totalCompletions = completedDates.length;

    const longestStreak = calculateLongestStreak(uniqueDates);

    // Define achievements
    const achievementList = [
      {
        title: "First Step",
        description: "Complete your very first habit.",
        emoji: "🌱",
        unlocked: totalCompletions >= 1,
      },
      {
        title: "Consistency Star",
        description: "Maintain a streak of 7 consecutive days.",
        emoji: "🔥",
        unlocked: longestStreak >= 7,
      },
      {
        title: "Blooming Gardener",
        description: "Complete 50 habits.",
        emoji: "🌸",
        unlocked: totalCompletions >= 50,
      },
      {
        title: "Habit Hero",
        description: "Complete 100 habits.",
        emoji: "🏆",
        unlocked: totalCompletions >= 100,
      },
      {
        title: "Dedicated Gardener",
        description: "Complete habits on 30 different days.",
        emoji: "🌻",
        unlocked: uniqueDates.length >= 30,
      },
    ];

    // Find existing achievements
    const existingTitles = new Set(
      user.achievements.map((item) => item.title)
    );

    // Save newly unlocked achievements
    const newlyUnlocked = achievementList.filter(
      (item) =>
        item.unlocked && !existingTitles.has(item.title)
    );

    if (newlyUnlocked.length > 0) {
      await prisma.achievement.createMany({
        data: newlyUnlocked.map((item) => ({
          title: item.title,
          description: item.description,
          emoji: item.emoji,
          userId: user.id,
        })),
      });
    }

    // Get updated achievements
    const achievements = await prisma.achievement.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        unlockedAt: "asc",
      },
    });

    return NextResponse.json({
      achievements,
      totalCompletions,
      totalActiveDays: uniqueDates.length,
      longestStreak,
      totalAchievements: achievementList.length,
      unlockedCount: achievements.length,
      availableAchievements: achievementList,
    });
  } catch (error) {
    console.error("Achievement API error:", error);

    return NextResponse.json(
      { message: "Something went wrong while loading achievements." },
      { status: 500 }
    );
  }
}
