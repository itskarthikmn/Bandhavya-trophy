import { useRef, useState } from "react";
import { ArrowLeft, Download, UserRound } from "lucide-react";
import type { PublicPlayer } from "../../shared/types";
import { Avatar, TeamLogo } from "../components/Media";
import { Alert, Badge, Button, Card, EmptyState, SectionTitle } from "../components/ui";
import { useSiteData } from "../lib/data";
import { href } from "../lib/router";
import { findTeam, ownerForTeam, playerForSlot, teamColors } from "../lib/teams";

export function TeamDetailPage({ name }: { name: string }) {
  const { teams, owners, players, config } = useSiteData();
  const team = findTeam(teams, name);
  const posterRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const seasonQ = config && config.season !== config.currentSeason ? config.season : undefined;

  if (!team || !config) {
    return (
      <EmptyState title="Team not found">
        <a href={href("teams", seasonQ)} className="font-semibold text-navy-800 underline">Back to all teams</a>
      </EmptyState>
    );
  }

  const owner = ownerForTeam(owners, team.name);
  const slots = team.roster.map((entry, i) => ({ slot: i + 1, entry, player: playerForSlot(entry, players) }));
  const { bg } = teamColors(team, team.name);

  async function downloadPoster() {
    if (!posterRef.current) return;
    setBusy(true);
    setError("");
    try {
      // html2canvas-pro understands modern CSS colours (Tailwind v4 uses oklch).
      const { default: html2canvas } = await import("html2canvas-pro");
      const canvas = await html2canvas(posterRef.current, { scale: 2, useCORS: true, backgroundColor: "#ffffff" });
      const a = document.createElement("a");
      a.download = `${team!.name.replace(/\W+/g, "_")}_squad_${config!.season}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    } catch {
      setError("Couldn't create the image. Some photos may block downloads; try again later.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <a href={href("teams", seasonQ)} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-navy-900">
        <ArrowLeft className="size-4" aria-hidden /> All teams
      </a>

      <Card className="overflow-hidden">
        <div className="h-2" style={{ background: bg }} aria-hidden />
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <TeamLogo name={team.name} team={team} owner={owner} size={72} />
            <div>
              <h1 className="text-2xl font-bold text-navy-900">{team.name}</h1>
              <p className="text-sm text-muted">{config.settings.name_en} {config.season} · {slots.filter((s) => s.player).length} of {slots.length} players</p>
            </div>
          </div>
          <Button variant="secondary" onClick={downloadPoster} loading={busy}><Download className="size-4" /> Download squad image</Button>
        </div>
      </Card>
      {error && <Alert tone="warn">{error}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-5">
          <SectionTitle>Owner</SectionTitle>
          {owner ? (
            <div className="flex flex-col items-center text-center">
              <Avatar src={owner.photo_url} name={owner.name} size={96} />
              <p className="mt-3 font-semibold text-ink">{owner.name}</p>
              {team.ownerNotPlaying && <Badge className="mt-1">Non-playing owner</Badge>}
              {owner.bio && <p className="mt-2 text-sm italic text-muted">“{owner.bio}”</p>}
            </div>
          ) : (
            <p className="text-sm text-muted">Owner to be announced.</p>
          )}
        </Card>

        <div>
          <SectionTitle>Squad</SectionTitle>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {slots.map(({ slot, player }) => <PlayerSlot key={slot} slot={slot} player={player} />)}
          </div>
        </div>
      </div>

      {/* Off-screen poster used for the downloadable image. */}
      <div className="pointer-events-none fixed -left-[10000px] top-0" aria-hidden>
        <div ref={posterRef} style={{ width: 1080, fontFamily: "Inter, 'Noto Sans Kannada', sans-serif" }} className="bg-white">
          <div className="bg-navy-900 px-12 py-10 text-white">
            <p className="text-lg font-semibold uppercase tracking-[0.2em] text-gold-400">{config.settings.name_en} {config.season}</p>
            <div className="mt-4 flex items-center gap-6">
              <TeamLogo name={team.name} team={team} owner={owner} size={110} />
              <div>
                <p className="text-5xl font-bold">{team.name}</p>
                {owner && <p className="mt-2 text-2xl text-navy-100">Owner: {owner.name}</p>}
              </div>
            </div>
          </div>
          <div className="h-2 bg-gold-500" />
          <div className="grid grid-cols-2 gap-4 p-12">
            {slots.map(({ slot, player }) => (
              <div key={slot} className="flex items-center gap-4 rounded-2xl border border-line p-4">
                <span className="w-10 text-2xl font-bold text-gold-600">{slot}</span>
                <Avatar src={player?.photo_url} name={player?.name || "Open slot"} size={72} />
                <div>
                  <p className="text-2xl font-semibold text-ink">{player?.name || "Open slot"}</p>
                  <p className="text-lg text-muted">{player ? `${player.role || "Player"} · #${player.player_code}` : ""}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-line px-12 py-6 text-lg text-muted">
            {config.settings.organiser_en} · {config.settings.venue}
          </div>
        </div>
      </div>
    </div>
  );
}

function PlayerSlot({ slot, player }: { slot: number; player?: PublicPlayer }) {
  if (!player) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-white p-3 text-sm text-subtle">
        <span className="flex size-12 items-center justify-center rounded-full bg-navy-50"><UserRound className="size-5" aria-hidden /></span>
        Slot {slot} · open
      </div>
    );
  }
  return (
    <Card className="flex items-center gap-3 p-3">
      <Avatar src={player.photo_url} name={player.name} size={48} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-ink">{player.name}</p>
        <p className="text-xs text-muted">{player.role || "Player"} · {player.village}</p>
      </div>
      <span className="ml-auto text-sm font-bold tabular-nums text-gold-700">#{player.player_code}</span>
    </Card>
  );
}
