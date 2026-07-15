import "server-only";
import { auth, clerkClient } from "@clerk/nextjs/server";
import type { Role, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api-error";
import { syncUserFromClerk } from "@/lib/sync-user";

/**
 * Resolves the Clerk session to our local Prisma User row. This is the ONLY
 * source of truth for identity/role used by API routes - never trust a
 * userId, role, or ownerId supplied in a request body or query string.
 */
export async function getCurrentUser(): Promise<User | null> {
  const { userId } = await auth();
  if (!userId) return null;

  const existing = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (existing) return existing;

  // The webhook is the primary sync path, but it can be missed or delayed
  // (e.g. no public tunnel in local dev) - fall back to Clerk's own trusted
  // server API so an authenticated session is never stuck without a local row.
  const client = await clerkClient();
  const clerkUser = await client.users.getUser(userId);
  const email = clerkUser.emailAddresses[0]?.emailAddress ?? `${userId}@no-email.local`;

  return syncUserFromClerk({
    clerkId: userId,
    email,
    username: clerkUser.username,
    avatarUrl: clerkUser.imageUrl,
  });
}

/** Throws 401 if not signed in, 403 if banned. Never returns null. */
export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new ApiError(401, "You must be signed in to do that.");
  }
  if (user.isBanned) {
    throw new ApiError(403, "Your account has been banned.");
  }
  return user;
}

/** Throws 401/403 unless the signed-in user has the ADMIN role. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== ("ADMIN" as Role)) {
    throw new ApiError(403, "Admin access required.");
  }
  return user;
}

/**
 * Throws 403 unless `user` owns the resource or is an admin. Centralizing
 * this means every ownership check in the app (watchlists, watched entries,
 * reviews, profile edits) uses identical, server-enforced logic.
 */
export function assertOwnerOrAdmin(user: User, resourceOwnerId: string): void {
  if (user.role === ("ADMIN" as Role)) return;
  if (user.id !== resourceOwnerId) {
    throw new ApiError(403, "You do not have permission to modify this resource.");
  }
}
