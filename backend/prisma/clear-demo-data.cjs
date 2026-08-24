const { PrismaClient } = require("@prisma/client");
require("dotenv").config();

const prisma = new PrismaClient();

async function main() {
  const reports = await prisma.report.deleteMany({});
  console.log(`Deleted ${reports.count} report(s)`);

  const rankChecks = await prisma.rankCheck.deleteMany({});
  console.log(`Deleted ${rankChecks.count} rank check(s)`);

  const keywords = await prisma.keyword.deleteMany({});
  console.log(`Deleted ${keywords.count} keyword(s)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
