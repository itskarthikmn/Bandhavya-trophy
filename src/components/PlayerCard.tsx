import { useState } from "react";
import { UserRound } from "lucide-react";
import type { PublicPlayer, Team } from "../../shared/types";
import { initials } from "../lib/format";
import { teamColors } from "../lib/teams";
import { cx } from "./ui";

/** Trading-card style player tile: photo, player number, role and team colours. */
export function PlayerCard({ player, team, teamName, slot }: { player?: PublicPlayer; team?: Team; teamName?: string; slot?: number }) {
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { bg, fg } = teamColors(team, teamName || team?.name || "Bandhavya");

  if (!player) {
    return (
      <div className="flex aspect-[4/5] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line bg-white text-subtle">
        <UserRound className="size-10" aria-hidden />
        <p className="mt-2 text-sm font-semibold">Slot {slot} · open</p>
      </div>
    );
  }

  const photo = player.photo_url && !broken ? player.photo_url : null;
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
      <div className="relative aspect-[4/5] overflow-hidden" style={{ background: bg }}>
        {/* Initials show straight away; the photo fades in over them once it has loaded. */}
        <span className={cx("font-display absolute inset-0 flex items-center justify-center pb-10 text-5xl font-black transition-opacity", photo && loaded ? "opacity-0" : "opacity-90")} style={{ color: fg }} aria-hidden>
          {initials(player.name, 2)}
        </span>
        {photo && !loaded && <span className="absolute inset-0 animate-pulse bg-white/5" aria-hidden />}
        {photo && (
          <img src={photo} alt={player.name} loading="lazy" decoding="async" referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)} onError={() => setBroken(true)}
            className={cx("relative size-full object-cover object-top transition duration-500 group-hover:scale-105", loaded ? "opacity-100" : "opacity-0")} />
        )}
        <span className="font-display absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-0.5 text-sm font-black text-ink shadow-sm">
          #{player.player_code}
        </span>
        {player.role && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
            {player.role === "Wicket Keeper" ? "WK" : player.role}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/75 to-transparent px-3 pb-2.5 pt-10">
          <p className="font-display line-clamp-2 text-base font-extrabold leading-tight text-white">{player.name}</p>
          <p className="truncate text-xs text-white/75">{player.village}</p>
        </div>
      </div>
      {teamName && (
        <div className={cx("truncate px-3 py-2 text-center text-[11px] font-bold uppercase tracking-wider")} style={{ background: bg, color: fg }}>
          {teamName}
        </div>
      )}
    </article>
  );
}
