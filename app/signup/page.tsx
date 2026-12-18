
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function Signup() {
  const router = useRouter();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    const formData = new FormData(event.currentTarget);

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      // Register the new user
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Registration failed.");
        setLoading(false);
        return;
      }

      // Automatically log in after registration
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(
          "Your account was created, but automatic login failed. Please log in."
        );
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff9ed] p-6">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-xl">
        <div className="text-center">
          <div className="text-6xl">🌻</div>

          <h1 className="mt-4 text-3xl font-black text-[#527b55]">
            Join GrowDay!
          </h1>

          <p className="mt-2 text-[#95899a]">
            Let's grow something wonderful together.
          </p>
        </div>

        <form onSubmit={handleSignup} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block font-bold">Your name</label>
            <input
              required
              name="name"
              type="text"
              placeholder="Enter your name"
              className="w-full rounded-xl border-2 border-[#e7eddf] p-3 outline-none focus:border-[#82a978]"
            />
          </div>

          <div>
            <label className="mb-2 block font-bold">Email address</label>
            <input
              required
              name="email"
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border-2 border-[#e7eddf] p-3 outline-none focus:border-[#82a978]"
            />
          </div>

          <div>
            <label className="mb-2 block font-bold">Password</label>
            <input
              required
              name="password"
              minLength={8}
              type="password"
              placeholder="At least 8 characters"
              className="w-full rounded-xl border-2 border-[#e7eddf] p-3 outline-none focus:border-[#82a978]"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#628c63] py-4 font-black text-white shadow-md transition hover:bg-[#4f7651] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Growing your account..." : "Create My Garden 🌱"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#81758a]">
          Already have an account?{" "}
          <a href="/login" className="font-bold text-[#628c63]">
            Login
          </a>
        </p>

        <p className="mt-5 text-center">
          <a href="/" className="text-sm font-bold text-[#9b8da0]">
            ← Back to Home
          </a>
        </p>
      </div>
    </main>
  );
}
