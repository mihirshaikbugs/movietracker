import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";

// Deliberately does NOT include `role` - role can only ever be changed via
// the admin API, never by a user editing their own profile.
const updateSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores.")
    .optional(),
  bio: z.string().trim().max(280).optional(),
  avatarUrl: z.string().url().optional().or(z.literal("")),
});

export async function GET() {
  try {
    const user = await requireUser();
    const [watchedCount, reviewCount, watchlistCount] = await Promise.all([
      prisma.watchedMovie.count({ where: { userId: user.id } }),
      prisma.review.count({ where: { authorId: user.id } }),
      prisma.watchlist.count({ where: { ownerId: user.id } }),
    ]);

    return NextResponse.json({ ...user, watchedCount, reviewCount, watchlistCount });
  } catch (error) {
    return handleApiError(error);
  }
}

/** Always updates `where: { id: user.id }` - a user can never target another user's row. */
export async function PATCH(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = updateSchema.parse(await request.json());

    if (body.username && body.username !== user.username) {
      const taken = await prisma.user.findUnique({ where: { username: body.username } });
      if (taken) {
        throw new ApiError(409, "That username is already taken.");
      }
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...(body.username ? { username: body.username } : {}),
        ...(body.bio !== undefined ? { bio: body.bio } : {}),
        ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl || null } : {}),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return handleApiError(error);
  }
}
