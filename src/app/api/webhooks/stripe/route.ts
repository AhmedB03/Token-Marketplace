import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Webhook verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const { listingId, buyerId, sellerId, askingPrice, platformFee } =
          session.metadata ?? {};

        if (!listingId || !buyerId || !sellerId) break;

        const amount = parseFloat(askingPrice ?? "0");
        const fee = parseFloat(platformFee ?? "0");
        const sellerPayout = amount - fee;

        // Create transaction record
        await prisma.transaction.create({
          data: {
            listingId,
            buyerId,
            sellerId,
            amount,
            platformFee: fee,
            sellerPayout,
            status: "ESCROW",
            stripePaymentIntentId: session.payment_intent as string,
          },
        });

        // Mark listing as pending transfer
        await prisma.listing.update({
          where: { id: listingId },
          data: { status: "PENDING_TRANSFER" },
        });

        break;
      }

      case "payment_intent.canceled": {
        const pi = event.data.object as Stripe.PaymentIntent;
        await prisma.transaction.updateMany({
          where: { stripePaymentIntentId: pi.id },
          data: { status: "CANCELLED" },
        });

        // Reactivate the listing
        const tx = await prisma.transaction.findFirst({
          where: { stripePaymentIntentId: pi.id },
        });
        if (tx) {
          await prisma.listing.update({
            where: { id: tx.listingId },
            data: { status: "ACTIVE" },
          });
        }
        break;
      }

      default:
        break;
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
