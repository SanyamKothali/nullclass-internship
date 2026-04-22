import { useInfiniteQuery } from "@tanstack/react-query";
import { decodeCursor } from "@/lib/utils/pagination";

export interface ActorItem {
  id: number;
  name: string;
  image: string;
  knownFor: string;
}

export function useInfiniteActors(initialData?: any) {
  return useInfiniteQuery({
    queryKey: ["actors", "popular"],
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const { page } = decodeCursor(pageParam);
      const res = await fetch(`/api/actors/popular?page=${page}`);
      if (!res.ok) throw new Error("Failed to fetch actors");
      return res.json();
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialData: initialData ? {
      pages: [initialData],
      pageParams: [null],
    } : undefined,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
