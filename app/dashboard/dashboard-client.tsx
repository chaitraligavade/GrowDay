
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { signOut } from "next-auth/react";

type HabitLog = {
  id: number;
  date: string;
  completed: boolean;
};

type Habit = {
  id: number;
  title: string;
  emoji: string;
  xpReward: number;
  logs: HabitLog[];
};

type Garden = {
  xp: number;
  coins: number;
  level: number;
};

const availableEmojis = [
  "🌱", "💧", "📚", "🏃‍♀️", "🧘",
  "🌙", "🎨", "💻", "🥗", "❤️",
];

const xpOptions = [5, 10, 20, 30, 40, 50, 75, 100];

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function calculateStreaks(habits: Habit[], today: string) {
  const completedDates = new Set<string>();

  habits.forEach((habit) => {
    habit.logs.forEach((log) => {
      if (log.completed) {
        completedDates.add(log.date.slice(0, 10));
      }
    });
  });

  const toUTCDate = (date: string) => {
    const [year, month, day] = date.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };

  const oneDay = 24 * 60 * 60 * 1000;
  const dates = Array.from(completedDates).sort();

  let currentStreak = 0;

  let checkDate = completedDates.has(today)
    ? today
    : new Date(toUTCDate(today) - oneDay)
        .toISOString()
        .slice(0, 10);

  while (completedDates.has(checkDate)) {
    currentStreak++;

    checkDate = new Date(toUTCDate(checkDate) - oneDay)
      .toISOString()
      .slice(0, 10);
  }

  let longestStreak = 0;
  let runningStreak = 0;
  let previousDate = "";

  dates.forEach((date) => {
    if (
      previousDate &&
      toUTCDate(date) - toUTCDate(previousDate) === oneDay
    ) {
      runningStreak++;
    } else {
      runningStreak = 1;
    }

    longestStreak = Math.max(longestStreak, runningStreak);
    previousDate = date;
  });

  return { currentStreak, longestStreak };
}

export default function DashboardClient({ name }: { name: string }) {
  const [habits, setHabits] = useState<Habit[]>([]);

  const [garden, setGarden] = useState<Garden>({
    xp: 0,
    coins: 0,
    level: 1,
  });

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newEmoji, setNewEmoji] = useState("🌱");
  const [newXP, setNewXP] = useState(20);
  const [savingHabit, setSavingHabit] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editEmoji, setEditEmoji] = useState("🌱");
  const [editXP, setEditXP] = useState(20);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingId, setDeletingId] = useState<number | null>(null);

  const today = getTodayDate();

  async function loadHabits() {
    try {
      setError("");

      const response = await fetch("/api/habits");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load habits.");
      }

      setHabits(data.habits);

      if (data.garden) {
        setGarden(data.garden);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHabits();
  }, []);

  const completed = habits.filter((habit) =>
    habit.logs.some(
      (log) => log.completed && log.date.slice(0, 10) === today
    )
  );

  const { currentStreak, longestStreak } = calculateStreaks(
    habits,
    today
  );

  async function toggleHabit(habit: Habit) {
    const done = habit.logs.some(
      (log) => log.completed && log.date.slice(0, 10) === today
    );

    setUpdatingId(habit.id);
    setError("");

    try {
      const response = await fetch(
        `/api/habits/${habit.id}/complete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            completed: !done,
            date: today,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update habit.");
      }

      setHabits((previous) =>
        previous.map((item) => {
          if (item.id !== habit.id) return item;

          const updatedLogs = done
            ? item.logs.filter(
                (log) => log.date.slice(0, 10) !== today
              )
            : [
                ...item.logs,
                {
                  id: Date.now(),
                  date: `${today}T00:00:00.000Z`,
                  completed: true,
                },
              ];

          return {
            ...item,
            logs: updatedLogs,
          };
        })
      );

      if (data.garden) {
        setGarden(data.garden);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function addHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!newTitle.trim()) {
      setError("Please enter a habit name.");
      return;
    }

    setSavingHabit(true);
    setError("");

    try {
      const response = await fetch("/api/habits", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTitle,
          emoji: newEmoji,
          xpReward: newXP,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add habit.");
      }

      setHabits((previous) => [...previous, data.habit]);

      setNewTitle("");
      setNewEmoji("🌱");
      setNewXP(20);
      setShowForm(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSavingHabit(false);
    }
  }

  function startEditing(habit: Habit) {
    setEditingId(habit.id);
    setEditTitle(habit.title);
    setEditEmoji(habit.emoji);
    setEditXP(habit.xpReward);
    setShowForm(false);
    setError("");
  }

  async function saveEdit(habitId: number) {
    if (!editTitle.trim()) {
      setError("Please enter a habit name.");
      return;
    }

    setSavingEdit(true);
    setError("");

    try {
      const response = await fetch(`/api/habits/${habitId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: editTitle,
          emoji: editEmoji,
          xpReward: editXP,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update habit.");
      }

      setHabits((previous) =>
        previous.map((item) =>
          item.id === habitId ? data.habit : item
        )
      );

      setEditingId(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSavingEdit(false);
    }
  }

  async function deleteHabit(habitId: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this habit?"
    );

    if (!confirmed) return;

    setDeletingId(habitId);
    setError("");

    try {
      const response = await fetch(`/api/habits/${habitId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete habit.");
      }

      setHabits((previous) =>
        previous.filter((habit) => habit.id !== habitId)
      );

      if (editingId === habitId) {
        setEditingId(null);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#fff9ed] p-5 text-[#493c53] md:p-10">

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black text-[#628c63]">
          🌱 GrowDay
        </h1>

        <div className="flex flex-wrap items-center gap-3 font-bold">
          <span className="rounded-xl bg-yellow-100 px-4 py-3">
            ⭐ Level {garden.level}
          </span>

          <span className="rounded-xl bg-orange-100 px-4 py-3">
            🪙 {garden.coins}
          </span>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="rounded-xl bg-red-100 px-4 py-3 text-red-700 transition hover:bg-red-200"
          >
            Logout ↗
          </button>
        </div>
      </header>

      {/* DASHBOARD NAVIGATION */}
      <nav className="mt-6 flex flex-wrap gap-3">
        <a
          href="/dashboard"
          className="rounded-xl bg-green-100 px-5 py-3 font-bold text-green-800 hover:bg-green-200"
        >
          🏡 Dashboard
        </a>

        <a
          href="/dashboard/history"
          className="rounded-xl bg-purple-100 px-5 py-3 font-bold text-purple-800 hover:bg-purple-200"
        >
          📅 Habit History
        </a>

        <a
          href="/dashboard/achievements"
          className="rounded-xl bg-yellow-100 px-5 py-3 font-bold text-yellow-800 hover:bg-yellow-200"
        >
          🏆 Achievements
        </a>

        <a
          href="/dashboard/analytics"
          className="rounded-xl bg-blue-100 px-5 py-3 font-bold text-blue-800 hover:bg-blue-200"
        >
          📊 Analytics
        </a>
      </nav>

      {/* WELCOME */}
      <section className="mt-10">
        <h2 className="text-3xl font-black">
          Hey, {name || "Gardener"}! 🌻
        </h2>

        <p className="mt-2 text-[#8b7e91]">
          Every small step makes your garden grow.
        </p>
      </section>

      {/* STATISTICS */}
      <section className="mt-8 grid gap-5 md:grid-cols-3">

        <div className="rounded-3xl bg-pink-100 p-6">
          <p className="font-bold">🔥 Current Streak</p>

          <p className="mt-3 text-4xl font-black">
            {currentStreak} {currentStreak === 1 ? "Day" : "Days"}
          </p>

          <p className="mt-2 text-sm">
            {currentStreak > 0
              ? "Keep your streak alive! 🔥"
              : "Complete a habit to start your streak!"}
          </p>

          <div className="mt-4 border-t border-pink-200 pt-3">
            <p className="text-sm font-bold">
              🏆 Longest Streak: {longestStreak}{" "}
              {longestStreak === 1 ? "Day" : "Days"}
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-purple-100 p-6">
          <p className="font-bold">⭐ Experience Points</p>

          <p className="mt-3 text-4xl font-black">
            {garden.xp} XP
          </p>

          <p className="mt-2 text-sm">
            Earn XP by completing habits
          </p>
        </div>

        <div className="rounded-3xl bg-yellow-100 p-6">
          <p className="font-bold">🌼 Daily Progress</p>

          <p className="mt-3 text-4xl font-black">
            {completed.length}/{habits.length}
          </p>

          <p className="mt-2 text-sm">
            Habits completed today
          </p>
        </div>

      </section>

      {/* MAIN CONTENT */}
      <section className="mt-8 grid gap-6 lg:grid-cols-2">

        {/* HABITS */}
        <div className="rounded-3xl bg-white p-7 shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-2xl font-black">
              Today's Habits 📝
            </h3>

            <button
              onClick={() => {
                setShowForm(!showForm);
                setEditingId(null);
                setError("");
              }}
              className="rounded-xl bg-[#628c63] px-4 py-3 font-bold text-white transition hover:bg-[#4f7550]"
            >
              {showForm ? "✕ Close" : "＋ Add Habit"}
            </button>
          </div>

          <p className="mb-6 mt-2 text-sm text-[#95899a]">
            Complete your tasks to earn XP!
          </p>

          {error && (
            <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* ADD HABIT */}
          {showForm && (
            <form
              onSubmit={addHabit}
              className="mb-6 space-y-4 rounded-2xl bg-[#f1f7ec] p-5"
            >
              <h4 className="text-lg font-black text-[#527b55]">
                Create a New Habit 🌱
              </h4>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Habit Name
                </label>

                <input
                  type="text"
                  maxLength={80}
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Learn something new"
                  className="w-full rounded-xl border border-[#d6e5cf] bg-white p-3 outline-none focus:border-[#628c63]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  Choose an Emoji
                </label>

                <div className="flex flex-wrap gap-2">
                  {availableEmojis.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setNewEmoji(emoji)}
                      className={`rounded-xl p-3 text-2xl ${
                        newEmoji === emoji
                          ? "bg-[#c5e4b6] ring-2 ring-[#628c63]"
                          : "bg-white hover:bg-[#e3f2dc]"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold">
                  XP Reward
                </label>

                <select
                  value={newXP}
                  onChange={(e) => setNewXP(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#d6e5cf] bg-white p-3 outline-none"
                >
                  {xpOptions.map((xp) => (
                    <option key={xp} value={xp}>
                      {xp} XP
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={savingHabit}
                className="w-full rounded-xl bg-[#628c63] p-3 font-bold text-white transition hover:bg-[#4f7550] disabled:opacity-60"
              >
                {savingHabit ? "Saving..." : "🌷 Save My Habit"}
              </button>
            </form>
          )}

          {/* HABIT LIST */}
          {loading ? (
            <p className="py-8 text-center text-[#95899a]">
              Loading your garden... 🌱
            </p>
          ) : habits.length === 0 ? (
            <p className="py-8 text-center text-[#95899a]">
              No habits found yet. 🌱
            </p>
          ) : (
            <div className="space-y-4">
              {habits.map((habit) => {
                const done = habit.logs.some(
                  (log) =>
                    log.completed &&
                    log.date.slice(0, 10) === today
                );

                return (
                  <div
                    key={habit.id}
                    className={`rounded-2xl p-4 ${
                      done ? "bg-[#e3f2dc]" : "bg-[#fff7ed]"
                    }`}
                  >
                    {editingId === habit.id ? (
                      <div className="space-y-3">
                        <h4 className="font-black text-[#527b55]">
                          Edit Habit ✏️
                        </h4>

                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          maxLength={80}
                          placeholder="Habit name"
                          className="w-full rounded-xl border border-[#d6e5cf] bg-white p-3 outline-none"
                        />

                        <div>
                          <p className="mb-2 text-sm font-bold">
                            Choose Emoji
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {availableEmojis.map((emoji) => (
                              <button
                                key={emoji}
                                type="button"
                                onClick={() => setEditEmoji(emoji)}
                                className={`rounded-lg p-2 text-xl ${
                                  editEmoji === emoji
                                    ? "bg-[#c5e4b6] ring-2 ring-[#628c63]"
                                    : "bg-white"
                                }`}
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="mb-2 text-sm font-bold">
                            XP Reward
                          </p>

                          <select
                            value={editXP}
                            onChange={(e) =>
                              setEditXP(Number(e.target.value))
                            }
                            className="w-full rounded-xl border bg-white p-3"
                          >
                            {xpOptions.map((xp) => (
                              <option key={xp} value={xp}>
                                {xp} XP
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => saveEdit(habit.id)}
                            disabled={savingEdit}
                            className="flex-1 rounded-xl bg-[#628c63] p-3 font-bold text-white hover:bg-[#4f7550] disabled:opacity-60"
                          >
                            {savingEdit ? "Saving..." : "Save Changes"}
                          </button>

                          <button
                            onClick={() => setEditingId(null)}
                            disabled={savingEdit}
                            className="rounded-xl bg-gray-200 px-4 font-bold"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          disabled={
                            updatingId !== null ||
                            deletingId !== null
                          }
                          onClick={() => toggleHabit(habit)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left disabled:opacity-60"
                        >
                          <span className="text-2xl">
                            {habit.emoji}
                          </span>

                          <span className="min-w-0">
                            <span
                              className={`block font-bold ${
                                done ? "line-through" : ""
                              }`}
                            >
                              {habit.title}
                            </span>

                            <span className="text-sm font-bold text-[#71966a]">
                              {updatingId === habit.id
                                ? "Saving..."
                                : done
                                  ? "✓ Done"
                                  : `+${habit.xpReward} XP`}
                            </span>
                          </span>
                        </button>

                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditing(habit)}
                            disabled={deletingId !== null}
                            title="Edit habit"
                            className="rounded-lg bg-blue-100 px-3 py-2 text-sm font-bold text-blue-700 transition hover:bg-blue-200 disabled:opacity-50"
                          >
                            ✏️
                          </button>

                          <button
                            onClick={() => deleteHabit(habit.id)}
                            disabled={deletingId !== null}
                            title="Delete habit"
                            className="rounded-lg bg-red-100 px-3 py-2 text-sm font-bold text-red-700 transition hover:bg-red-200 disabled:opacity-50"
                          >
                            {deletingId === habit.id ? "..." : "🗑️"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* GARDEN */}
        <div className="rounded-3xl border-4 border-white bg-[#dff0d5] p-7 shadow-sm">
          <h3 className="text-2xl font-black text-[#527b55]">
            My Little Garden 🌷
          </h3>

          <p className="mt-2 text-sm text-[#718b6d]">
            Your habits are bringing life to your garden!
          </p>

          <div className="mt-10 flex min-h-56 flex-wrap items-end justify-center gap-5 rounded-3xl bg-[#c5e4b6] p-6 text-5xl">
            <span>🌱</span>
            <span>{completed.length >= 1 ? "🌷" : "🪴"}</span>
            <span>{completed.length >= 2 ? "🌻" : "🌱"}</span>
            <span>{completed.length >= 3 ? "🌼" : "🪴"}</span>
            <span>{completed.length >= 4 ? "🌸" : "🌱"}</span>
          </div>

          <div className="mt-6 rounded-2xl bg-white/80 p-4 text-center font-bold text-[#527b55]">
            {completed.length === habits.length && habits.length > 0
              ? "Amazing! Your garden is blooming! 🎉"
              : "Keep completing habits to grow your garden! 🌱"}
          </div>
        </div>
      </section>
    </main>
  );
}
