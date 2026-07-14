import { NextResponse } from "next/server";

import { getGenres } from "@/lib/tmdb";
import { handleApiError } from "@/lib/api-error";
import { ApiError } from "@/lib/api-error";
import type { MediaType } from "@/types/tmdb";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ mediaType: string }> },
) {
  try {
    const { mediaType } = await params;
    if (mediaType !== "movie" && mediaType !== "tv") {
      throw new ApiError(400, "mediaType must be 'movie' or 'tv'.");
    }
    const data = await getGenres(mediaType as MediaType);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
