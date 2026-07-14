import { NextResponse } from "next/server";

import { getTvDetails } from "@/lib/tmdb";
import { handleApiError } from "@/lib/api-error";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await getTvDetails(id);
    return NextResponse.json(data);
  } catch (error) {
    return handleApiError(error);
  }
}
