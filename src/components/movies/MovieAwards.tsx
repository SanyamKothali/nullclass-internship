import { getMovieAwards } from "@/lib/omdb/omdb.service";
import { Award } from "lucide-react";

export default async function MovieAwards({ imdbId }: { imdbId: string }) {
  const awards = await getMovieAwards(imdbId).catch(() => "No awards information available.");

  return (
    <div className="container mx-auto px-4 mt-8">
      <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-2xl flex items-center gap-6">
        <div className="p-4 bg-yellow-500/10 rounded-full">
          <Award className="text-yellow-500 w-8 h-8" />
        </div>
        <div>
          <h3 className="text-sm uppercase tracking-wider text-zinc-500 font-bold mb-1">Awards & Recognition</h3>
          <p className="text-lg text-white font-medium">{awards}</p>
        </div>
      </div>
    </div>
  );
}
