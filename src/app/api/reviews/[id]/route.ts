import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";

const updateSchema = z.object({
  rating: z.number().int().min(1).max(10).optional(),
  review: z.string().trim().min(1).max(2000).optional(),
});

/**
 * Editing is strictly author-only (not even admins) per the spec's role
 * matrix - admins may delete reviews but not rewrite someone else's opinion.
 */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const body = updateSchema.parse(await request.json());

    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "Review not found.");
    }
    if (existing.authorId !== user.id) {
      throw new ApiError(403, "You can only edit your own reviews.");
    }

    const review = await prisma.review.update({
      where: { id },
      data: body,
      include: { author: { select: { username: true, avatarUrl: true } } },
    });

    return NextResponse.json(review);
  } catch (error) {
    return handleApiError(error);
  }
}

/** Author-only delete. Admins must use /api/admin/reviews/[id] instead. */
export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();

    const existing = await prisma.review.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, "Review not found.");
    }
    if (existing.authorId !== user.id) {
      throw new ApiError(403, "You can only delete your own reviews.");
    }

    await prisma.review.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
