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
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, village or player number"
            className="w-full rounded-lg border border-line bg-white py-2.5 pl-9 pr-3 text-sm focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-100"
          />
        </label>
        <div className="no-scrollbar flex gap-1 overflow-x-auto">
          {["All", ...PLAYER_ROLES].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              aria-pressed={role === r}
              className={cx("whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium", role === r ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-muted hover:text-ink")}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState icon={<Users className="size-5" />} title={players.length ? "No players match your search" : "No confirmed players yet"} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((p) => <PlayerCard key={p.id} player={p} team={teamOf.get(p.id)} teamName={teamOf.get(p.id)?.name} />)}
        </div>
      )}
    </div>
  );
}
