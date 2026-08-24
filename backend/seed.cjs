const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // Check if demo user exists
  const existingUser = await prisma.user.findUnique({ where: { email: "test@user.com" } });

  if (existingUser) {
    console.log("Demo user already exists:", existingUser.email);
  } else {
    // Create demo user (password will be hashed by the API on register)
    const user = await prisma.user.create({
      data: {
        email: "test@user.com",
        password: "test1234",
        name: "Demo User",
      },
    });
    console.log("Created demo user:", user.email);
  }

  // Get the user ID
  const user = await prisma.user.findUnique({ where: { email: "test@user.com" } });
  const userId = user.id;

  // Check if reports already exist for this user
  const existingReports = await prisma.report.findMany({ where: { userId } });
  if (existingReports.length > 0) {
    console.log("Reports already exist, skipping seed.");
    return;
  }

  // Define the 11 on-page factors
  const factors = [
    "title tag",
    "meta description",
    "H1 usage",
    "heading structure",
    "image alt text",
    "canonical tag",
    "viewport tag",
    "Open Graph tags",
    "HTTPS",
    "content length",
    "internal linking",
  ];

  // Create 3 sample reports with different scores
  for (let i = 0; i < 3; i++) {
    const score = 50 + i * 15; // 50, 65, 80
    await prisma.report.create({
      data: {
        url: "https://example.com/page-" + i,
        score: score,
        userId: userId,
        data: {
          factors: factors.reduce((acc, factor, idx) => {
            acc[factor] = Math.floor(Math.random() * 100) + 1;
            return acc;
          }, {}),
        },
        aiSummary:
          "AI-generated summary for scan " +
          i +
          ": good overall performance with areas for improvement in " +
          factors.slice(0, 2 + i).join(", "),
      },
    });
    console.log("Created report " + i + " with score " + score);
  }

  console.log("Done! Demo account seeded with sample reports.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });