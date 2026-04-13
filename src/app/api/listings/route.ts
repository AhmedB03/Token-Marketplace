import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Platform } from "@prisma/client";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { platform, creditAmount, askingPrice, expiryDate, transferMethod, description } =
    body as Record<string, unknown>;

  // Validate
  if (!Object.values(Platform).includes(platform as Platform)) {
    return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  }
  if (typeof creditAmount !== "number" || creditAmount <= 0) {
    return NextResponse.json({ error: "Invalid credit amount" }, { status: 400 });
  }
  if (typeof askingPrice !== "number" || askingPrice <= 0) {
    return NextResponse.json({ error: "Invalid asking price" }, { status: 400 });
  }
  if (typeof expiryDate !== "string" || !expiryDate) {
    return NextResponse.json({ error: "Invalid expiry date" }, { status: 400 });
  }
  if (typeof transferMethod !== "string" || !transferMethod.trim()) {
    return NextResponse.json({ error: "Transfer method required" }, { status: 400 });
  }

  const expiry = new Date(expiryDate);
  if (isNaN(expiry.getTime()) || expiry <= new Date()) {
    return NextResponse.json({ error: "Expiry date must be in the future" }, { status: 400 });
  }

  const listing = await prisma.listing.create({
    data: {
      sellerId: session.user.id,
      platform: platform as Platform,
      creditAmount,
      askingPrice,
      expiryDate: expiry,
      transferMethod: (transferMethod as string).trim(),
      description: typeof description === "string" ? description.trim() || null : null,
    },
  });

  return NextResponse.json(listing, { status: 201 });
}
