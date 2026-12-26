
"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Flame,
  
  Globe,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  Sparkles,
  Target,
  X,
  Zap,
} from "lucide-react";

export default function Home() {
  const [url, setUrl] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState("");

  function handleAnalyze() {
    setError("");

    const value = url.trim();

    if (!value) {
      setError("Enter your portfolio URL to get started.");
      return;
    }

    try {
      const parsed = new URL(
        value.startsWith("http") ? value : `https://${value}`
      );

      if (!parsed.hostname.includes(".")) {
        throw new Error("Invalid URL");
      }

      window.location.href = `/analyze?url=${encodeURIComponent(parsed.toString())}`;
    } catch {
      setError("Please enter a valid website URL.");
    }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#09090b] text-white">
      <header className="relative z-20 border-b border-white/[0.07]">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-10">
          <a href="#" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-violet-500 text-white">
              <Flame size={21} fill="currentColor" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Roast<span className="text-violet-400">My</span>Portfolio
            </span>
          </a>

          <div className="hidden items-center gap-9 md:flex">
            <a href="#features" className="text-sm text-zinc-400 transition hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-zinc-400 transition hover:text-white">
              How it works
            </a>
            <a href="#about" className="text-sm text-zinc-400 transition hover:text-white">
              About
            </a>
          </div>

          <div className="hidden md:block">
            <a
              href="#analyze"
              className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-violet-200"
            >
              Analyze portfolio <ArrowUpRight size={16} />
            </a>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg border border-white/10 p-2 md:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="flex flex-col gap-5 border-t border-white/10 bg-[#09090b] px-6 py-6 md:hidden">
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
            <a href="#analyze" onClick={() => setMenuOpen(false)}>Analyze portfolio →</a>
          </div>
        )}
      </header>

      <section className="relative px-6 pb-28 pt-24 lg:pb-36 lg:pt-32">
        <div className="grid-background pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className="pointer-events-none absolute left-1/2 top-0 size-[550px] -translate-x-1/2 rounded-full bg-violet-600/10 blur-[140px]" />

        <div className="relative mx-auto max-w-5xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/[0.07] px-4 py-2 text-xs font-medium text-violet-300">
            <Sparkles size={14} />
            The portfolio audit developers actually need
            <ArrowUpRight size={13} />
          </div>

          <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-[1.1] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
            Your portfolio
            <br />
            deserves <span className="gradient-text">better.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
            Your portfolio is your first impression. Let's make it count.
            Discover what's holding you back and get actionable insights
            to stand out as a developer.
          </p>

          <div id="analyze" className="mx-auto mt-12 max-w-2xl scroll-mt-24">
            <div className="glass rounded-2xl p-2 shadow-2xl shadow-violet-950/20 sm:flex sm:items-center">
              <div className="flex flex-1 items-center gap-3 px-4">
                <Globe size={19} className="shrink-0 text-zinc-500" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
                  placeholder="https://yourportfolio.com"
                  className="h-12 w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-zinc-600"
                  aria-label="Portfolio URL"
                />
              </div>
              <button
                onClick={handleAnalyze}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-6 text-sm font-semibold transition hover:bg-violet-400 sm:mt-0 sm:w-auto"
              >
                Roast my portfolio <ArrowRight size={17} />
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-3 text-left text-sm text-red-400">
                {error}
              </p>
            )}
            <p className="mt-4 text-xs text-zinc-600">
              Free to try · No account required · Honest feedback
            </p>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-xs text-zinc-500">
            <span className="flex items-center gap-2">
              <Check size={15} className="text-violet-400" /> Actionable feedback
            </span>
            <span className="flex items-center gap-2">
              <Check size={15} className="text-violet-400" /> Developer-focused
            </span>
            <span className="flex items-center gap-2">
              <Check size={15} className="text-violet-400" /> Simple and fast
            </span>
          </div>
        </div>
      </section>

      <section id="features" className="border-t border-white/[0.07] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-violet-400">WHAT YOU GET</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              More than just a score.
            </h2>
            <p className="mt-4 leading-7 text-zinc-400">
              Understand exactly where your portfolio needs work, with
              insights designed for developers.
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Target,
                title: "Design & Visuals",
                text: "Understand visual hierarchy, consistency, readability, and first impressions.",
                color: "text-violet-400",
              },
              {
                icon: Code2,
                title: "Content & Clarity",
                text: "Make your skills, projects, and value clear to potential employers.",
                color: "text-blue-400",
              },
              {
                icon: LayoutDashboard,
                title: "User Experience",
                text: "Find navigation and usability problems that get in the way.",
                color: "text-fuchsia-400",
              },
              {
                icon: ShieldCheck,
                title: "Technical Checks",
                text: "Review discoverability, metadata, and accessible page structure.",
                color: "text-emerald-400",
              },
            ].map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7 transition duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-white/[0.04]"
              >
                <feature.icon size={25} className={feature.color} />
                <h3 className="mt-7 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-500">
                  {feature.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-t border-white/[0.07] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-sm font-semibold text-violet-400">SIMPLE PROCESS</p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Three steps. Real improvement.
            </h2>
          </div>

          <div className="mt-16 grid gap-10 md:grid-cols-3">
            {[
              {
                number: "01",
                icon: Globe,
                title: "Drop your URL",
                text: "Share your public portfolio website. No account or setup needed.",
              },
              {
                number: "02",
                icon: Zap,
                title: "Get your review",
                text: "See what works, what doesn't, and where your portfolio can improve.",
              },
              {
                number: "03",
                icon: Sparkles,
                title: "Level up",
                text: "Follow practical recommendations and make your next impression count.",
              },
            ].map((step) => (
              <div key={step.number} className="relative text-center">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-400/[0.07] text-violet-300">
                  <step.icon size={26} />
                </div>
                <p className="mt-6 text-xs font-bold tracking-widest text-violet-400">
                  STEP {step.number}
                </p>
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-zinc-500">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="px-6 pb-24 pt-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-violet-400/20 bg-violet-500/[0.06] px-7 py-16 text-center sm:px-16">
          <div className="pointer-events-none absolute left-1/2 top-0 size-64 -translate-x-1/2 rounded-full bg-violet-500/15 blur-[90px]" />
          <div className="relative">
            <Flame className="mx-auto text-violet-400" size={30} />
            <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-5xl">
              Ready to get roasted?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-zinc-400 sm:text-base">
              Your next opportunity might be one portfolio improvement away.
              Find out what you need to fix.
            </p>
            <a
              href="#analyze"
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-violet-200"
            >
              Analyze my portfolio <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.07] px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 sm:flex-row">
          <a href="#" className="flex items-center gap-2 text-sm font-bold">
            <Flame size={19} className="text-violet-400" />
            RoastMyPortfolio
          </a>
          <p className="text-xs text-zinc-600">
            Built for developers who want to stand out.
          </p>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="text-zinc-500 transition hover:text-white"
          >
            <Code2 size={19} />
          </a>
        </div>
      </footer>
    </main>
  );
}
