import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireUser, assertOwnerOrAdmin } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";

const updateSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  isPrivate: z.boolean().optional(),
});

/**
 * Public watchlists are viewable by anyone (including guests). Private
 * watchlists are only viewable by their owner or an admin - this is the
 * primary IDOR surface: fetching another user's private list by guessing/
 * incrementing an id must 403/404, never leak the contents.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const watchlist = await prisma.watchlist.findUnique({
      where: { id },
      include: { movies: true, owner: { select: { id: true, username: true } } },
    });

    if (!watchlist) {
      throw new ApiError(404, "Watchlist not found.");
    }

    if (watchlist.isPrivate) {
      const user = await getCurrentUser();
      if (!user || (user.id !== watchlist.ownerId && user.role !== "ADMIN")) {
        throw new ApiError(404, "Watchlist not found.");
      }
    }

    return NextResponse.json(watchlist);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const body = updateSchema.parse(await request.json());

    const existing = await prisma.watchlist.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "Watchlist not found.");
    }
    assertOwnerOrAdmin(user, existing.ownerId);

    const watchlist = await prisma.watchlist.update({
      where: { id },
      data: body,
      include: { movies: true },
    });

    return NextResponse.json(watchlist);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();

    const existing = await prisma.watchlist.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "Watchlist not found.");
    }
    assertOwnerOrAdmin(user, existing.ownerId);

    await prisma.watchlist.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
