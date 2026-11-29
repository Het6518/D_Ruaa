import "../src/config/env.js";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import prisma from "../src/config/prisma.js";

async function createAdmin() {
  const email = (process.argv[2] ?? "store-admin@fragrancesbydruaa.com").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Provide a valid admin email address.");
  }

  const password = randomBytes(24).toString("base64url");
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    await prisma.user.create({
      data: { email, name: "D'Ruaa Store Admin", passwordHash, role: "ADMIN" },
    });
  } catch (error) {
    if (error.code === "P2002") throw new Error("That email already exists. Rerun the command with a different email.");
    throw new Error("Could not create the admin. Check DATABASE_URL and apply the Prisma migrations.");
  }

  console.log(`Admin email: ${email}\nPassword: ${password}`);
}

try {
  await createAdmin();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
