import { NextResponse } from "next/server";

import { getTrendingMovies } from "@/lib/tmdb";
import { handleApiError } from "@/lib/api-error";

export async function GET() {
  try {
    const data = await getTrendingMovies("week");
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
