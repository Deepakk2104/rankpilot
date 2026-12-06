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
    url: "https://stripe.com",
    score: 80,
    aiSummary: [
      "This page is in strong shape for SEO. (Score: 80/100)",
      "Priority fixes:",
      "1. Single H1 heading — 2 <h1> tag(s) found",
      "2. Image alt attributes — 31/35 images missing alt text",
    ].join("\n"),
    data: {
      url: "https://stripe.com",
      score: 80,
      meta: {
        title: "Stripe | Financial Infrastructure to Grow Your Revenue",
        metaDescription:
          "Stripe is a financial services platform that helps all types of businesses accept payments, build flexible billing models, and manage money movement.",
        wordCount: 10933,
        loadTimeMs: 59,
        analyzedAt: "2026-12-06T12:13:40.000Z",
      },
      checks: [
        { id: "title", label: "Title tag", pass: true, detail: '"Stripe | Financial Infrastructure to Grow Your Revenue" (54 chars)', weight: 15 },
        { id: "meta_description", label: "Meta description", pass: true, detail: "149 chars", weight: 12 },
        { id: "h1", label: "Single H1 heading", pass: false, detail: "2 <h1> tag(s) found", weight: 10 },
        { id: "headings", label: "Heading structure", pass: true, detail: "5 <h2> tag(s) found", weight: 6 },
        { id: "image_alt", label: "Image alt attributes", pass: false, detail: "31/35 images missing alt text", weight: 10 },
        { id: "canonical", label: "Canonical tag", pass: true, detail: "https://stripe.com/", weight: 6 },
        { id: "viewport", label: "Mobile viewport tag", pass: true, detail: "width=device-width, initial-scale=1, viewport-fit=cover", weight: 8 },
        { id: "open_graph", label: "Open Graph tags", pass: true, detail: "og:title and og:description present", weight: 6 },
        { id: "https", label: "Served over HTTPS", pass: true, detail: "Site uses HTTPS", weight: 10 },
        { id: "word_count", label: "Content length", pass: true, detail: "10933 words on page", weight: 8 },
        { id: "internal_links", label: "Internal linking", pass: true, detail: "182 internal link(s), 190 total link(s)", weight: 5 },
        { id: "load_time", label: "Response time", pass: true, detail: "59ms to fetch HTML", weight: 4 },
      ],
    },
  },
  {
    url: "https://github.com",
    score: 63,
    aiSummary: [
      "This page has a solid foundation but is leaving ranking potential on the table. (Score: 63/100)",
      "Priority fixes:",
      '1. Title tag — "GitHub · Change is constant. GitHub keeps you ahead. · GitHub · GitHub" (70 chars)',
      "2. Meta description — 186 chars",
      "3. Image alt attributes — 15/22 images missing alt text",
    ].join("\n"),
    data: {
      url: "https://github.com",
      score: 63,
      meta: {
        title: "GitHub · Change is constant. GitHub keeps you ahead. · GitHub · GitHub",
        metaDescription:
          "Join the world's most widely adopted, AI-powered developer platform where millions of developers, businesses, and the largest open source community build software that advances humanity.",
        wordCount: 2931,
        loadTimeMs: 221,
        analyzedAt: "2026-12-06T12:13:43.001Z",
      },
      checks: [
        { id: "title", label: "Title tag", pass: false, detail: '"GitHub · Change is constant. GitHub keeps you ahead. · GitHub · GitHub" (70 chars)', weight: 15 },
        { id: "meta_description", label: "Meta description", pass: false, detail: "186 chars", weight: 12 },
        { id: "h1", label: "Single H1 heading", pass: true, detail: "1 <h1> tag(s) found", weight: 10 },
        { id: "headings", label: "Heading structure", pass: true, detail: "13 <h2> tag(s) found", weight: 6 },
        { id: "image_alt", label: "Image alt attributes", pass: false, detail: "15/22 images missing alt text", weight: 10 },
        { id: "canonical", label: "Canonical tag", pass: true, detail: "https://github.com", weight: 6 },
        { id: "viewport", label: "Mobile viewport tag", pass: true, detail: "width=device-width", weight: 8 },
        { id: "open_graph", label: "Open Graph tags", pass: true, detail: "og:title and og:description present", weight: 6 },
        { id: "https", label: "Served over HTTPS", pass: true, detail: "Site uses HTTPS", weight: 10 },
        { id: "word_count", label: "Content length", pass: true, detail: "2931 words on page", weight: 8 },
        { id: "internal_links", label: "Internal linking", pass: true, detail: "130 internal link(s), 149 total link(s)", weight: 5 },
        { id: "load_time", label: "Response time", pass: true, detail: "221ms to fetch HTML", weight: 4 },
      ],
    },
  },
];

const SAMPLE_KEYWORDS = [
  { term: "vercel", domain: "vercel.com", position: 20 },
  { term: "stripe payments", domain: "stripe.com", position: 3 },
  { term: "github copilot", domain: "github.com", position: 1 },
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
