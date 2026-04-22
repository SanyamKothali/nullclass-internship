import { NextRequest, NextResponse } from "next/server";
import { tmdbService } from "@/lib/tmdb/tmdb.service";
import { checkAPIPolicy } from "@/lib/security/api-policy";
import { encodeCursor } from "@/lib/utils/pagination";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  try {
    const policy = await checkAPIPolicy(req);
    if (!policy.allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "popular";
    const page = Number(searchParams.get("page")) || 1;

    let response;
    if (type === "top_rated") {
      response = await tmdbService.getTopRatedMovies(page);
    } else if (type === "upcoming") {
      const { getComingSoonMovies } = await import("@/lib/tmdb/tmdb.service");
      // Note: TMDB's /movie/upcoming is paginated
      response = await tmdbService.request<any>("/movie/upcoming", { page: page.toString() });
    } else {
      response = await tmdbService.getPopularMovies(page);
    }

    if (!response || !response.results) {
      return NextResponse.json({ items: [], nextCursor: null });
    }

    const config = await tmdbService.getConfig();

    const items = response.results.map((m: any) => ({
      id: m.id,
      title: m.title,
      posterUrl: m.poster_path
        ? `${config.images.secure_base_url}w500${m.poster_path}`
        : "/placeholder-movie.jpg",
      rating: m.vote_average,
      releaseYear: new Date(m.release_date).getFullYear(),
    }));

    const nextCursor = page < response.total_pages ? encodeCursor(page + 1) : null;

    return NextResponse.json({
      items,
      nextCursor,
      totalItems: response.total_results,
      totalPages: response.total_pages
    });

  } catch (error) {
    console.error("[API Movies] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
