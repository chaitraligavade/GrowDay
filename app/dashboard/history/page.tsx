export const instant = false;
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import HistoryCalendar from "./history-calendar";

export default async function HistoryPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      habits: {
        select: {
          id: true,
          title: true,
          emoji: true,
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
    },
  });

  const history = (user?.habits ?? []).map((habit) => ({
    id: habit.id,
    title: habit.title,
    emoji: habit.emoji,
    logs: habit.logs.map((log) => ({
      date: log.date.toISOString().slice(0, 10),
    })),
  }));

  return <HistoryCalendar history={history} />;
}
