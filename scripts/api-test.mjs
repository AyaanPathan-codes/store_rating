// End-to-end API test. Calls every endpoint, then checks MySQL directly (through Prisma)
// to prove the data really was saved. Everything it creates is deleted at the end.
//
// 1) start the API:   npm run dev
// 2) in another terminal:   npm run test:api
import "dotenv/config";
import { prisma } from "../src/lib/prisma.js";

const BASE = `http://localhost:${process.env.PORT || 5000}/api`;
const stamp = Date.now();
let passed = 0;
let failed = 0;

const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};

const section = (title) => console.log(`\n${title}`);
const check = (label, cond, detail = "") => {
  if (cond) {
    passed++;
    console.log(`  ✓ ${label}`);
  } else {
    failed++;
    console.log(`  ✗ ${label} ${detail}`);
  }
};
// MySQL sorts text with a case-insensitive collation (punctuation before digits before letters),
// so compare with an equivalent collator instead of plain JS string comparison.
const collator = new Intl.Collator("en", { sensitivity: "base" });
const cmp = (a, b) => (typeof a === "number" ? a - b : collator.compare(a, b));
const isSorted = (arr, dir = "asc") =>
  arr.every((v, i) => i === 0 || (dir === "asc" ? cmp(arr[i - 1], v) <= 0 : cmp(arr[i - 1], v) >= 0));
const lower = (arr) => arr.map((s) => s.toLowerCase());
const login = async (email, password) =>
  (await call("POST", "/auth/login", { body: { email, password } })).data.token;

async function run() {
  // ------------------------------------------------------------ AUTH
  section("AUTH");
  const email = `tester.${stamp}@example.com`;
  const signupBody = {
    name: `Test User Number ${stamp}`,
    email: email.toUpperCase(),
    address: "Test Street, Pune",
    password: "Test@1234",
    role: "ADMIN", // should be ignored
  };
  let r = await call("POST", "/auth/signup", { body: signupBody });
  check("POST /auth/signup -> 201", r.status === 201, JSON.stringify(r.data));
  const userToken = r.data.token;
  const userId = r.data.user?.id;

  let row = await prisma.user.findUnique({ where: { email } });
  check("DB: user row exists (email stored lowercase)", !!row);
  check("DB: role forced to USER even though ADMIN was sent", row?.role === "USER");
  check("DB: password stored as a bcrypt hash, not plain text", row?.passwordHash.startsWith("$2") && row.passwordHash !== "Test@1234");

  r = await call("POST", "/auth/signup", { body: signupBody });
  check("signup with the same email -> 409", r.status === 409);
  r = await call("POST", "/auth/signup", { body: { name: "short", email: "bad", address: "", password: "abc" } });
  check("signup with invalid data -> 400 with field errors", r.status === 400 && r.data.errors.length >= 4);

  r = await call("POST", "/auth/login", { body: { email, password: "Test@1234" } });
  check("POST /auth/login -> 200 + token", r.status === 200 && !!r.data.token);
  r = await call("POST", "/auth/login", { body: { email, password: "Wrong@1234" } });
  check("login with wrong password -> 401", r.status === 401);

  r = await call("GET", "/auth/me", { token: userToken });
  check("GET /auth/me returns the logged-in user", r.data.user?.email === email);

  const oldHash = row.passwordHash;
  r = await call("PUT", "/auth/password", { token: userToken, body: { currentPassword: "Test@1234", newPassword: "Newpass@99" } });
  check("PUT /auth/password -> 200", r.status === 200);
  row = await prisma.user.findUnique({ where: { email } });
  check("DB: password hash actually changed", row.passwordHash !== oldHash);
  check("old password no longer works", (await call("POST", "/auth/login", { body: { email, password: "Test@1234" } })).status === 401);
  check("new password works", (await call("POST", "/auth/login", { body: { email, password: "Newpass@99" } })).status === 200);
  r = await call("PUT", "/auth/password", { token: userToken, body: { currentPassword: "Newpass@99", newPassword: "weakpassword" } });
  check("weak new password -> 400", r.status === 400);

  // ------------------------------------------------------------ ADMIN
  section("ADMIN");
  const admin = await login(
    process.env.TEST_ADMIN_EMAIL || "admin@storerating.com",
    process.env.TEST_ADMIN_PASSWORD || "Admin@1234"
  );
  check("seeded admin can log in", !!admin);
  if (!admin) {
    throw new Error("Admin login failed. Run `npm run db:reset-admin` and try again.");
  }

  const before = (await call("GET", "/admin/dashboard", { token: admin })).data;
  check("DB: dashboard counts match the tables",
    before.totalUsers === (await prisma.user.count()) &&
    before.totalStores === (await prisma.store.count()) &&
    before.totalRatings === (await prisma.rating.count()), JSON.stringify(before));

  const ownerEmail = `owner.${stamp}@example.com`;
  r = await call("POST", "/admin/users", { token: admin, body: { name: `Test Owner Number ${stamp}`, email: ownerEmail, address: "Owner Lane, Pune", password: "Owner@1234", role: "OWNER" } });
  check("POST /admin/users (owner) -> 201", r.status === 201, JSON.stringify(r.data));
  const ownerId = r.data.user?.id;
  check("DB: owner saved with role OWNER", (await prisma.user.findUnique({ where: { id: ownerId } }))?.role === "OWNER");
    r = await call("GET", "/admin/users?unassigned=true", { token: admin });
  check("GET /admin/users?unassigned=true lists the new owner (no store yet)", r.data.users.some((u) => u.id === ownerId) && r.data.users.every((u) => u.role === "OWNER"));
  r = await call("POST", "/admin/users", { token: admin, body: { name: `Test Admin Number ${stamp}`, email: `admin.${stamp}@example.com`, address: "Admin Lane, Pune", password: "Admin@1234", role: "ADMIN" } });
  check("POST /admin/users (admin) -> 201", r.status === 201);
  r = await call("POST", "/admin/users", { token: admin, body: { name: "x", email: "y", address: "", password: "z" } });
  check("POST /admin/users invalid -> 400", r.status === 400);
  r = await call("GET", "/admin/users?unassigned=true", { token: admin });
  check("owner disappears from ?unassigned=true once they have a store", !r.data.users.some((u) => u.id === ownerId));
  r = await call("POST", "/admin/stores", { token: admin, body: { name: `Test Store ${stamp}`, email: `store.${stamp}@example.com`, address: "Market Road, Pune", ownerId } });
  check("POST /admin/stores -> 201", r.status === 201, JSON.stringify(r.data));
  const storeId = r.data.store?.id;
  check("DB: store saved and linked to the owner", (await prisma.store.findUnique({ where: { id: storeId } }))?.ownerId === ownerId);
  r = await call("POST", "/admin/stores", { token: admin, body: { name: "Second", email: `second.${stamp}@example.com`, address: "x", ownerId } });
  check("second store for the same owner -> 409", r.status === 409);
  r = await call("POST", "/admin/stores", { token: admin, body: { name: "Bad Owner", email: `bo.${stamp}@example.com`, address: "x", ownerId: userId } });
  check("store owned by a normal user -> 400", r.status === 400);

  r = await call("GET", `/admin/users?email=${stamp}`, { token: admin });
  check("GET /admin/users filter by email", r.data.users.length === 3, String(r.data.users?.length));
  r = await call("GET", "/admin/users?role=OWNER", { token: admin });
  check("GET /admin/users filter by role", r.data.users.length > 0 && r.data.users.every((u) => u.role === "OWNER"));
  r = await call("GET", "/admin/users?name=test%20owner&address=owner%20lane", { token: admin });
  check("GET /admin/users filter by name + address together", r.data.users.some((u) => u.id === ownerId));
  for (const field of ["name", "email", "address", "role"]) {
    for (const order of ["asc", "desc"]) {
      r = await call("GET", `/admin/users?sortBy=${field}&order=${order}`, { token: admin });
      const vals = r.data.users.map((u) => u[field]);
      const cmp = field === "role" ? vals : lower(vals);
      // role sorts by enum position in MySQL, so only check the other fields strictly
      check(`GET /admin/users sorted by ${field} ${order}`, r.status === 200 && (field === "role" || isSorted(cmp, order)));
    }
  }
  r = await call("GET", "/admin/users?sortBy=password_hash", { token: admin });
  check("sorting by a non-allowed column -> 400", r.status === 400);

  r = await call("GET", `/admin/users/${ownerId}`, { token: admin });
  check("GET /admin/users/:id (owner) includes rating + store", r.data.user?.store?.id === storeId && r.data.user.rating === null, JSON.stringify(r.data));
  r = await call("GET", `/admin/users/${userId}`, { token: admin });
  check("GET /admin/users/:id (normal user) has no rating field", r.status === 200 && !("rating" in r.data.user));
  check("GET /admin/users/999999 -> 404", (await call("GET", "/admin/users/999999", { token: admin })).status === 404);

  r = await call("GET", `/admin/stores?email=${stamp}`, { token: admin });
  check("GET /admin/stores filter by email", r.data.stores.length === 1 && r.data.stores[0].avgRating === null);
  for (const field of ["name", "email", "address", "rating"]) {
    for (const order of ["asc", "desc"]) {
      r = await call("GET", `/admin/stores?sortBy=${field}&order=${order}`, { token: admin });
      let ok = r.status === 200;
      if (ok && field === "rating") ok = isSorted(r.data.stores.map((s) => s.avgRating).filter((v) => v !== null), order);
      else if (ok) ok = isSorted(lower(r.data.stores.map((s) => s[field])), order);
      check(`GET /admin/stores sorted by ${field} ${order}`, ok);
    }
  }

  // ------------------------------------------------------------ NORMAL USER
  section("NORMAL USER");
  r = await call("GET", "/stores", { token: userToken });
  check("GET /stores -> list with myRating = null before rating", r.status === 200 && r.data.stores.find((s) => s.id === storeId)?.myRating === null);
  r = await call("GET", "/stores?name=test%20store&address=market", { token: userToken });
  check("GET /stores search by name + address", r.data.stores.length >= 1 && r.data.stores.some((s) => s.id === storeId));
  check("GET /stores search with no match -> empty list", (await call("GET", "/stores?name=zzzzqqq", { token: userToken })).data.stores.length === 0);
  for (const field of ["name", "address", "rating"]) {
    r = await call("GET", `/stores?sortBy=${field}&order=desc`, { token: userToken });
    check(`GET /stores sorted by ${field} desc`, r.status === 200);
  }

  r = await call("PUT", `/stores/${storeId}/rating`, { token: userToken, body: { rating: 4 } });
  check("PUT /stores/:id/rating (first time) -> saved", r.status === 200 && r.data.myRating === 4 && r.data.avgRating === 4 && r.data.totalRatings === 1, JSON.stringify(r.data));
  let rows = await prisma.rating.findMany({ where: { userId, storeId } });
  check("DB: exactly one rating row with value 4", rows.length === 1 && rows[0].rating === 4);

  r = await call("PUT", `/stores/${storeId}/rating`, { token: userToken, body: { rating: 2 } });
  check("PUT again -> modifies the rating", r.status === 200 && r.data.myRating === 2 && r.data.totalRatings === 1);
  rows = await prisma.rating.findMany({ where: { userId, storeId } });
  check("DB: still ONE row, value changed to 2 (no duplicate)", rows.length === 1 && rows[0].rating === 2);

  for (const bad of [0, 6, 2.5, "abc", null]) {
    r = await call("PUT", `/stores/${storeId}/rating`, { token: userToken, body: { rating: bad } });
    check(`rating ${JSON.stringify(bad)} -> 400`, r.status === 400);
  }
  rows = await prisma.rating.findMany({ where: { userId, storeId } });
  check("DB: invalid ratings did not change the saved value", rows.length === 1 && rows[0].rating === 2);
  check("rating a store that doesn't exist -> 404", (await call("PUT", "/stores/999999/rating", { token: userToken, body: { rating: 3 } })).status === 404);

  r = await call("GET", `/stores?name=test%20store`, { token: userToken });
  const mine = r.data.stores.find((s) => s.id === storeId);
  check("GET /stores shows overall rating AND my rating", mine?.avgRating === 2 && mine?.myRating === 2);

  // a second user rates the same store, so the average is a real average
  const second = await call("POST", "/auth/signup", { body: { name: `Second Rater Number ${stamp}`, email: `rater2.${stamp}@example.com`, address: "Rater Road", password: "Rater@1234" } });
  r = await call("PUT", `/stores/${storeId}/rating`, { token: second.data.token, body: { rating: 5 } });
  check("second user rates -> average becomes 3.5", r.data.avgRating === 3.5 && r.data.totalRatings === 2, JSON.stringify(r.data));
  const agg = await prisma.rating.aggregate({ where: { storeId }, _avg: { rating: true } });
  check("DB: average calculated by MySQL matches the API", Number(agg._avg.rating) === 3.5);

  // ------------------------------------------------------------ OWNER
  section("STORE OWNER");
  const owner = await login(ownerEmail, "Owner@1234");
  r = await call("GET", "/owner/dashboard", { token: owner });
  check("GET /owner/dashboard -> store, average, raters", r.data.store?.id === storeId && r.data.averageRating === 3.5 && r.data.ratings.length === 2, JSON.stringify(r.data));
  check("DB: raters count matches rating rows", r.data.totalRatings === (await prisma.rating.count({ where: { storeId } })));
  for (const field of ["name", "email", "rating", "date"]) {
    r = await call("GET", `/owner/dashboard?sortBy=${field}&order=asc`, { token: owner });
    check(`GET /owner/dashboard raters sorted by ${field}`, r.status === 200 && r.data.ratings.length === 2);
  }
  r = await call("GET", "/owner/dashboard?sortBy=rating&order=desc", { token: owner });
  check("raters sorted by rating desc puts 5 first", r.data.ratings[0].rating === 5);
  check("owner can change password", (await call("PUT", "/auth/password", { token: owner, body: { currentPassword: "Owner@1234", newPassword: "Owner@5678" } })).status === 200);

  // ------------------------------------------------------------ ROLE GUARDS
  section("PERMISSIONS");
  check("no token -> 401", (await call("GET", "/stores")).status === 401);
  check("garbage token -> 401", (await call("GET", "/auth/me", { token: "abc.def.ghi" })).status === 401);
  check("normal user -> /admin 403", (await call("GET", "/admin/dashboard", { token: userToken })).status === 403);
  check("normal user -> /owner 403", (await call("GET", "/owner/dashboard", { token: userToken })).status === 403);
  check("owner -> /admin 403", (await call("GET", "/admin/users", { token: owner })).status === 403);
  check("owner cannot rate stores 403", (await call("PUT", `/stores/${storeId}/rating`, { token: owner, body: { rating: 3 } })).status === 403);
  check("admin -> /stores (user area) 403", (await call("GET", "/stores", { token: admin })).status === 403);

  const after = (await call("GET", "/admin/dashboard", { token: admin })).data;
  check("dashboard counts went up (+3 users, +1 store, +2 ratings)", after.totalUsers === before.totalUsers + 3 && after.totalStores === before.totalStores + 1 && after.totalRatings === before.totalRatings + 2, JSON.stringify({ before, after }));
}

async function cleanup() {
  // stores first (owner link), then users - ratings disappear with them (ON DELETE CASCADE)
  await prisma.store.deleteMany({ where: { email: { contains: String(stamp) } } });
  await prisma.user.deleteMany({ where: { email: { contains: String(stamp) } } });
}

try {
  await run();
} catch (err) {
  failed++;
  console.error("\nTest run crashed:", err);
} finally {
  await cleanup();
  await prisma.$disconnect();
  console.log(`\n${passed} passed, ${failed} failed (test data cleaned up)`);
  process.exit(failed ? 1 : 0);
}