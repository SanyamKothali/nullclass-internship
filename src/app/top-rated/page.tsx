import { Suspense } from "react";
import { tmdbService } from "@/lib/tmdb/tmdb.service";
import InfiniteMovieList from "@/components/movies/InfiniteMovieList.client";
import OfflineBoundary from "@/components/system/OfflineBoundary";
import { encodeCursor } from "@/lib/utils/pagination";

// Edge Runtime: Enhanced TTFB for listing routes
export const runtime = "edge";

export default async function TopRatedPage() {
  // 1. Fetch Page 1 and Config on server
  const [response, config] = await Promise.all([
    tmdbService.getTopRatedMovies(1),
    tmdbService.getConfig()
  ]);

  if (!response || !response.results) {
    return (
      <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">
        <p className="text-lg">Unable to load movies at this time.</p>
      </div>
    );
  }

  // 2. Format initialData
  const initialData = {
    items: response.results.map(movie => ({
      id: movie.id,
      title: movie.title,
      posterUrl: movie.poster_path
        ? `${config.images.secure_base_url}w500${movie.poster_path}`
        : "/placeholder-movie.jpg",
      rating: movie.vote_average,
      releaseYear: new Date(movie.release_date).getFullYear(),
    })),
    nextCursor: response.total_pages > 1 ? encodeCursor(2) : null,
    totalItems: response.total_results,
    totalPages: response.total_pages
  };

  return (
    <OfflineBoundary>
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold mb-8 transition-colors hover:text-yellow-500 inline-block cursor-default">
          Top Rated Movies
        </h1>

        <Suspense
          fallback={
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
                <div key={i} className="h-96 bg-zinc-900/60 rounded-lg animate-pulse" />
              ))}
            </div>
          }
        >
          <InfiniteMovieList type="top_rated" initialData={initialData} />
        </Suspense>
      </div>
    </OfflineBoundary>
  );
}
