
import { NextRequest, NextResponse } from "next/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import * as ipaddr from "ipaddr.js";
import { Agent, fetch } from "undici";
import { load } from "cheerio";
import { supabase } from "../../lib/supabase/server";

const MAX_HTML_SIZE = 1_000_000;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10_000;

type Check = {
  label: string;
  passed: boolean;
  detail: string;
};

type Category = {
  name: string;
  score: number;
  maxScore: number;
  checks: Check[];
};


function isPublicIp(address: string): boolean {
  try {
    const parsed = ipaddr.parse(address);

    if (parsed.kind() === "ipv4") {
      return parsed.range() === "unicast";
    }

    if (parsed.kind() === "ipv6") {
      const ipv6 = parsed as ipaddr.IPv6;

      if (ipv6.isIPv4MappedAddress()) {
        return isPublicIp(ipv6.toIPv4Address().toString());
      }

      return ipv6.range() === "unicast";
    }

    return false;
  } catch {
    return false;
  }
}


async function validateHostname(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, "");

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new Error("Private hostnames are not allowed.");
  }

  if (isIP(host)) {
    if (!isPublicIp(host)) {
      throw new Error("Private or reserved IP addresses are not allowed.");
    }

    return [{ address: host, family: isIP(host) }];
  }

  const records = await lookup(host, {
    all: true,
    verbatim: true,
  });

  if (!records.length || records.some((record) => !isPublicIp(record.address))) {
    throw new Error("This hostname resolves to an unsafe IP address.");
  }

  return records;
}

async function fetchPortfolio(initialUrl: string) {
  let currentUrl = initialUrl;

  for (let redirect = 0; redirect <= MAX_REDIRECTS; redirect++) {
    const parsed = new URL(currentUrl);

    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password ||
      !["", "80", "443"].includes(parsed.port)
    ) {
      throw new Error("Only public HTTP and HTTPS websites are supported.");
    }

    const records = await validateHostname(parsed.hostname);
    const selected = records[0];

    const agent = new Agent({
      connect: {
        lookup: (_hostname, options, callback) => {
          if (options.all) {
            callback(null, records);
          } else {
            callback(null, selected.address, selected.family);
          }
        },
      },
    });

    let response;

    try {
      response = await fetch(parsed.toString(), {
        dispatcher: agent,
        redirect: "manual",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: {
          "User-Agent": "RoastMyPortfolio/1.0",
          Accept: "text/html,application/xhtml+xml",
        },
      });
    } catch {
      throw new Error("Could not connect to this portfolio website.");
    } finally {
      await agent.close();
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");

      if (!location || redirect === MAX_REDIRECTS) {
        throw new Error("Too many or invalid redirects.");
      }

      currentUrl = new URL(location, parsed).toString();
      continue;
    }

    if (!response.ok) {
      throw new Error(`Website returned HTTP ${response.status}.`);
    }

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.toLowerCase().includes("text/html")) {
      throw new Error("The provided URL does not return an HTML page.");
    }

    const declaredSize = Number(response.headers.get("content-length") || 0);

    if (declaredSize > MAX_HTML_SIZE) {
      throw new Error("Website response is too large to analyze.");
    }

    if (!response.body) {
      throw new Error("Website returned an empty response.");
    }

    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalSize = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        totalSize += value.byteLength;

        if (totalSize > MAX_HTML_SIZE) {
          await reader.cancel();
          throw new Error("Website response exceeds the size limit.");
        }

        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }

    const html = Buffer.concat(
      chunks.map((chunk) => Buffer.from(chunk))
    ).toString("utf8");

    return { html, finalUrl: parsed.toString() };
  }

  throw new Error("Unable to retrieve the portfolio.");
}

function makeCategory(
  name: string,
  maxScore: number,
  checks: Check[]
): Category {
  const passed = checks.filter((check) => check.passed).length;

  const score =
    checks.length === 0
      ? 0
      : Math.round((passed / checks.length) * maxScore);

  return { name, score, maxScore, checks };
}

function analyzeHtml(html: string, websiteUrl: string) {
  const $ = load(html);

  $("script, style, noscript, svg").remove();

  const title = $("title").first().text().trim();
  const description = $('meta[name="description"]').attr("content")?.trim() || "";
  const h1Elements = $("h1");
  const h1 = h1Elements.first().text().trim();
  const headings = $("h1, h2, h3").length;

  const text = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  const links = $("a[href]");
  const internalLinks = links.filter((_, element) => {
    try {
      return (
        new URL($(element).attr("href")!, websiteUrl).hostname ===
        new URL(websiteUrl).hostname
      );
    } catch {
      return false;
    }
  });

  const images = $("img");
  const imagesWithAlt = images.filter((_, element) => {
    return Boolean($(element).attr("alt")?.trim());
  });

  const viewport = $('meta[name="viewport"]').length > 0;
  const canonical = $('link[rel="canonical"]').length > 0;
  const openGraph = $('meta[property="og:title"]').length > 0;
  const hasNavigation = $("nav").length > 0;
  const hasMain = $("main").length > 0;
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
  const hasProjects =
    /projects?|portfolio|work|case studies/i.test(text);
  const hasSkills = /skills?|technologies|tech stack/i.test(text);

  const design = makeCategory("Design & Visuals", 25, [
    {
      label: "Mobile viewport configuration",
      passed: viewport,
      detail: viewport
        ? "A viewport meta tag is present."
        : "Add a responsive viewport meta tag.",
    },
    {
      label: "Semantic page structure",
      passed: hasMain,
      detail: hasMain
        ? "A main content landmark is present."
        : "Add a main element around primary page content.",
    },
    {
      label: "Heading hierarchy",
      passed: headings >= 3 && h1Elements.length === 1,
      detail:
        headings >= 3 && h1Elements.length === 1
          ? "The page has one H1 and supporting headings."
          : "Use one clear H1 and meaningful supporting headings.",
    },
    {
      label: "Image descriptions",
      passed: images.length === 0 || imagesWithAlt.length === images.length,
      detail: `${imagesWithAlt.length} of ${images.length} images have non-empty alt text.`,
    },
  ]);

  const content = makeCategory("Content & Clarity", 25, [
    {
      label: "Page title",
      passed: title.length >= 10 && title.length <= 60,
      detail: title
        ? `Title found (${title.length} characters). Aim for 10–60 characters.`
        : "Add a descriptive page title.",
    },
    {
      label: "Meta description",
      passed: description.length >= 70 && description.length <= 160,
      detail: description
        ? `Description found (${description.length} characters). Aim for 70–160 characters.`
        : "Add a meaningful meta description.",
    },
    {
      label: "Clear introduction",
      passed: h1.length >= 5,
      detail: h1
        ? `Main heading: "${h1.slice(0, 100)}"`
        : "Add a descriptive main heading.",
    },
    {
      label: "Portfolio content",
      passed: wordCount >= 100,
      detail: `${wordCount} words detected in visible page text.`,
    },
    {
      label: "Projects section signals",
      passed: hasProjects,
      detail: hasProjects
        ? "Project-related content was detected."
        : "Showcase your projects and practical work.",
    },
  ]);

  const experience = makeCategory("User Experience", 25, [
    {
      label: "Navigation",
      passed: hasNavigation,
      detail: hasNavigation
        ? "A navigation landmark is present."
        : "Add clear navigation to important sections.",
    },
    {
      label: "Internal navigation links",
      passed: internalLinks.length >= 3,
      detail: `${internalLinks.length} internal links detected.`,
    },
    {
      label: "Contact information",
      passed: hasEmail || /contact/i.test(text),
      detail: hasEmail
        ? "An email address was detected."
        : "Make your contact information easy to find.",
    },
    {
      label: "Skills section signals",
      passed: hasSkills,
      detail: hasSkills
        ? "Skills or technologies were detected."
        : "Add a clear skills or technology section.",
    },
  ]);

  const technical = makeCategory("Technical & SEO", 25, [
    {
      label: "Canonical URL",
      passed: canonical,
      detail: canonical
        ? "Canonical link is present."
        : "Add a canonical URL to reduce duplicate URL ambiguity.",
    },
    {
      label: "Open Graph metadata",
      passed: openGraph,
      detail: openGraph
        ? "Open Graph title is present."
        : "Add Open Graph metadata for better social sharing.",
    },
    {
      label: "Document language",
      passed: Boolean($("html").attr("lang")),
      detail: $("html").attr("lang")
        ? `Document language: ${$("html").attr("lang")}`
        : "Add a lang attribute to the HTML element.",
    },
    {
      label: "Secure connection",
      passed: new URL(websiteUrl).protocol === "https:",
      detail:
        new URL(websiteUrl).protocol === "https:"
          ? "The website uses HTTPS."
          : "Use HTTPS to protect visitors.",
    },
  ]);

  const categories = [design, content, experience, technical];
  const score = categories.reduce((total, category) => total + category.score, 0);

  const recommendations = categories.flatMap((category) =>
    category.checks
      .filter((check) => !check.passed)
      .map((check) => ({
        category: category.name,
        title: check.label,
        description: check.detail,
      }))
  );

  return {
    score,
    categories,
    recommendations,
    website: {
      title: title || "Untitled portfolio",
      description,
      url: websiteUrl,
      wordCount,
      imageCount: images.length,
      linkCount: links.length,
    },
    analyzedAt: new Date().toISOString(),
    methodology: "Automated HTML-based checks. Visual design, actual performance, and runtime accessibility are not fully measured.",
  };
}


export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("url" in body) ||
      typeof body.url !== "string"
    ) {
      return NextResponse.json(
        { error: "A valid portfolio URL is required." },
        { status: 400 }
      );
    }

    if (body.url.length > 2048) {
      return NextResponse.json(
        { error: "The URL is too long." },
        { status: 400 }
      );
    }

    let parsed: URL;

    try {
      parsed = new URL(
        body.url.startsWith("http") ? body.url : `https://${body.url}`
      );
    } catch {
      return NextResponse.json(
        { error: "Please enter a valid URL." },
        { status: 400 }
      );
    }

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return NextResponse.json(
        { error: "Only HTTP and HTTPS websites are supported." },
        { status: 400 }
      );
    }

    // Analyze the portfolio using the existing analyzer.
    const { html, finalUrl } = await fetchPortfolio(parsed.toString());
    const result = analyzeHtml(html, finalUrl);

    // Automatically save the successful analysis.
    const { data, error } = await supabase
      .from("reports")
      .insert({
        website_url: result.website.url,
        score: result.score,
        result,
        schema_version: 1,
      })
      .select("id")
      .single();

    // Never lose a successful analysis if saving fails.
    if (error || !data) {
      console.error("Failed to save portfolio report:", error);

      return NextResponse.json({
        ...result,
        report: {
          saved: false,
          id: null,
          url: null,
        },
        warning:
          "Your analysis was successful, but we couldn't save your report. Please try again later.",
      });
    }

    const reportUrl = new URL(
      `/report/${data.id}`,
      request.nextUrl.origin
    ).toString();

    return NextResponse.json({
      ...result,
      report: {
        saved: true,
        id: data.id,
        url: reportUrl,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong.";

    return NextResponse.json(
      { error: message },
      { status: 422 }
    );
  }
}
