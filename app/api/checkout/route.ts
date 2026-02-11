import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const { email } = (await req.json().catch(() => ({}))) as { email?: string | null };

  const priceId = process.env.STRIPE_PRICE_ID;
  const baseUrl = process.env.APP_BASE_URL;
  if (!priceId || !baseUrl) {
    return new NextResponse("Server is not configured (STRIPE_PRICE_ID / APP_BASE_URL missing).", { status: 500 });
  }

  // Create purchase first to get purchaseId for Stripe metadata
  const purchase = await prisma.purchase.create({
    data: { status: "pending", email: email ?? null },
  });

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: email ?? undefined,
    success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/cancel`,
    metadata: { purchaseId: purchase.id },
    allow_promotion_codes: true,
  });

  await prisma.purchase.update({
    where: { id: purchase.id },
    data: { stripeSessionId: session.id },
  });

  return NextResponse.json({ url: session.url });
}
