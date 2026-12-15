import { ChevronRight } from "lucide-react";
import type { Owner, PublicPlayer, Team } from "../../shared/types";
import { href } from "../lib/router";
import { ownerForTeam, playerForSlot, teamColors } from "../lib/teams";
import { TeamLogo } from "./Media";

/** Team cards: a flat block in the team's colour with its logo, then owner and squad size. */
export function TeamGrid({ teams, owners, players, seasonQ }: { teams: Team[]; owners: Owner[]; players: PublicPlayer[]; seasonQ?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {teams.map((t) => {
        const owner = ownerForTeam(owners, t.name);
        const { bg, fg } = teamColors(t, t.name);
        const filled = t.roster.filter((e) => playerForSlot(e, players)).length;
        return (
          <a key={t.name} href={href(`teams/${encodeURIComponent(t.name)}`, seasonQ)}
            className="shadow-print-sm group flex flex-col overflow-hidden rounded-2xl border-2 border-ink bg-[#fffdf8] transition-transform hover:-translate-y-1">
            <div className="flex flex-1 flex-col items-center px-3 pt-6 pb-5 text-center" style={{ background: bg, color: fg }}>
              <span className="rounded-full border-2 border-white/80 bg-white p-1.5"><TeamLogo name={t.name} team={t} owner={owner} size={60} /></span>
              <span className="font-poster mt-3 line-clamp-2 text-lg leading-tight uppercase sm:text-xl">{t.name}</span>
            </div>
            <div className="flex items-center justify-between gap-2 border-t-2 border-ink px-3.5 py-3 text-left">
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-ink">{owner ? owner.name : "Owner TBA"}</span>
                <span className="block text-xs text-subtle">{filled ? `${filled} of ${t.roster.length} players` : "Squad after auction"}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-subtle transition group-hover:translate-x-0.5 group-hover:text-brand-600" aria-hidden />
            </div>
          </a>
        );
      })}
    </div>
  );
}
