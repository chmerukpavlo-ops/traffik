import "dotenv/config";

import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seeding is disabled in production.");
  }

  const passwordHash = await bcrypt.hash("admin12345", 10);
  const userPasswordHash = await bcrypt.hash("user12345", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@traffic.local" },
    update: {
      role: "ADMIN",
      password: passwordHash,
      telegram: "@traffic_admin",
      balance: 0,
    },
    create: {
      email: "admin@traffic.local",
      password: passwordHash,
      telegram: "@traffic_admin",
      role: "ADMIN",
      balance: 0,
    },
  });

  const userOne = await prisma.user.upsert({
    where: { email: "user1@traffic.local" },
    update: {
      role: "USER",
      password: userPasswordHash,
      telegram: "@traffer_one",
      balance: 145.5,
    },
    create: {
      email: "user1@traffic.local",
      password: userPasswordHash,
      telegram: "@traffer_one",
      role: "USER",
      balance: 145.5,
    },
  });

  const userTwo = await prisma.user.upsert({
    where: { email: "user2@traffic.local" },
    update: {
      role: "USER",
      password: userPasswordHash,
      telegram: "@traffer_two",
      balance: 63.25,
    },
    create: {
      email: "user2@traffic.local",
      password: userPasswordHash,
      telegram: "@traffer_two",
      role: "USER",
      balance: 63.25,
    },
  });

  await prisma.linkRequest.deleteMany({});
  await prisma.withdrawal.deleteMany({});
  await prisma.stats.deleteMany({});
  await prisma.learningMaterial.deleteMany({});
  await prisma.offer.deleteMany({});

  const [offerA, offerB, offerC] = await prisma.$transaction([
    prisma.offer.create({
      data: {
        title: "Crypto Wallet Signup",
        description: "Tier-1 GEO, payout after verified registration.",
        payout: 45,
        channel: "CRYPTO",
      },
    }),
    prisma.offer.create({
      data: {
        title: "Dating CPL",
        description: "Mobile-first funnel, fast moderation.",
        payout: 18.5,
        channel: "DATING",
      },
    }),
    prisma.offer.create({
      data: {
        title: "Nutra COD",
        description: "COD flow for selected GEOs.",
        payout: 32,
        channel: "NUTRA",
      },
    }),
  ]);

  await prisma.linkRequest.createMany({
    data: [
      {
        userId: userOne.id,
        offerId: offerA.id,
        status: "PENDING",
      },
      {
        userId: userOne.id,
        offerId: offerB.id,
        status: "APPROVED",
        link: "https://trk.example.com/offer-b?aff=user1",
      },
      {
        userId: userTwo.id,
        offerId: offerC.id,
        status: "REJECTED",
      },
    ],
  });

  await prisma.withdrawal.createMany({
    data: [
      {
        userId: userOne.id,
        amount: 40,
        method: "USDT",
        details: "TRC20 TJVd...123",
        status: "PENDING",
      },
      {
        userId: userTwo.id,
        amount: 25,
        method: "CARD",
        details: "4444 **** **** 1234",
        status: "PAID",
      },
    ],
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await prisma.stats.createMany({
    data: [
      {
        userId: userOne.id,
        offerId: offerA.id,
        date: today,
        conversions: 5,
        earnings: 92.5,
      },
      {
        userId: userOne.id,
        offerId: offerB.id,
        date: yesterday,
        conversions: 3,
        earnings: 55.5,
      },
      {
        userId: userTwo.id,
        offerId: offerC.id,
        date: today,
        conversions: 2,
        earnings: 36,
      },
    ],
  });

  await prisma.learningMaterial.createMany({
    data: [
      {
        title: "Traffic QA Checklist",
        slug: "traffic-qa-checklist",
        content: "1. Validate landing\n2. Validate postback\n3. Validate cap limits",
        category: "Checklist",
        isPublished: true,
        createdById: admin.id,
      },
      {
        title: "Offer Launch Guide",
        slug: "offer-launch-guide",
        content: "Use this guide before launching a new offer.",
        category: "Guide",
        isPublished: true,
        createdById: admin.id,
      },
      {
        title: "Team Internal Rules Draft",
        slug: "team-internal-rules-draft",
        content: "Draft notes for internal policy.",
        category: "Rules",
        isPublished: false,
        createdById: admin.id,
      },
    ],
  });

  console.log("Seed completed.");
  console.log("Admin:", admin.email, "password: admin12345");
  console.log("User:", userOne.email, "password: user12345");
  console.log("User:", userTwo.email, "password: user12345");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
