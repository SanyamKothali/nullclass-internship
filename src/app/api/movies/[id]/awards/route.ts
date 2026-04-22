import { NextRequest, NextResponse } from "next/server";
import { getMovieAwards } from "@/lib/omdb/omdb.service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Missing IMDb ID" }, { status: 400 });

  try {
    const awards = await getMovieAwards(id);
    return NextResponse.json({ awards });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch awards" }, { status: 500 });
  }
}
