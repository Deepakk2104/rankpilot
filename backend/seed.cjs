const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // Check if demo user exists
  const existingUser = await prisma.user.findUnique({ where: { email: "test@user.com" } });

  if (existingUser) {
    console.log("Demo user already exists:", existingUser.email);
    return;
  }

  const user = await prisma.user.create({
    data: {
      email: "test@user.com",
      password: "test1234",
      name: "Demo User",
    },
  });
  console.log("Created demo user:", user.email);
  console.log("Done! Run a real scan from the dashboard to populate reports.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });