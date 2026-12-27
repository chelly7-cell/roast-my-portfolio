
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  Flame,
  Globe2,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { supabase } from "../../lib/supabase/server";
import ReportActions from "./report-actions";
export const instant = false;

export const metadata: Metadata = {
  title: "Portfolio Report | RoastMyPortfolio",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

type CheckItem = {
  label: string;
  passed: boolean;
  detail: string;
};

type Category = {
  name: string;
  score: number;
  maxScore: number;
  checks: CheckItem[];
};

type Recommendation = {
  category: string;
  title: string;
  description: string;
};

type ReportResult = {
  score: number;
  categories: Category[];
  recommendations: Recommendation[];
  website: {
    title: string;
    description: string;
    url: string;
    wordCount: number;
    imageCount: number;
    linkCount: number;
  };
  analyzedAt: string;
  methodology: string;
};

function getScoreLabel(score: number) {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 50) return "Needs improvement";
  return "Needs serious work";
}

function getScoreColor(score: number) {
  if (score >= 85) return "text-emerald-400";
  if (score >= 70) return "text-cyan-400";
  if (score >= 50) return "text-amber-400";
  return "text-rose-400";
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (!UUID_REGEX.test(id)) notFound();

  const { data, error } = await supabase
    .from("reports")
    .select("id, website_url, score, result, created_at, schema_version")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Failed to load public report:", error);
    throw new Error("Unable to load this report.");
  }

  if (!data || data.schema_version !== 1) notFound();

  const result = data.result as ReportResult;

  if (
    !result ||
    !result.website ||
    !Array.isArray(result.categories) ||
    !Array.isArray(result.recommendations)
  ) {
    notFound();
  }

  const passedChecks = result.categories.flatMap((category) =>
    category.checks.filter((check) => check.passed)
  );

  const failedChecks = result.categories.flatMap((category) =>
    category.checks.filter((check) => !check.passed)
  );

  return (
    <main className="min-h-screen bg-[#08080d] text-white">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-violet-600/[0.08] blur-[150px]" />
        <div className="absolute right-0 top-[500px] h-[350px] w-[350px] rounded-full bg-blue-600/[0.05] blur-[130px]" />
      </div>

      <header className="relative z-10 border-b border-white/[0.07] bg-[#08080d]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <a href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
              <Flame size={21} />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Roast<span className="text-violet-400">MyPortfolio</span>
            </span>
          </a>

          <a
            href="/"
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-400 transition hover:border-white/20 hover:text-white"
          >
            <ArrowLeft size={15} />
            Back to home
          </a>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 pb-24 pt-12 sm:px-8">
        <div className="mb-10">
          <div className="mb-4 flex items-center gap-2 text-sm text-violet-400">
            <Sparkles size={15} />
            <span className="font-medium">Shared portfolio report</span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Portfolio report
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400 sm:text-base">
                A saved snapshot of this portfolio analysis. Share this page
                with anyone using its unique link.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-3 py-2 text-xs font-medium text-emerald-400">
              <ShieldCheck size={14} />
              Saved report
            </span>
          </div>
        </div>

        <div className="space-y-8">
          <section className="grid gap-5 lg:grid-cols-[1fr_1.6fr]">
            <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111119] p-7 sm:p-8">
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-violet-600/[0.10] blur-[80px]" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-400">
                    Overall score
                  </span>
                  <Target size={19} className="text-violet-400" />
                </div>

                <div className="flex justify-center py-8">
                  <div
                    className="relative flex h-52 w-52 items-center justify-center rounded-full"
                    style={{
                      background: `conic-gradient(#8b5cf6 ${Math.max(0, Math.min(100, result.score))}%, #292536 0)`,
                    }}
                  >
                    <div className="absolute inset-[9px] flex flex-col items-center justify-center rounded-full bg-[#111119]">
                      <span
                        className={`text-6xl font-bold tracking-tight ${getScoreColor(result.score)}`}
                      >
                        {result.score}
                      </span>
                      <span className="mt-1 text-sm text-gray-500">
                        out of 100
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-medium ${getScoreColor(result.score)}`}
                  >
                    <Sparkles size={14} />
                    {getScoreLabel(result.score)}
                  </span>
                  <p className="mt-4 text-sm text-gray-500">
                    Portfolio analysis score.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#111119] p-7 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-sm text-gray-400">
                    Website overview
                  </span>
                  <h2 className="mt-2 break-all text-xl font-semibold">
                    {result.website.title || "Untitled website"}
                  </h2>
                  <a
                    href={result.website.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex max-w-full items-center gap-2 break-all text-sm text-violet-400 hover:text-violet-300"
                  >
                    {result.website.url}
                    <ExternalLink size={13} className="shrink-0" />
                  </a>
                </div>
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 sm:flex">
                  <Globe2 size={22} className="text-violet-400" />
                </div>
              </div>

              <p className="mt-5 line-clamp-3 text-sm leading-6 text-gray-400">
                {result.website.description ||
                  "No meta description was found on this website."}
              </p>

              <div className="my-7 border-t border-white/[0.07]" />

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-2xl font-bold">
                    {result.website.wordCount}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">Words</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {result.website.imageCount}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">Images</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {result.website.linkCount}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">Links</p>
                </div>
              </div>

              <div className="mt-7 flex items-center gap-2 text-xs text-gray-500">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>Automated website analysis</span>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Performance breakdown</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Scores across four important areas.
                </p>
              </div>
              <TrendingUp size={20} className="text-violet-400" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {result.categories.map((category) => {
                const percentage =
                  category.maxScore > 0
                    ? Math.max(
                        0,
                        Math.min(
                          100,
                          (category.score / category.maxScore) * 100
                        )
                      )
                    : 0;

                return (
                  <div
                    key={category.name}
                    className="rounded-2xl border border-white/[0.08] bg-[#111119] p-6"
                  >
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <h3 className="font-semibold">{category.name}</h3>
                      <span
                        className={`text-lg font-bold ${getScoreColor(percentage)}`}
                      >
                        {category.score}
                        <span className="text-sm font-medium text-gray-500">
                          /{category.maxScore}
                        </span>
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-400"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <div className="mt-5 space-y-3">
                      {category.checks.map((check) => (
                        <div
                          key={check.label}
                          className="flex items-start gap-2.5"
                        >
                          {check.passed ? (
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-emerald-400"
                            />
                          ) : (
                            <X
                              size={16}
                              className="mt-0.5 shrink-0 text-rose-400"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm text-gray-300">
                              {check.label}
                            </p>
                            <p className="mt-1 text-xs leading-5 text-gray-500">
                              {check.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/15 bg-[#111119] p-6 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
                  <CheckCircle2 size={19} className="text-emerald-400" />
                </div>
                <div>
                  <h2 className="font-bold">What&apos;s working</h2>
                  <p className="text-xs text-gray-500">Passed checks</p>
                </div>
                <span className="ml-auto rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                  {passedChecks.length}
                </span>
              </div>

              {passedChecks.length > 0 ? (
                <div className="space-y-4">
                  {passedChecks.map((check) => (
                    <div key={check.label} className="flex gap-3">
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-emerald-400"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-200">
                          {check.label}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          {check.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No successful checks were found.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-rose-500/15 bg-[#111119] p-6 sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10">
                  <Zap size={19} className="text-rose-400" />
                </div>
                <div>
                  <h2 className="font-bold">Needs attention</h2>
                  <p className="text-xs text-gray-500">Checks to improve</p>
                </div>
                <span className="ml-auto rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-400">
                  {failedChecks.length}
                </span>
              </div>

              {failedChecks.length > 0 ? (
                <div className="space-y-4">
                  {failedChecks.map((check) => (
                    <div key={check.label} className="flex gap-3">
                      <CircleAlert
                        size={17}
                        className="mt-0.5 shrink-0 text-rose-400"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-200">
                          {check.label}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          {check.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  All checks passed. Great work!
                </p>
              )}
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/[0.08] to-[#111119]">
            <div className="border-b border-white/[0.07] p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15">
                  <Sparkles size={21} className="text-violet-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Improvement plan</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Actionable recommendations for this website.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 sm:p-7">
              {result.recommendations.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {result.recommendations.map((recommendation, index) => (
                    <div
                      key={`${recommendation.title}-${index}`}
                      className="rounded-xl border border-white/[0.07] bg-black/20 p-5 transition hover:border-violet-400/20"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <span className="text-xs font-semibold text-violet-400">
                          PRIORITY {index + 1}
                        </span>
                        <ArrowUpRight size={16} className="text-gray-600" />
                      </div>
                      <h3 className="font-semibold">
                        {recommendation.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-gray-400">
                        {recommendation.description}
                      </p>
                      <p className="mt-4 border-t border-white/[0.07] pt-3 text-xs text-gray-500">
                        {recommendation.category}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">
                  No recommendations were generated.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-white/[0.07] bg-[#111119] p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck
                size={19}
                className="mt-0.5 shrink-0 text-violet-400"
              />
              <div>
                <h3 className="text-sm font-semibold">About this report</h3>
                <p className="mt-2 text-xs leading-6 text-gray-500">
                  {result.methodology}
                </p>
                <p className="mt-2 text-xs text-gray-600">
                  Analyzed on{" "}
                  {new Date(result.analyzedAt).toLocaleString()}
                </p>
                <p className="mt-2 text-xs text-gray-600">
                  Report ID: {data.id}
                </p>
              </div>
            </div>
          </section>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-8 sm:flex-row">
            <p className="text-sm text-gray-500">
              Share this portfolio report.
            </p>
            <ReportActions result={result} />
          </div>
        </div>
      </div>
    </main>
  );
}
