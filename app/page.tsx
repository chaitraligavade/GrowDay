
const features = [
  {
    emoji: "🌻",
    title: "Grow your garden",
    description: "Every completed habit helps your little garden bloom!",
    color: "bg-yellow-100",
  },
  {
    emoji: "🔥",
    title: "Keep your streak",
    description: "Build consistency and watch your daily streak grow.",
    color: "bg-pink-100",
  },
  {
    emoji: "🏆",
    title: "Earn rewards",
    description: "Collect XP, earn coins and unlock cute decorations.",
    color: "bg-purple-100",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#fff9ed] text-[#493c53]">
      <nav className="flex items-center justify-between px-6 py-5 md:px-16">
        <h1 className="text-3xl font-black text-[#527b55]">
          🌱 GrowDay
        </h1>
        <div className="flex items-center gap-3">
          <a href="/login" className="rounded-xl px-5 py-3 font-bold hover:bg-white">
            Login
          </a>
          <a href="/signup" className="rounded-xl bg-[#628c63] px-5 py-3 font-bold text-white shadow-md hover:bg-[#4f7651]">
            Sign Up
          </a>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <div>
          <span className="inline-block rounded-full bg-[#e8f2d9] px-5 py-2 text-sm font-bold text-[#527b55]">
            ✨ YOUR LITTLE WORLD OF PROGRESS
          </span>

          <h2 className="mt-7 text-5xl font-black leading-tight md:text-6xl">
            Small habits.
            <span className="block text-[#79a66d]">Big blooms!</span>
          </h2>

          <p className="mt-6 max-w-lg text-lg leading-8 text-[#81758a]">
            Turn your everyday goals into a fun little adventure.
            Complete habits, grow plants, collect rewards and build
            your dream garden!
          </p>

          <a href="/signup" className="mt-8 inline-block rounded-2xl bg-[#f39a73] px-8 py-4 font-black text-white shadow-lg transition hover:-translate-y-1 hover:bg-[#e9825c]">
            Start Growing 🌱
          </a>

          <p className="mt-5 text-sm text-[#9b8da0]">
            🌼 One day at a time, one flower at a time.
          </p>
        </div>

        <div className="relative rounded-[2.5rem] border-4 border-white bg-[#dff0d5] p-8 shadow-xl">
          <div className="absolute right-8 top-5 text-3xl">☁️</div>
          <div className="absolute left-8 top-12 text-2xl">🦋</div>

          <div className="py-10 text-center">
            <p className="font-bold text-[#527b55]">MY LITTLE GARDEN</p>
            <div className="mt-8 text-7xl">🌳</div>
            <div className="mt-2 text-5xl">🌷 🌻 🌼 🌷</div>
            <div className="mt-3 rounded-2xl bg-[#a8cf91] p-4 text-sm font-bold text-[#426b43]">
              Your garden is growing! ✨
            </div>
          </div>

          <div className="flex justify-between rounded-2xl bg-white/80 p-4 text-sm font-bold">
            <span>⭐ Level 1</span>
            <span>🪙 50 coins</span>
            <span>🔥 3 days</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="mb-3 text-center text-3xl font-black">
          Your habits, your adventure! 🎮
        </h2>
        <p className="mb-10 text-center text-[#8b7e91]">
          Make every little achievement count.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className={`${feature.color} rounded-3xl p-7 shadow-sm transition hover:-translate-y-2`}>
              <div className="text-5xl">{feature.emoji}</div>
              <h3 className="mt-5 text-xl font-black">{feature.title}</h3>
              <p className="mt-3 leading-7 text-[#756a7b]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-[#e8f1df] py-7 text-center font-semibold text-[#668367]">
        Made with 💚 and little steps | GrowDay 🌱
      </footer>
    </main>
  );
}
