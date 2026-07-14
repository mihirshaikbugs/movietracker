import { NextRequest, NextResponse } from "next/server";

import { searchMulti } from "@/lib/tmdb";
import { handleApiError } from "@/lib/api-error";

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q")?.trim();
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");

    if (!query) {
      return NextResponse.json({ page: 1, results: [], total_pages: 0, total_results: 0 });
    }

    const data = await searchMulti(query, page);
    const results = data.results.filter((r) => r.media_type === "movie" || r.media_type === "tv");
    return NextResponse.json({ ...data, results });
  } catch (error) {
    return handleApiError(error);
  }
}
