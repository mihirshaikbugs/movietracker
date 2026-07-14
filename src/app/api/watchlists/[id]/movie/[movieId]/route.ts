import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUser, assertOwnerOrAdmin } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";
import type { MediaType } from "@prisma/client";

/** Removing a title requires owning the watchlist it lives in (or admin). */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; movieId: string }> },
) {
  try {
    const { id, movieId } = await params;
    const user = await requireUser();

    const mediaTypeParam = (request.nextUrl.searchParams.get("mediaType") ?? "movie").toUpperCase();
    if (mediaTypeParam !== "MOVIE" && mediaTypeParam !== "TV") {
      throw new ApiError(400, "mediaType must be 'movie' or 'tv'.");
    }

    const watchlist = await prisma.watchlist.findUnique({ where: { id } });
    if (!watchlist) {
      throw new ApiError(404, "Watchlist not found.");
    }
    assertOwnerOrAdmin(user, watchlist.ownerId);

    await prisma.watchlistMovie.deleteMany({
      where: {
        watchlistId: id,
        tmdbId: Number(movieId),
        mediaType: mediaTypeParam as MediaType,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
