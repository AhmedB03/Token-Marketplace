import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

const PLATFORM_FEE_PERCENT = Number(process.env.PLATFORM_FEE_PERCENT ?? 5) / 100;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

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

  const { listingId } = body as { listingId?: string };

  if (!listingId) {
    return NextResponse.json({ error: "listingId required" }, { status: 400 });
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: { seller: { select: { id: true, name: true } } },
  });

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }
  if (listing.status !== "ACTIVE") {
    return NextResponse.json({ error: "Listing is no longer available" }, { status: 409 });
  }
  if (listing.sellerId === session.user.id) {
    return NextResponse.json({ error: "Cannot buy your own listing" }, { status: 400 });
  }

  const platformFee = Math.round(listing.askingPrice * PLATFORM_FEE_PERCENT * 100);
  const totalCents = Math.round(listing.askingPrice * 100) + platformFee;

  // Create Stripe Checkout Session (payment intent held as escrow)
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          unit_amount: totalCents,
          product_data: {
            name: `${listing.creditAmount} ${listing.platform} credits`,
            description: `Purchased via TokenFlow escrow. Released after transfer confirmed.`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      listingId: listing.id,
      buyerId: session.user.id,
      sellerId: listing.sellerId,
      askingPrice: listing.askingPrice.toString(),
      platformFee: (platformFee / 100).toString(),
    },
    payment_intent_data: {
      capture_method: "manual", // Escrow: authorize now, capture after transfer
      metadata: {
        listingId: listing.id,
        buyerId: session.user.id,
        sellerId: listing.sellerId,
      },
    },
    success_url: `${APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${APP_URL}/listings/${listing.id}`,
  });

  return NextResponse.json({ checkoutUrl: checkoutSession.url });
}
