import { Suspense } from "react";
import { Trophy } from "lucide-react";
import ActorAwards from "@/components/actors/ActorAwards";

export default async function AwardsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const actorId = Number(id);

  return (
    <section className="bg-card border border-border rounded-xl p-6 h-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-accent/10 rounded-lg">
          <Trophy className="w-5 h-5 text-accent" />
        </div>
        <h2 className="text-xl font-bold text-card-foreground">Awards & Nominations</h2>
      </div>

      <Suspense fallback={
        <div className="space-y-6">
          <div className="h-6 bg-muted rounded w-1/3 animate-pulse" />
          <div className="h-20 bg-muted/50 rounded animate-pulse" />
          <div className="h-20 bg-muted/50 rounded animate-pulse" />
        </div>
      }>
        <ActorAwards id={actorId} />
      </Suspense>
    </section>
  );
}
