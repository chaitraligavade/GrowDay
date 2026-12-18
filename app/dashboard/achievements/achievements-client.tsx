
"use client";

import { useEffect, useState } from "react";

type Achievement = {
  id: number;
  title: string;
  description: string;
  emoji: string;
  unlockedAt: string;
};

type AchievementData = {
  achievements: Achievement[];
  totalCompletions: number;
  totalActiveDays: number;
  longestStreak: number;
  totalAchievements: number;
  unlockedCount: number;
  availableAchievements: {
    title: string;
    description: string;
    emoji: string;
    unlocked: boolean;
  }[];
};

export default function AchievementsClient() {
  const [data, setData] = useState<AchievementData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAchievements() {
      try {
        const response = await fetch("/api/achievements");
        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Could not load achievements."
          );
        }

        setData(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadAchievements();
  }, []);

  const unlockedTitles = new Set(
    data?.achievements.map((item) => item.title) ?? []
  );

  return (
    <main className="min-h-screen bg-[#fff9ed] p-5 text-[#493c53] md:p-10">

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <a
            href="/dashboard"
            className="text-sm font-bold text-[#628c63] hover:underline"
          >
            ← Back to Dashboard
          </a>

          <h1 className="mt-3 text-3xl font-black text-[#628c63]">
            🏆 My Achievements
          </h1>

          <p className="mt-2 text-[#8b7e91]">
            Celebrate every milestone in your growth journey!
          </p>
        </div>

        <div className="rounded-2xl bg-yellow-100 px-5 py-3 font-bold">
          🌻 GrowDay
        </div>
      </header>

      {loading ? (
        <div className="mt-12 text-center font-bold">
          Growing your achievements... 🌱
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl bg-red-50 p-5 text-red-600">
          {error}
        </div>
      ) : data ? (
        <>
          {/* PROGRESS SUMMARY */}
          <section className="mt-8 rounded-3xl bg-gradient-to-r from-[#e2f1d9] to-[#fcebd5] p-7">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <p className="font-bold text-[#628c63]">
                  Your Achievement Progress
                </p>

                <h2 className="mt-2 text-4xl font-black">
                  {data.unlockedCount}/{data.totalAchievements}
                </h2>

                <p className="mt-2 text-sm text-[#796f7d]">
                  Badges unlocked. Keep growing! 🌷
                </p>
              </div>

              <div className="text-6xl">🏆</div>
            </div>

            <div className="mt-6 h-4 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[#78a96e] transition-all"
                style={{
                  width: `${
                    data.totalAchievements > 0
                      ? (data.unlockedCount /
                          data.totalAchievements) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </section>

          {/* STATISTICS */}
          <section className="mt-7 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-pink-100 p-5">
              <p className="font-bold">🌸 Total Completions</p>
              <p className="mt-2 text-3xl font-black">
                {data.totalCompletions}
              </p>
            </div>

            <div className="rounded-3xl bg-green-100 p-5">
              <p className="font-bold">🌱 Active Days</p>
              <p className="mt-2 text-3xl font-black">
                {data.totalActiveDays}
              </p>
            </div>

            <div className="rounded-3xl bg-purple-100 p-5">
              <p className="font-bold">🔥 Longest Streak</p>
              <p className="mt-2 text-3xl font-black">
                {data.longestStreak} Days
              </p>
            </div>
          </section>

          {/* BADGES */}
          <section className="mt-9">
            <h2 className="text-2xl font-black">
              Your Badge Collection 🎖️
            </h2>

            <p className="mt-2 text-sm text-[#8b7e91]">
              Unlock all badges by staying consistent.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.availableAchievements.map((achievement) => {
                const unlocked = unlockedTitles.has(
                  achievement.title
                );

                return (
                  <div
                    key={achievement.title}
                    className={`rounded-3xl border-2 p-6 text-center transition hover:-translate-y-1 ${
                      unlocked
                        ? "border-[#c7dfba] bg-[#f0f7eb]"
                        : "border-dashed border-[#e6dce8] bg-white"
                    }`}
                  >
                    <div
                      className={`mx-auto flex h-24 w-24 items-center justify-center rounded-full text-5xl ${
                        unlocked
                          ? "bg-yellow-100"
                          : "bg-gray-100 grayscale opacity-50"
                      }`}
                    >
                      {unlocked ? achievement.emoji : "🔒"}
                    </div>

                    <h3 className="mt-5 text-xl font-black">
                      {achievement.title}
                    </h3>

                    <p className="mt-2 text-sm text-[#8b7e91]">
                      {achievement.description}
                    </p>

                    <div
                      className={`mt-5 inline-block rounded-full px-4 py-2 text-xs font-black ${
                        unlocked
                          ? "bg-green-200 text-green-800"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {unlocked
                        ? "✓ UNLOCKED"
                        : "🔒 LOCKED"}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* UNLOCKED HISTORY */}
          <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black">
              🎉 Recently Unlocked
            </h2>

            {data.achievements.length > 0 ? (
              <div className="mt-5 space-y-3">
                {data.achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#fff9ed] p-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">
                        {achievement.emoji}
                      </span>

                      <div>
                        <p className="font-bold">
                          {achievement.title}
                        </p>

                        <p className="text-sm text-[#8b7e91]">
                          {achievement.description}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-[#628c63]">
                      {new Date(
                        achievement.unlockedAt
                      ).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#8b7e91]">
                Your first badge is waiting! Complete a habit to unlock it. 🌱
              </p>
            )}
          </section>
        </>
      ) : null}
    </main>
  );
}
