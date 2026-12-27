
"use client";

import { generateReportPdf } from "../lib/generate-report-pdf";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  CircleAlert,
  Copy,
  ExternalLink,
  Flame,
  Globe2,
  LoaderCircle,
  RefreshCw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";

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

type Website = {
  title: string;
  description: string;
  url: string;
  wordCount: number;
  imageCount: number;
  linkCount: number;
};

type AnalysisResult = {
  score: number;
  categories: Category[];
  recommendations: Recommendation[];
  website: Website;
  analyzedAt: string;
  methodology: string;
  report?: {
    saved: boolean;
    id: string | null;
    url: string | null;
  };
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

function normalizeUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed) return "";

  return /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
}

export default function AnalyzePage() {
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const hasStarted = useRef(false);

  const analyzeWebsite = useCallback(async (targetUrl: string) => {
    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);
    setUrl(targetUrl);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: normalizeUrl(targetUrl),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Unable to analyze this website."
        );
      }

      setResult(data as AnalysisResult);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasStarted.current) return;

    hasStarted.current = true;

    const params = new URLSearchParams(window.location.search);
    const initialUrl = params.get("url");

    if (initialUrl) {
      analyzeWebsite(initialUrl);
    }
  }, [analyzeWebsite]);

  async function copyReportLink() {
    const reportUrl = result?.report?.url;

    if (!reportUrl) return;

    try {
      await navigator.clipboard.writeText(reportUrl);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy the report link. Please try again.");
    }
  }

  async function shareReport() {
    const reportUrl = result?.report?.url;

    if (!reportUrl || !result) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "Portfolio Analysis Report",
          text: `Check out this portfolio analysis. Score: ${result.score}/100`,
          url: reportUrl,
        });

        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
      }
    }

    await copyReportLink();
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!url.trim() || loading) return;

    analyzeWebsite(url);
  };

  const passedChecks =
    result?.categories.flatMap((category) =>
      category.checks.filter((check) => check.passed)
    ) ?? [];

  const failedChecks =
    result?.categories.flatMap((category) =>
      category.checks.filter((check) => !check.passed)
    ) ?? [];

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
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </a>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 pb-24 pt-12 sm:px-8">
        <div className="mb-10">
          <div className="mb-4 flex items-center gap-2 text-sm text-violet-400">
            <Sparkles size={15} />
            <span className="font-medium">Portfolio analysis</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Your portfolio report
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400 sm:text-base">
            Discover what works, what doesn't, and exactly what you should
            improve to make your portfolio stand out.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mb-10 flex flex-col gap-3 rounded-2xl border border-white/[0.08] bg-[#111119] p-3 sm:flex-row"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
            <Globe2 size={19} className="shrink-0 text-gray-500" />
            <input
              type="text"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://yourportfolio.com"
              className="h-12 w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
              aria-label="Portfolio website URL"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 text-sm font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <RefreshCw size={16} />
                Analyze website
              </>
            )}
          </button>
        </form>

        {loading && (
          <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-white/[0.07] bg-[#111119]/70 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10">
              <LoaderCircle
                size={30}
                className="animate-spin text-violet-400"
              />
            </div>
            <h2 className="text-xl font-semibold">Analyzing your website</h2>
            <p className="mt-2 max-w-sm px-4 text-sm leading-6 text-gray-500">
              We're checking your content, structure, user experience and
              technical SEO. This may take a few moments.
            </p>
            <div className="mt-8 h-1 w-48 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-violet-500" />
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] p-6">
            <div className="flex items-start gap-3">
              <CircleAlert className="mt-0.5 shrink-0 text-rose-400" size={22} />
              <div className="min-w-0">
                <h2 className="font-semibold text-rose-300">
                  Analysis failed
                </h2>
                <p className="mt-2 break-words text-sm leading-6 text-gray-400">
                  {error}
                </p>
                <button
                  onClick={() => analyzeWebsite(url)}
                  className="mt-5 flex items-center gap-2 text-sm font-semibold text-rose-300 transition hover:text-white"
                  type="button"
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && result && (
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
                      Your portfolio's current performance.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#111119] p-7 sm:p-8">
                <div className="flex items-center justify-between gap-4">
                  <div>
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
                    Your scores across four important areas.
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
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-400 transition-all duration-700"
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
                    <Check size={19} className="text-emerald-400" />
                  </div>
                  <div>
                    <h2 className="font-bold">What's working</h2>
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
                    No successful checks were found yet.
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
                    <p className="text-xs text-gray-500">
                      Checks to improve
                    </p>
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
                    <h2 className="text-xl font-bold">
                      Your improvement plan
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                      Actionable recommendations based on your website.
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
                          <ArrowUpRight
                            size={16}
                            className="text-gray-600"
                          />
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
                    No recommendations were generated. Your website passed
                    all available checks.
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
                  <h3 className="text-sm font-semibold">
                    About this report
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-gray-500">
                    {result.methodology}
                  </p>
                  <p className="mt-2 text-xs text-gray-600">
                    Analyzed on{" "}
                    {new Date(result.analyzedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </section>

            <div className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-8 sm:flex-row">
              <p className="text-sm text-gray-500">
                Ready to improve your portfolio?
              </p>

              <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
                {result.report?.saved && result.report.url && (
                  <>
                    <a
                      href={result.report.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                    >
                      <ExternalLink size={16} />
                      View saved report
                    </a>

                    <button
                      type="button"
                      onClick={copyReportLink}
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-gray-200 transition hover:bg-white/[0.08]"
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                      {copied ? "Link copied" : "Copy report link"}
                    </button>

                    <button
                      type="button"
                      onClick={shareReport}
                      className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
                    >
                      <Share2 size={16} />
                      Share report
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => generateReportPdf(result)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-300 transition hover:border-violet-400/50 hover:bg-violet-500/20"
                >
                  <Download size={16} />
                  Download PDF
                </button>

                <button
                  onClick={() => {
                    setResult(null);
                    setError("");
                    setUrl("");
                    setCopied(false);
                    window.history.replaceState({}, "", "/analyze");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-gray-200"
                  type="button"
                >
                  <Search size={16} />
                  Analyze another website
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && !result && (
          <div className="flex min-h-[330px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.12] bg-[#111119]/50 px-6 text-center">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10">
              <Search size={24} className="text-violet-400" />
            </div>
            <h2 className="text-lg font-semibold">
              Ready to roast a portfolio?
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
              Enter a public website URL above to get your personalized
              portfolio report.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
