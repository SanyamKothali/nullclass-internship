import { tmdbService } from "@/lib/tmdb/tmdb.service";
import PopularActorsList from "@/components/actors/PopularActorsList.client";
import OfflineBoundary from "@/components/system/OfflineBoundary";
import { encodeCursor } from "@/lib/utils/pagination";

// Edge Runtime: Optimized for global performance and low TTFB
export const dynamic = "force-dynamic";
export const runtime = "edge";

export default async function ActorsPage() {
    // 1. Fetch ONLY Page 1 on the server for SEO and fast initial paint
    const response = await tmdbService.getPopularActors(1);
    
    if (!response || !response.results) {
        return (
            <div className="container mx-auto px-4 py-20 text-center text-muted-foreground">
                <p className="text-lg">Unable to load actors at this time.</p>
            </div>
        );
    }

    // 2. Format initialData to match hook expectation
    const initialData = {
        items: response.results.map(c => ({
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
        })),
        nextCursor: response.total_pages > 1 ? encodeCursor(2) : null,
        totalItems: response.total_results,
        totalPages: response.total_pages
    };

    return (
        <OfflineBoundary>
            <div className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-8">Popular Actors</h1>
                <PopularActorsList initialData={initialData} />
            </div>
        </OfflineBoundary>
    );
}
