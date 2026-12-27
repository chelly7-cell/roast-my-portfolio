
"use client";

import { useState } from "react";
import { Copy, Check, Share2, Download } from "lucide-react";
import { generateReportPdf } from "../../lib/generate-report-pdf";

type ReportResult = {
  score: number;
  categories: {
    name: string;
    score: number;
    maxScore: number;
    checks: {
      label: string;
      passed: boolean;
      detail: string;
    }[];
  }[];
  recommendations: {
    category: string;
    title: string;
    description: string;
  }[];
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

export default function ReportActions({
  result,
}: {
  result: ReportResult;
}) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function shareReport() {
    const shareData = {
      title: "Portfolio Analysis Report",
      text: `Check out this portfolio analysis. Score: ${result.score}/100`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }

    await copyLink();
  }

  return (
    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
      <button
        type="button"
        onClick={() => generateReportPdf(result)}
        className="flex items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-5 py-3 text-sm font-semibold text-violet-300 transition hover:border-violet-400/50 hover:bg-violet-500/20"
      >
        <Download size={16} />
        Download PDF
      </button>

      <button
        type="button"
        onClick={copyLink}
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
    </div>
  );
}
