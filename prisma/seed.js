import bcrypt from "bcrypt";
import { prisma } from "../src/lib/prisma.js";

const hash = (plain) => bcrypt.hash(plain, 10);

async function main() {
  const people = [
    { name: "System Administrator Account", email: "admin@storerating.com", password: "Admin@1234", address: "Head Office, Pune, Maharashtra", role: "ADMIN" },
    { name: "Rahul Sharma Owner Account", email: "rahul.owner@example.com", password: "Owner@1234", address: "12 MG Road, Pune", role: "OWNER" },
    { name: "Priya Deshmukh Owner Account", email: "priya.owner@example.com", password: "Owner@1234", address: "45 FC Road, Pune", role: "OWNER" },
    { name: "Amit Kulkarni Normal User One", email: "amit@example.com", password: "User@1234", address: "Kothrud, Pune", role: "USER" },
    { name: "Sneha Patil Normal User Two", email: "sneha@example.com", password: "User@1234", address: "Baner, Pune", role: "USER" },
    { name: "Vikram Joshi Normal User Three", email: "vikram@example.com", password: "User@1234", address: "Wakad, Pune", role: "USER" },
  ];

  const users = {};
  for (const p of people) {
    users[p.email] = await prisma.user.upsert({
      where: { email: p.email },
      update: {},
      create: {
        name: p.name,
        email: p.email,
        passwordHash: await hash(p.password),
        address: p.address,
        role: p.role,
      },
    });
  }

  const storeData = [
    { name: "Green Basket Supermarket", email: "contact@greenbasket.com", address: "12 MG Road, Pune", owner: "rahul.owner@example.com" },
    { name: "Chai and Bites Cafe", email: "hello@chaibites.com", address: "45 FC Road, Pune", owner: "priya.owner@example.com" },
    { name: "Pune Books and Stationery", email: "info@punebooks.com", address: "Deccan Gymkhana, Pune", owner: null },
  ];

  const stores = [];
  for (const s of storeData) {
    stores.push(
      await prisma.store.upsert({
        where: { email: s.email },
        update: {},
        create: {
          name: s.name,
          email: s.email,
          address: s.address,
          ownerId: s.owner ? users[s.owner].id : null,
        },
      })
    );
  }

  const ratings = [
    ["amit@example.com", 0, 5],
    ["amit@example.com", 1, 4],
    ["sneha@example.com", 0, 3],
    ["sneha@example.com", 2, 4],
    ["vikram@example.com", 1, 2],
  ];

  for (const [email, storeIdx, value] of ratings) {
    const userId = users[email].id;
    const storeId = stores[storeIdx].id;
    await prisma.rating.upsert({
      where: { userId_storeId: { userId, storeId } },
      update: { rating: value },
      create: { userId, storeId, rating: value },
    });
  }

  console.log("Seed complete. Admin: admin@storerating.com / Admin@1234");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());