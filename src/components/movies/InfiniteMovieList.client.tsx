"use client";

import { useInfiniteMovies } from "@/hooks/useInfiniteMovies";
import MovieCard from "@/components/MovieCard";
import InfiniteScroll from "@/components/ui/InfiniteScroll.client";
import Link from "next/link";
import { useMemo } from "react";
import { deduplicateItems } from "@/lib/utils/pagination";

interface MovieItem {
  id: number;
  title: string;
  posterUrl: string;
  rating: number;
  releaseYear: number;
}

interface InfiniteMovieListProps {
  type: "popular" | "top_rated" | "upcoming";
  initialData: {
    items: MovieItem[];
    nextCursor: string | null;
    totalItems: number;
    totalPages: number;
  };
}

export default function InfiniteMovieList({ type, initialData }: InfiniteMovieListProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isError,
  } = useInfiniteMovies(type, initialData);

  const allMovies = useMemo(() => {
    if (!data) return [];
    return data.pages.reduce((acc: MovieItem[], page: any) => {
      return deduplicateItems(acc, page.items);
    }, []);
  }, [data]);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {allMovies.map((movie) => (
          <Link
            key={movie.id}
            href={`/movies/${movie.id}`}
            className="block h-full transition-transform hover:scale-105"
          >
            <MovieCard
              id={movie.id}
              title={movie.title}
              rating={movie.rating}
              image={movie.posterUrl}
              posterUrl={movie.posterUrl}
              year={movie.releaseYear}
              genre={[]} // TMDb listing level genres skipped for now
            />
          </Link>
        ))}
      </div>

      <InfiniteScroll
        onIntersect={() => fetchNextPage()}
        isLoading={isFetchingNextPage}
        hasMore={!!hasNextPage}
        isError={isError}
      />
    </div>
  );
}
