import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import type { WebhookEvent } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

/**
 * Syncs Clerk users into our local Prisma `User` table so every other route
 * has a stable local id/role to authorize against. This is the only place
 * local User rows are created - never via a client-facing "register" API.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook secret not configured." }, { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers." }, { status: 400 });
  }

  const body = await request.text();
  const wh = new Webhook(secret);

  let event: WebhookEvent;
  try {
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent;
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const { id, email_addresses, username, image_url } = event.data;
    const email = email_addresses[0]?.email_address ?? `${id}@no-email.local`;
    const baseUsername = (username ?? email.split("@")[0] ?? "user").toLowerCase();

    let finalUsername = baseUsername;
    let suffix = 0;
    while (
      await prisma.user.findFirst({
        where: { username: finalUsername, NOT: { clerkId: id } },
      })
    ) {
      suffix += 1;
      finalUsername = `${baseUsername}${suffix}`;
    }

    await prisma.user.upsert({
      where: { clerkId: id },
      update: { email, username: finalUsername, avatarUrl: image_url },
      create: { clerkId: id, email, username: finalUsername, avatarUrl: image_url },
    });
  }

  if (event.type === "user.deleted" && event.data.id) {
    await prisma.user.deleteMany({ where: { clerkId: event.data.id } });
  }

  return NextResponse.json({ received: true });
}
