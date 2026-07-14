import "server-only";
import { auth } from "@clerk/nextjs/server";
import type { Role, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api-error";

/**
 * Resolves the Clerk session to our local Prisma User row. This is the ONLY
 * source of truth for identity/role used by API routes - never trust a
 * userId, role, or ownerId supplied in a request body or query string.
 */
export async function getCurrentUser(): Promise<User | null> {
  const { userId } = await auth();
  if (!userId) return null;

  return prisma.user.findUnique({ where: { clerkId: userId } });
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
