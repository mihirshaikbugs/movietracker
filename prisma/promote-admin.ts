/**
 * One-time bootstrap for the first admin account, since there is no UI path
 * that can grant ADMIN (by design - that's the privilege-escalation surface
 * this app is built to test). Run with: npm run make-admin -- <username>
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const username = process.argv[2];
  if (!username) {
    console.error("Usage: npm run make-admin -- <username>");
    process.exit(1);
  }

  const user = await prisma.user.update({
    where: { username },
    data: { role: "ADMIN" },
  });

  console.log(`${user.username} (${user.email}) is now an ADMIN.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
