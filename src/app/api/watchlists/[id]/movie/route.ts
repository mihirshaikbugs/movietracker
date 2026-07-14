import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { requireUser, assertOwnerOrAdmin } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";

const addSchema = z.object({
  tmdbId: z.number().int().positive(),
  mediaType: z.enum(["MOVIE", "TV"]).or(z.enum(["movie", "tv"]).transform((v) => v.toUpperCase() as "MOVIE" | "TV")),
});

/** Adding a title to a watchlist requires owning that watchlist (or admin). */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const user = await requireUser();
    const body = addSchema.parse(await request.json());

    const watchlist = await prisma.watchlist.findUnique({ where: { id } });
    if (!watchlist) {
      throw new ApiError(404, "Watchlist not found.");
    }
    assertOwnerOrAdmin(user, watchlist.ownerId);

    const movie = await prisma.watchlistMovie.upsert({
      where: {
        watchlistId_tmdbId_mediaType: {
          watchlistId: id,
          tmdbId: body.tmdbId,
          mediaType: body.mediaType,
        },
      },
      update: {},
      create: {
        watchlistId: id,
        tmdbId: body.tmdbId,
        mediaType: body.mediaType,
      },
    });

    return NextResponse.json(movie, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
