import { ChevronRight, Shield } from "lucide-react";
import { TeamLogo } from "../components/Media";
import { Card, EmptyState, PageHeader } from "../components/ui";
import { useSiteData } from "../lib/data";
import { href } from "../lib/router";
import { ownerForTeam, playerForSlot, teamColors } from "../lib/teams";
import type { Team } from "../../shared/types";

const colors = (t: Team) => teamColors(t, t.name);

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
                <Card className="h-full overflow-hidden transition-transform group-hover:-translate-y-0.5">
                  <div className="relative flex items-center gap-4 px-4 py-4" style={{ background: `linear-gradient(135deg, ${colors(team).bg}, ${colors(team).bg} 60%, rgba(0,0,0,0.75) 170%)`, color: colors(team).fg }}>
                    <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_2px,transparent_2px_12px)]" aria-hidden />
                    <span className="relative rounded-xl bg-white/95 p-1.5 shadow-md"><TeamLogo name={team.name} team={team} owner={owner} size={56} /></span>
                    <p className="font-display relative min-w-0 flex-1 text-lg font-extrabold uppercase leading-tight tracking-wide">{team.name}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{owner ? owner.name : "Owner to be announced"}</p>
                      <p className="text-xs text-subtle">{owner ? "Franchise owner · " : ""}{filled} of {team.roster.length} players</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold uppercase tracking-wide text-navy-800 group-hover:text-gold-700">Squad <ChevronRight className="size-4" aria-hidden /></span>
                  </div>
                </Card>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
