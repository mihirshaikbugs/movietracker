import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";

const createSchema = z.object({
  tmdbId: z.number().int().positive(),
  mediaType: z.enum(["MOVIE", "TV"]).or(z.enum(["movie", "tv"]).transform((v) => v.toUpperCase() as "MOVIE" | "TV")),
  rating: z.number().int().min(1).max(10),
  review: z.string().trim().min(1).max(2000),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = createSchema.parse(await request.json());

    const existing = await prisma.review.findUnique({
      where: {
        authorId_tmdbId_mediaType: {
          authorId: user.id,
          tmdbId: body.tmdbId,
          mediaType: body.mediaType,
        },
      },
    });
    if (existing) {
      throw new ApiError(409, "You already reviewed this title. Edit your existing review instead.");
    }

    const review = await prisma.review.create({
      data: {
        authorId: user.id,
        tmdbId: body.tmdbId,
        mediaType: body.mediaType,
        rating: body.rating,
        review: body.review,
      },
      include: { author: { select: { username: true, avatarUrl: true } } },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
