import { NextRequest, NextResponse } from "next/server";
import { tmdbService } from "@/lib/tmdb/tmdb.service";
import { checkAPIPolicy } from "@/lib/security/api-policy";
import { encodeCursor } from "@/lib/utils/pagination";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  try {
    // 1. Rate Limiting + Security
    const policy = await checkAPIPolicy(req);

    if (!policy.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    // 2. Parse Cursor / Page
    const { searchParams } = new URL(req.url);
    const page = Number(searchParams.get("page")) || 1;

    // 3. Fetch from TMDb
    const response = await tmdbService.getPopularActors(page);

    if (!response || !response.results) {
      return NextResponse.json({ items: [], nextCursor: null });
    }

    // 4. Transform to standard PaginatedResponse
    const items = response.results.map((c) => ({
      id: c.id,
      name: c.name,
      image: `https://image.tmdb.org/t/p/w500${c.profile_path}`,
      knownFor: Array.isArray(c.known_for)
        ? c.known_for
            .filter((k: any) => k.media_type === "movie" && k.title)
            .map((k: any) => k.title)
            .slice(0, 3)
            .join(", ")
        : "Popular Actor"
    }));

    const nextCursor = page < response.total_pages ? encodeCursor(page + 1) : null;

    return NextResponse.json({
      items,
      nextCursor,
      totalItems: response.total_results,
      totalPages: response.total_pages
    });

  } catch (error) {
    console.error("[API Actors] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
