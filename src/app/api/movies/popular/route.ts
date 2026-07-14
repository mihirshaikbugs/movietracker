import { NextRequest, NextResponse } from "next/server";

import { getPopularMovies, discoverByGenre } from "@/lib/tmdb";
import { handleApiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
    const genre = request.nextUrl.searchParams.get("genre");
    const data = genre ? await discoverByGenre("movie", genre, page) : await getPopularMovies(page);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
