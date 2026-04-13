import { PrismaClient, Platform, ListingStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Create seed users
  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice Chen",
      image: "https://avatars.githubusercontent.com/u/1?v=4",
      rating: 4.9,
      totalSales: 23,
      verified: true,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      email: "bob@example.com",
      name: "Bob Martinez",
      image: "https://avatars.githubusercontent.com/u/2?v=4",
      rating: 4.7,
      totalSales: 11,
      verified: true,
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: "carol@example.com" },
    update: {},
    create: {
      email: "carol@example.com",
      name: "Carol Kim",
      image: "https://avatars.githubusercontent.com/u/3?v=4",
      rating: 4.5,
      totalSales: 4,
      verified: false,
    },
  });

  // Create seed listings
  const listings = [
    {
      sellerId: alice.id,
      platform: Platform.OPENAI,
      creditAmount: 500,
      askingPrice: 420,
      expiryDate: new Date("2025-06-30"),
      transferMethod: "API key transfer",
      status: ListingStatus.ACTIVE,
      description:
        "Unused GPT-4 credits from a cancelled project. Credits expire end of June. Will transfer via OpenAI organization invite.",
    },
    {
      sellerId: alice.id,
      platform: Platform.ANTHROPIC,
      creditAmount: 200,
      askingPrice: 175,
      expiryDate: new Date("2025-08-15"),
      transferMethod: "Direct account transfer",
      status: ListingStatus.ACTIVE,
      description:
        "Claude API credits — bought in bulk, only used a fraction. Transferring via Anthropic workspace.",
    },
    {
      sellerId: bob.id,
      platform: Platform.OPENAI,
      creditAmount: 1000,
      askingPrice: 840,
      expiryDate: new Date("2025-12-31"),
      transferMethod: "API key transfer",
      status: ListingStatus.ACTIVE,
      description:
        "Large batch of OpenAI credits from enterprise plan downgrade. No expiry pressure, priced to move fast.",
    },
    {
      sellerId: bob.id,
      platform: Platform.GEMINI,
      creditAmount: 300,
      askingPrice: 245,
      expiryDate: new Date("2025-07-01"),
      transferMethod: "Google Cloud billing transfer",
      status: ListingStatus.ACTIVE,
      description:
        "Gemini API credits via Google Cloud. Leftover from a research grant. Transferring through GCP billing.",
    },
    {
      sellerId: carol.id,
      platform: Platform.ANTHROPIC,
      creditAmount: 100,
      askingPrice: 88,
      expiryDate: new Date("2025-09-30"),
      transferMethod: "Direct account transfer",
      status: ListingStatus.ACTIVE,
      description: "Small batch of Anthropic credits. Great for smaller teams or personal projects.",
    },
    {
      sellerId: carol.id,
      platform: Platform.OPENAI,
      creditAmount: 250,
      askingPrice: 200,
      expiryDate: new Date("2025-05-31"),
      transferMethod: "API key transfer",
      status: ListingStatus.ACTIVE,
      description: "OpenAI credits expiring soon — priced aggressively. First come first served.",
    },
  ];

  for (const listing of listings) {
    await prisma.listing.create({ data: listing });
  }

  console.log("Seed complete.");
  console.log(`Created users: alice (${alice.id}), bob (${bob.id}), carol (${carol.id})`);
  console.log(`Created ${listings.length} listings`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
