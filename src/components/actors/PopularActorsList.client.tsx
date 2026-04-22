"use client";

import { useInfiniteActors, ActorItem } from "@/hooks/useInfiniteActors";
import ActorCard from "./ActorCard.client";
import InfiniteScroll from "@/components/ui/InfiniteScroll.client";
import { useMemo } from "react";
import { deduplicateItems } from "@/lib/utils/pagination";

interface PopularActorsListProps {
  initialData: {
    items: ActorItem[];
    nextCursor: string | null;
    totalItems: number;
    totalPages: number;
  };
}

export default function PopularActorsList({ initialData }: PopularActorsListProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isError,
  } = useInfiniteActors(initialData);

  // Deduplicate items across all pages just in case (as requested)
  const allActors = useMemo(() => {
    if (!data) return [];
    return data.pages.reduce((acc: ActorItem[], page: any) => {
      return deduplicateItems(acc, page.items);
    }, []);
  }, [data]);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {allActors.map((actor) => (
          <ActorCard
            key={actor.id}
            id={actor.id}
            name={actor.name}
            image={actor.image}
            knownFor={actor.knownFor}
          />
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
