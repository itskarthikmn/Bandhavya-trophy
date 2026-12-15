import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { PLAYER_ROLES, type Team } from "../../shared/types";
import { PlayerCard } from "../components/PlayerCard";
import { EmptyState, PageHeader, cx } from "../components/ui";
import { useSiteData } from "../lib/data";
import { playerForSlot } from "../lib/teams";

export function PlayersPage() {
  const { players, teams, config } = useSiteData();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string>("All");

  const teamOf = useMemo(() => {
    const map = new Map<number, Team>();
    for (const t of teams) for (const e of t.roster) {
      const p = playerForSlot(e, players);
      if (p) map.set(p.id, t);
    }
    return map;
  }, [teams, players]);

  const q = query.trim().toLowerCase();
  const shown = players
    .filter((p) => role === "All" || p.role === role)
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.village.toLowerCase().includes(q) || (p.player_code || "").includes(q))
    .sort((a, b) => (parseInt(a.player_code || "999", 10) - parseInt(b.player_code || "999", 10)));

  return (
    <div>
      <PageHeader
        title="Players"
        kn="ನೋಂದಾಯಿತ ಆಟಗಾರರು"
        description={`${players.length} confirmed players for ${config?.season}. Only confirmed (paid) registrations are listed.`}
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search players</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, village or player number"
            className="shadow-print-sm w-full rounded-xl border-2 border-ink bg-[#fffdf8] py-2.5 pl-9 pr-3 text-sm font-medium focus:outline-none focus:ring-4 focus:ring-sun-400"
          />
        </label>
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
          {["All", ...PLAYER_ROLES].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              aria-pressed={role === r}
              className={cx("whitespace-nowrap rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold uppercase tracking-wide", role === r ? "bg-ink text-sun-400" : "bg-[#fffdf8] text-ink hover:bg-sun-200")}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={<Users className="size-5" />} title={players.length ? "No players match your search" : "No confirmed players yet"} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((p, i) => (
            <div key={p.id} className={cx("sticker overflow-hidden rounded-2xl transition-transform hover:rotate-0", i % 3 === 0 ? "-rotate-1" : i % 3 === 1 ? "rotate-1" : "")}>
              <PlayerCard player={p} team={teamOf.get(p.id)} teamName={teamOf.get(p.id)?.name} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
