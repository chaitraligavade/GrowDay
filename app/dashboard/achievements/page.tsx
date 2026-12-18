export const instant = false;
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import AchievementsClient from "./achievements-client";

export default async function AchievementsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return <AchievementsClient />;
}
