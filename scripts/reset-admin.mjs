// Puts the seeded admin account back to  admin@storerating.com / Admin@1234
// Creates the admin if it doesn't exist yet. Run with:  npm run db:reset-admin
import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma.js";

const email = "admin@storerating.com";
const passwordHash = await bcrypt.hash("Admin@1234", 10);

await prisma.user.upsert({
  where: { email },
  update: { passwordHash, role: "ADMIN" },
  create: {
    name: "System Administrator Account",
    email,
    passwordHash,
    address: "Head Office, Pune, Maharashtra",
    role: "ADMIN",
  },
});

console.log("Admin ready -> admin@storerating.com / Admin@1234");
await prisma.$disconnect();