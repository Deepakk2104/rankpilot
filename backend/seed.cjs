const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const prisma = new PrismaClient();

// Credentials shown by the "Try Demo" button on the login page.
const DEMO_EMAIL = "test@user.com";
const DEMO_PASSWORD = "test1234";
const DEMO_NAME = "Demo User";

const SAMPLE_REPORTS = [
  {
    url: "https://rankpilot.app",
    score: 88,
    aiSummary: [
      "This page is in strong shape for SEO. (Score: 88/100)",
      "Priority fixes:",
      "1. Open Graph tags — Missing og:title/og:description",
      "2. Heading structure — 0 <h2> tag(s) found",
    ].join("\n"),
    data: {
      url: "https://rankpilot.app",
      score: 88,
      meta: {
        title: "RankPilot — AI SEO Analyzer",
        metaDescription:
          "Scan any URL for on-page SEO issues and get a scored report with plain-English fixes.",
        wordCount: 640,
        loadTimeMs: 412,
        analyzedAt: "2026-08-25T09:14:02.000Z",
      },
      checks: [
        { id: "title", label: "Title tag", pass: true, detail: '"RankPilot — AI SEO Analyzer" (27 chars)', weight: 15 },
        { id: "meta_description", label: "Meta description", pass: true, detail: "96 chars", weight: 12 },
        { id: "h1", label: "Single H1 heading", pass: true, detail: "1 <h1> tag(s) found", weight: 10 },
        { id: "headings", label: "Heading structure", pass: false, detail: "0 <h2> tag(s) found", weight: 6 },
        { id: "image_alt", label: "Image alt attributes", pass: true, detail: "0/4 images missing alt text", weight: 10 },
        { id: "canonical", label: "Canonical tag", pass: true, detail: "https://rankpilot.app/", weight: 6 },
        { id: "viewport", label: "Mobile viewport tag", pass: true, detail: "width=device-width, initial-scale=1.0", weight: 8 },
        { id: "open_graph", label: "Open Graph tags", pass: false, detail: "Missing og:title/og:description", weight: 6 },
        { id: "https", label: "Served over HTTPS", pass: true, detail: "Site uses HTTPS", weight: 10 },
        { id: "word_count", label: "Content length", pass: true, detail: "640 words on page", weight: 8 },
        { id: "internal_links", label: "Internal linking", pass: true, detail: "12 internal link(s), 15 total link(s)", weight: 5 },
        { id: "load_time", label: "Response time", pass: true, detail: "412ms to fetch HTML", weight: 4 },
      ],
    },
  },
  {
    url: "https://example-shop.com",
    score: 43,
    aiSummary: [
      "This page has significant SEO gaps that are likely hurting its search visibility. (Score: 43/100)",
      "Priority fixes:",
      "1. Meta description — Missing meta description",
      "2. Single H1 heading — 3 <h1> tag(s) found",
      "3. Content length — 120 words on page",
    ].join("\n"),
    data: {
      url: "https://example-shop.com",
      score: 43,
      meta: {
        title: "Example Shop — Handmade Goods, Gifts and Accessories Online Store",
        metaDescription: "",
        wordCount: 120,
        loadTimeMs: 2380,
        analyzedAt: "2026-08-25T09:20:47.000Z",
      },
      checks: [
        { id: "title", label: "Title tag", pass: true, detail: '"Example Shop — Handmade Goods, Gifts and Accessories Online Store" (66 chars)', weight: 15 },
        { id: "meta_description", label: "Meta description", pass: false, detail: "Missing meta description", weight: 12 },
        { id: "h1", label: "Single H1 heading", pass: false, detail: "3 <h1> tag(s) found", weight: 10 },
        { id: "headings", label: "Heading structure", pass: false, detail: "0 <h2> tag(s) found", weight: 6 },
        { id: "image_alt", label: "Image alt attributes", pass: true, detail: "0/6 images missing alt text", weight: 10 },
        { id: "canonical", label: "Canonical tag", pass: false, detail: "No canonical tag found", weight: 6 },
        { id: "viewport", label: "Mobile viewport tag", pass: true, detail: "width=device-width, initial-scale=1", weight: 8 },
        { id: "open_graph", label: "Open Graph tags", pass: false, detail: "Missing og:title/og:description", weight: 6 },
        { id: "https", label: "Served over HTTPS", pass: true, detail: "Site uses HTTPS", weight: 10 },
        { id: "word_count", label: "Content length", pass: false, detail: "120 words on page", weight: 8 },
        { id: "internal_links", label: "Internal linking", pass: false, detail: "0 internal link(s), 9 total link(s)", weight: 5 },
        { id: "load_time", label: "Response time", pass: false, detail: "2380ms to fetch HTML", weight: 4 },
      ],
    },
  },
];

const SAMPLE_KEYWORDS = [
  { term: "seo audit tool", domain: "rankpilot.app", position: 8 },
  { term: "on-page seo checker", domain: "rankpilot.app", position: 17 },
];

async function main() {
  // Always (re)write the demo password as a bcrypt hash so the login page
  // credentials work, even if an older plaintext seed already ran.
  const password = await bcrypt.hash(DEMO_PASSWORD, 10);

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { password, name: DEMO_NAME },
    create: { email: DEMO_EMAIL, password, name: DEMO_NAME },
  });
  console.log(`Demo user ready: ${user.email} / ${DEMO_PASSWORD}`);

  const reportCount = await prisma.report.count({ where: { userId: user.id } });
  if (reportCount > 0) {
    console.log(`Demo user already has ${reportCount} report(s) — skipping samples`);
  } else {
    for (const report of SAMPLE_REPORTS) {
      await prisma.report.create({ data: { ...report, userId: user.id } });
    }
    console.log(`Created ${SAMPLE_REPORTS.length} sample report(s)`);
  }

  const keywordCount = await prisma.keyword.count({ where: { userId: user.id } });
  if (keywordCount > 0) {
    console.log(`Demo user already has ${keywordCount} keyword(s) — skipping samples`);
  } else {
    for (const { position, ...keyword } of SAMPLE_KEYWORDS) {
      const created = await prisma.keyword.create({
        data: { ...keyword, userId: user.id },
      });
      await prisma.rankCheck.create({
        data: { keywordId: created.id, position },
      });
    }
    console.log(`Created ${SAMPLE_KEYWORDS.length} sample keyword(s)`);
  }

  console.log("Done! Log in with the demo credentials to explore the app.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
