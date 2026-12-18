
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type AnalyticsData = {
  weeklyActivity: {
    date: string;
    day: string;
    completions: number;
  }[];
  weeklyCompletions: number;
  activeDays: number;
  weeklyConsistency: number;
  totalCompletions: number;
  totalXP: number;
  level: number;
  coins: number;
  mostConsistentHabit: {
    title: string;
    emoji: string;
    completions: number;
  } | null;
};

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function AnalyticsClient() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const today = getLocalDate();

        const response = await fetch(
          `/api/analytics?today=${today}`
        );

        if (!response.ok) {
          throw new Error("Could not load analytics.");
        }

        const result = await response.json();
        setData(result);
      } catch {
        setError("Something went wrong while loading your analytics.");
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#fffdf5] flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-3 animate-bounce">🌱</div>
          <p className="text-green-800 font-semibold">
            Growing your analytics...
          </p>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-[#fffdf5] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-sm p-8 text-center max-w-md">
          <div className="text-5xl mb-4">🥺</div>
          <h2 className="text-xl font-bold text-green-900 mb-2">
            Analytics unavailable
          </h2>
          <p className="text-gray-500 mb-5">
            {error || "Please try again."}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-green-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  const maxCompletions = Math.max(
    ...data.weeklyActivity.map((day) => day.completions),
    1
  );

  return (
    <main className="min-h-screen bg-[#fffdf5] px-4 py-6 md:px-8 md:py-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-green-700 font-semibold text-sm">
              🌿 YOUR GROWTH JOURNEY
            </p>
            <h1 className="text-3xl md:text-4xl font-extrabold text-green-950 mt-1">
              My Analytics 📊
            </h1>
            <p className="text-gray-500 mt-2">
              Every small step helps your garden grow.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="bg-green-700 hover:bg-green-800 text-white px-5 py-3 rounded-xl font-semibold text-center transition"
          >
            ← Back to Dashboard
          </Link>
        </header>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">

          <div className="bg-[#e9f7e9] rounded-3xl p-5 border border-green-100">
            <div className="text-3xl mb-3">⭐</div>
            <p className="text-sm text-green-800 font-medium">
              Total Experience
            </p>
            <h2 className="text-3xl font-extrabold text-green-950 mt-1">
              {data.totalXP} XP
            </h2>
            <p className="text-xs text-green-700 mt-2">
              Level {data.level} Gardener
            </p>
          </div>

          <div className="bg-[#fff2d9] rounded-3xl p-5 border border-yellow-100">
            <div className="text-3xl mb-3">🔥</div>
            <p className="text-sm text-yellow-800 font-medium">
              Active Days
            </p>
            <h2 className="text-3xl font-extrabold text-yellow-950 mt-1">
              {data.activeDays}/7
            </h2>
            <p className="text-xs text-yellow-800 mt-2">
              Days active this week
            </p>
          </div>

          <div className="bg-[#eaf2ff] rounded-3xl p-5 border border-blue-100">
            <div className="text-3xl mb-3">✅</div>
            <p className="text-sm text-blue-800 font-medium">
              Total Completions
            </p>
            <h2 className="text-3xl font-extrabold text-blue-950 mt-1">
              {data.totalCompletions}
            </h2>
            <p className="text-xs text-blue-800 mt-2">
              Habits completed overall
            </p>
          </div>

          <div className="bg-[#f5eaff] rounded-3xl p-5 border border-purple-100">
            <div className="text-3xl mb-3">🪙</div>
            <p className="text-sm text-purple-800 font-medium">
              Garden Coins
            </p>
            <h2 className="text-3xl font-extrabold text-purple-950 mt-1">
              {data.coins}
            </h2>
            <p className="text-xs text-purple-800 mt-2">
              Earned through consistency
            </p>
          </div>

        </section>

        {/* Weekly Activity Chart */}
        <section className="bg-white rounded-3xl p-5 md:p-7 shadow-sm border border-green-100 mb-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-7">
            <div>
              <h2 className="text-xl font-bold text-green-950">
                Weekly Activity 🌻
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Your completed habits over the last 7 days.
              </p>
            </div>

            <div className="bg-green-50 text-green-800 rounded-xl px-4 py-2 text-sm font-semibold">
              {data.weeklyCompletions} completions
            </div>
          </div>

          <div className="h-56 flex items-end justify-around gap-2 sm:gap-5 border-b border-gray-100 pb-2">
            {data.weeklyActivity.map((day) => {
              const height =
                day.completions === 0
                  ? 5
                  : Math.max(
                      (day.completions / maxCompletions) * 100,
                      12
                    );

              const isToday = day.date === getLocalDate();

              return (
                <div
                  key={day.date}
                  className="flex-1 h-full flex flex-col items-center justify-end gap-2"
                >
                  <span className="text-xs font-bold text-green-900">
                    {day.completions > 0 ? day.completions : ""}
                  </span>

                  <div className="w-full max-w-12 h-36 flex items-end">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-500 ${
                        isToday
                          ? "bg-yellow-400"
                          : "bg-green-400"
                      }`}
                      style={{ height: `${height}%` }}
                      title={`${day.completions} completions`}
                    />
                  </div>

                  <span
                    className={`text-xs font-semibold ${
                      isToday ? "text-yellow-700" : "text-gray-500"
                    }`}
                  >
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>

          {data.weeklyCompletions === 0 && (
            <p className="text-center text-sm text-gray-400 mt-5">
              Your activity will appear here once you complete a habit. 🌱
            </p>
          )}
        </section>

        {/* Consistency and Most Consistent Habit */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-7">

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-green-100">
            <h2 className="text-xl font-bold text-green-950 mb-2">
              Weekly Consistency 🎯
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              Percentage of days you completed at least one habit.
            </p>

            <div className="flex items-center gap-5">
              <div className="relative w-28 h-28 shrink-0 rounded-full flex items-center justify-center"
                style={{
                  background: `conic-gradient(#22a35a ${data.weeklyConsistency * 3.6}deg, #e5f3e8 0deg)`,
                }}
              >
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
                  <span className="text-2xl font-extrabold text-green-900">
                    {data.weeklyConsistency}%
                  </span>
                </div>
              </div>

              <div>
                <p className="font-bold text-green-950">
                  {data.weeklyConsistency >= 80
                    ? "Amazing growth! 🌳"
                    : data.weeklyConsistency >= 40
                    ? "Keep blooming! 🌼"
                    : "Every day is a new start! 🌱"}
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  You were active on {data.activeDays} out of 7 days.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#f0f8e9] rounded-3xl p-6 border border-green-100">
            <h2 className="text-xl font-bold text-green-950 mb-2">
              Your Star Habit 🏆
            </h2>
            <p className="text-sm text-green-800 mb-5">
              The habit with the most recorded completions.
            </p>

            {data.mostConsistentHabit &&
            data.mostConsistentHabit.completions > 0 ? (
              <div className="flex items-center gap-4 bg-white rounded-2xl p-4">
                <div className="w-16 h-16 rounded-2xl bg-yellow-100 flex items-center justify-center text-4xl">
                  {data.mostConsistentHabit.emoji}
                </div>

                <div>
                  <h3 className="font-bold text-green-950 text-lg">
                    {data.mostConsistentHabit.title}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Completed {data.mostConsistentHabit.completions} times
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-5 text-center">
                <p className="text-4xl mb-2">🌱</p>
                <p className="text-sm text-gray-500">
                  Complete some habits to discover your star habit!
                </p>
              </div>
            )}
          </div>

        </section>

        {/* Weekly Summary */}
        <section className="bg-gradient-to-r from-green-700 to-green-600 rounded-3xl p-6 md:p-8 text-white mb-8">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-3xl">🌈</span>
            <h2 className="text-2xl font-bold">
              Your Weekly Summary
            </h2>
          </div>

          <p className="text-green-50 leading-relaxed">
            You completed <strong>{data.weeklyCompletions} habits</strong>{" "}
            this week and stayed active for{" "}
            <strong>{data.activeDays} days</strong>. Your garden has
            reached <strong>Level {data.level}</strong> with{" "}
            <strong>{data.totalXP} XP</strong>.
            Keep showing up for yourself. Every little effort counts!
          </p>

          <Link
            href="/dashboard"
            className="inline-block mt-6 bg-white text-green-800 px-6 py-3 rounded-xl font-bold hover:bg-green-50 transition"
          >
            Continue Growing 🌱
          </Link>
        </section>

        <footer className="text-center text-sm text-gray-400 pb-4">
          GrowDay · Grow your habits. Grow your garden. 🌷
        </footer>

      </div>
    </main>
  );
}
