import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { ApiError, handleApiError } from "@/lib/api-error";
import type { MediaType } from "@prisma/client";

/** Community reviews for a title are public - no auth required to read them. */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ tmdbId: string }> },
) {
  try {
    const { tmdbId } = await params;
    const mediaTypeParam = (request.nextUrl.searchParams.get("mediaType") ?? "movie").toUpperCase();
    if (mediaTypeParam !== "MOVIE" && mediaTypeParam !== "TV") {
      throw new ApiError(400, "mediaType must be 'movie' or 'tv'.");
    }

    const reviews = await prisma.review.findMany({
      where: { tmdbId: Number(tmdbId), mediaType: mediaTypeParam as MediaType },
      include: { author: { select: { username: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    return handleApiError(error);
  }
}
