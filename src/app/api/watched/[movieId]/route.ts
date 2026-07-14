import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ApiError, handleApiError } from "@/lib/api-error";
import type { MediaType } from "@prisma/client";

/**
 * The delete is scoped by `userId: user.id` in the where clause itself, so
 * there is no way to pass another user's watched-entry id and have it match -
 * ownership is enforced by construction, not by a separate check.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ movieId: string }> },
) {
  try {
    const { movieId } = await params;
    const user = await requireUser();

    const mediaTypeParam = (request.nextUrl.searchParams.get("mediaType") ?? "movie").toUpperCase();
    if (mediaTypeParam !== "MOVIE" && mediaTypeParam !== "TV") {
      throw new ApiError(400, "mediaType must be 'movie' or 'tv'.");
    }

    await prisma.watchedMovie.deleteMany({
      where: {
        userId: user.id,
        tmdbId: Number(movieId),
        mediaType: mediaTypeParam as MediaType,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
