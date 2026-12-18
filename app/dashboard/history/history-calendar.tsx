
"use client";

import { useMemo, useState } from "react";

type HistoryHabit = {
  id: number;
  title: string;
  emoji: string;
  logs: {
    date: string;
  }[];
};

export default function HistoryCalendar({
  history,
}: {
  history: HistoryHabit[];
}) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return formatDate(today);
  });

  function formatDate(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  const completedByDate = useMemo(() => {
    const result: Record<string, HistoryHabit[]> = {};

    history.forEach((habit) => {
      habit.logs.forEach((log) => {
        if (!result[log.date]) {
          result[log.date] = [];
        }

        if (!result[log.date].some((item) => item.id === habit.id)) {
          result[log.date].push(habit);
        }
      });
    });

    return result;
  }, [history]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthName = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthlyCompletedDays = Object.keys(completedByDate).filter(
    (date) =>
      date.startsWith(monthPrefix) &&
      completedByDate[date].length > 0
  ).length;

  const monthlyCompletions = Object.entries(completedByDate)
    .filter(([date]) => date.startsWith(monthPrefix))
    .reduce((total, [, habits]) => total + habits.length, 0);

  const selectedHabits = completedByDate[selectedDate] || [];

  function changeMonth(direction: number) {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );
  }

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
            📅 Habit History
          </h1>

          <p className="mt-2 text-[#8b7e91]">
            Every little effort deserves to be remembered!
          </p>
        </div>

        <div className="rounded-2xl bg-yellow-100 px-5 py-3 font-bold">
          🌻 GrowDay
        </div>
      </header>

      {/* MONTHLY SUMMARY */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl bg-green-100 p-6">
          <p className="font-bold">🌱 Active Days</p>
          <p className="mt-2 text-4xl font-black">
            {monthlyCompletedDays}
          </p>
          <p className="mt-1 text-sm">
            Days with completed habits
          </p>
        </div>

        <div className="rounded-3xl bg-purple-100 p-6">
          <p className="font-bold">⭐ Total Completions</p>
          <p className="mt-2 text-4xl font-black">
            {monthlyCompletions}
          </p>
          <p className="mt-1 text-sm">
            Habits completed this month
          </p>
        </div>
      </section>

      {/* CALENDAR */}
      <section className="mt-8 rounded-3xl bg-white p-5 shadow-sm md:p-8">

        <div className="mb-7 flex items-center justify-between gap-3">
          <button
            onClick={() => changeMonth(-1)}
            className="rounded-xl bg-[#f1f7ec] px-4 py-3 font-bold hover:bg-[#e3f2dc]"
            aria-label="Previous month"
          >
            ←
          </button>

          <h2 className="text-center text-xl font-black md:text-2xl">
            {monthName}
          </h2>

          <button
            onClick={() => changeMonth(1)}
            disabled={
              year === new Date().getFullYear() &&
              month === new Date().getMonth()
            }
            className="rounded-xl bg-[#f1f7ec] px-4 py-3 font-bold hover:bg-[#e3f2dc] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next month"
          >
            →
          </button>
        </div>

        {/* WEEKDAYS */}
        <div className="grid grid-cols-7 gap-2 text-center">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
            (day) => (
              <div
                key={day}
                className="py-2 text-xs font-black text-[#95899a] sm:text-sm"
              >
                {day}
              </div>
            )
          )}

          {/* CALENDAR DATES */}
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />;
            }

            const date = `${monthPrefix}-${String(day).padStart(2, "0")}`;

            const count = completedByDate[date]?.length || 0;
            const isSelected = selectedDate === date;
            const isToday = formatDate(new Date()) === date;

            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`flex min-h-14 flex-col items-center justify-center rounded-xl p-1 transition sm:min-h-20 ${
                  isSelected
                    ? "bg-[#628c63] text-white ring-2 ring-[#a8c99c]"
                    : count > 0
                      ? "bg-[#dff0d5] text-[#416d43] hover:bg-[#c5e4b6]"
                      : "bg-[#fff9ed] hover:bg-[#f5eddf]"
                } ${
                  isToday && !isSelected
                    ? "border-2 border-[#e8ae58]"
                    : ""
                }`}
              >
                <span className="text-sm font-bold sm:text-base">
                  {day}
                </span>

                {count > 0 && (
                  <span className="mt-1 text-[10px] font-bold sm:text-xs">
                    🌱 {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 text-xs text-[#8b7e91]">
          <span>🟢 Completed habits</span>
          <span>🟠 Today</span>
          <span>🟩 Selected date</span>
        </div>
      </section>

      {/* SELECTED DAY DETAILS */}
      <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">

        <h2 className="text-xl font-black">
          📖 Activity on{" "}
          {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
            "en-IN",
            {
              day: "numeric",
              month: "long",
              year: "numeric",
            }
          )}
        </h2>

        {selectedHabits.length > 0 ? (
          <div className="mt-5 space-y-3">
            {selectedHabits.map((habit) => (
              <div
                key={habit.id}
                className="flex items-center justify-between rounded-2xl bg-[#f1f7ec] p-4"
              >
                <span className="font-bold">
                  {habit.emoji} {habit.title}
                </span>

                <span className="text-sm font-bold text-[#628c63]">
                  ✓ Completed
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl bg-[#fff9ed] p-6 text-center">
            <p className="text-3xl">🌱</p>
            <p className="mt-2 font-bold">
              No completed habits on this day.
            </p>
            <p className="mt-1 text-sm text-[#95899a]">
              Every new day is another chance to grow!
            </p>
          </div>
        )}

      </section>

    </main>
  );
}
