import "server-only";
import type { User } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface ClerkUserData {
  clerkId: string;
  email: string;
  username: string | null;
  avatarUrl: string | null;
}

/**
 * Shared by the Clerk webhook and by getCurrentUser's fallback path, so a
 * missed or delayed webhook (e.g. no public tunnel in local dev) can't leave
 * a signed-in Clerk session without a usable local User row.
 */
export async function syncUserFromClerk({ clerkId, email, username, avatarUrl }: ClerkUserData): Promise<User> {
  // Strip characters that aren't safe in a URL path segment (e.g. the "+" in
  // gmail-style "name+tag@..." addresses) - an unsanitized username derived
  // from an email local-part can break its own /profile/[username] route.
  const raw = (username ?? email.split("@")[0] ?? "user").toLowerCase().replace(/[^a-z0-9_-]/g, "");
  const baseUsername = raw || "user";

  let finalUsername = baseUsername;
  let suffix = 0;
  while (
    await prisma.user.findFirst({
      where: { username: finalUsername, NOT: { clerkId } },
    })
  ) {
    suffix += 1;
    finalUsername = `${baseUsername}${suffix}`;
  }

  return prisma.user.upsert({
    where: { clerkId },
    update: { email, username: finalUsername, avatarUrl },
    create: { clerkId, email, username: finalUsername, avatarUrl },
  });
}
