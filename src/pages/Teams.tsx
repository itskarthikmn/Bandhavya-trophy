import { ChevronRight, Shield } from "lucide-react";
import { TeamLogo } from "../components/Media";
import { Card, EmptyState, PageHeader } from "../components/ui";
import { useSiteData } from "../lib/data";
import { href } from "../lib/router";
import { ownerForTeam, playerForSlot } from "../lib/teams";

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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => {
            const owner = ownerForTeam(owners, team.name);
            const filled = team.roster.filter((e) => playerForSlot(e, players)).length;
            return (
              <a key={team.name} href={href(`teams/${encodeURIComponent(team.name)}`, seasonQ)} className="group">
                <Card className="flex h-full items-center gap-4 p-4 transition-colors group-hover:border-navy-700/40 group-hover:bg-navy-50/40">
                  <TeamLogo name={team.name} team={team} owner={owner} size={56} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-navy-900">{team.name}</p>
                    <p className="truncate text-sm text-muted">{owner ? `Owner: ${owner.name}` : "Owner to be announced"}</p>
                    <p className="mt-1 text-xs text-subtle">{filled} of {team.roster.length} players</p>
                  </div>
                  <ChevronRight className="size-5 text-subtle group-hover:text-navy-800" aria-hidden />
                </Card>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
