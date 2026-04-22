"use client";

import { useEffect, useRef, useCallback } from "react";
import { Loader2 } from "lucide-react";

interface InfiniteScrollProps {
  onIntersect: () => void;
  isLoading: boolean;
  hasMore: boolean;
  isError?: boolean;
  rootMargin?: string;
  threshold?: number;
  manualLoadFallback?: boolean;
}

/**
 * InfiniteScroll Component
 * Triggers onIntersect when the element comes into view.
 */
export default function InfiniteScroll({
  onIntersect,
  isLoading,
  hasMore,
  isError = false,
  rootMargin = "100px",
  threshold = 0.1,
  manualLoadFallback = false,
}: InfiniteScrollProps) {
  const observerRef = useRef<HTMLDivElement>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasMore && !isLoading && !isError) {
        onIntersect();
      }
    },
    [onIntersect, hasMore, isLoading, isError]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      rootMargin,
      threshold,
    });

    const currentRef = observerRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [handleObserver, rootMargin, threshold]);

  if (!hasMore && !isLoading && !isError) return null;

  return (
    <div ref={observerRef} className="py-12 flex flex-col items-center justify-center w-full">
      {isLoading && (
        <div className="flex items-center gap-3 text-zinc-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Loading more movies...</span>
        </div>
      )}

      {isError && (
        <div className="text-center">
          <p className="text-sm text-red-500 mb-4">Failed to load more items.</p>
          <button
            onClick={() => onIntersect()}
            className="px-4 py-2 bg-zinc-800 text-white rounded-lg text-sm hover:bg-zinc-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {!isLoading && hasMore && !isError && manualLoadFallback && (
        <button
          onClick={() => onIntersect()}
          className="px-6 py-2 bg-yellow-500 text-black font-bold rounded-lg text-sm hover:bg-yellow-400 transition-colors"
        >
          Load More
        </button>
      )}

      {!hasMore && !isLoading && (
        <p className="text-sm text-zinc-500 italic">You've reached the end of the list.</p>
      )}
    </div>
  );
}
