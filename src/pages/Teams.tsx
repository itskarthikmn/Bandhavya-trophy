import { Shield } from "lucide-react";
import { TeamGrid } from "../components/TeamGrid";
import { EmptyState, PageHeader } from "../components/ui";
import { useSiteData } from "../lib/data";

export function TeamsPage() {
  const { teams, owners, players, config } = useSiteData();
  const seasonQ = config && config.season !== config.currentSeason ? config.season : undefined;

  return (
    <div>
      <PageHeader title="Teams" kn="ಫ್ರಾಂಚೈಸ್ ತಂಡಗಳು" description="Squads, owners and player line-ups for every franchise." />
      {teams.length === 0 ? (
        <EmptyState icon={<Shield className="size-5" />} title="Teams not announced yet">
          Teams will appear here after the owners' draft.
        </EmptyState>
      ) : (
        <TeamGrid teams={teams} owners={owners} players={players} seasonQ={seasonQ} />
      )}
    </div>
  );
}
