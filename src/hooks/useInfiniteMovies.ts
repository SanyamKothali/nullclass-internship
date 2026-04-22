import { useInfiniteQuery } from "@tanstack/react-query";
import { decodeCursor } from "@/lib/utils/pagination";

interface MovieItem {
  id: number;
  title: string;
  posterUrl: string;
  rating: number;
  releaseYear: number;
}

export function useInfiniteMovies(type: "popular" | "top_rated" | "upcoming" = "popular", initialData?: any) {
  return useInfiniteQuery({
    queryKey: ["movies", type],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const { page } = decodeCursor(pageParam);
      const res = await fetch(`/api/movies/listing?type=${type}&page=${page}`);
      if (!res.ok) throw new Error("Failed to fetch movies");
      return res.json();
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialData: initialData ? {
      pages: [initialData],
      pageParams: [null],
    } : undefined,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
