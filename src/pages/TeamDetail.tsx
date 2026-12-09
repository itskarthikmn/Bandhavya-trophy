import { useRef, useState } from "react";
import { ArrowLeft, Download } from "lucide-react";
import { Avatar, TeamLogo } from "../components/Media";
import { Alert, Badge, Card, EmptyState, SectionTitle } from "../components/ui";
import { PlayerCard } from "../components/PlayerCard";
import { MatchCard } from "../components/MatchCard";
import { useSiteData } from "../lib/data";
import { href } from "../lib/router";
import { findTeam, ownerForTeam, playerForSlot, sameTeam, teamColors } from "../lib/teams";

export function TeamDetailPage({ name }: { name: string }) {
  const { teams, owners, players, matches, config } = useSiteData();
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

  const filled = slots.filter((x) => x.player).length;
  const games = matches.filter((m) => sameTeam(team.name, m.team1) || sameTeam(team.name, m.team2));
  const done = games.filter((m) => m.status === "Completed");
  const won = done.filter((m) => sameTeam(team.name, m.winner)).length;
  const lost = done.filter((m) => m.winner && !sameTeam(team.name, m.winner)).length;
  const finish = (["champion", "runner_up", "third"] as const).find((k) => sameTeam(team.name, config.settings.winners[k]));
  const finishLabel = finish === "champion" ? "Champions" : finish === "runner_up" ? "Runners-up" : finish === "third" ? "Third place" : null;
  const { fg } = teamColors(team, team.name);

  return (
    <div className="space-y-8">
      <section className="bleed relative -mt-8 overflow-hidden text-white" style={{ background: `linear-gradient(120deg, ${bg} 0%, ${bg} 35%, #071226 100%)` }}>
        <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.05)_0_2px,transparent_2px_14px)]" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-10 sm:px-6">
          <a href={href("teams", seasonQ)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white">
            <ArrowLeft className="size-4" aria-hidden /> All teams
          </a>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <span className="rounded-2xl bg-white p-2.5 shadow-2xl ring-4 ring-white/20"><TeamLogo name={team.name} team={team} owner={owner} size={104} /></span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: fg }}>{config.settings.name_en} {config.season}</p>
                <h1 className="font-display mt-1 text-3xl font-black uppercase leading-tight tracking-wide sm:text-5xl">{team.name}</h1>
                <p className="mt-2 text-sm text-white/80">{owner ? <>Owner <span className="font-semibold text-white">{owner.name}</span> · </> : null}{filled} of {slots.length} players</p>
                {(done.length > 0 || finishLabel) && (
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wider">
                    {finishLabel && <span className="bg-gold-gradient rounded-md px-2.5 py-1 text-navy-950">{finishLabel}</span>}
                    {done.length > 0 && <span className="rounded-md bg-white/15 px-2.5 py-1">Played {done.length}</span>}
                    {done.length > 0 && <span className="rounded-md bg-emerald-500/25 px-2.5 py-1 text-emerald-100">Won {won}</span>}
                    {done.length > 0 && <span className="rounded-md bg-red-500/25 px-2.5 py-1 text-red-100">Lost {lost}</span>}
                  </div>
                )}
              </div>
            </div>
            <button onClick={downloadPoster} disabled={busy}
              className="bg-gold-gradient inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-lg px-5 text-sm font-bold uppercase tracking-wide text-navy-950 shadow-lg hover:brightness-105 disabled:opacity-70 sm:self-auto">
              <Download className="size-4" /> {busy ? "Preparing…" : "Squad poster"}
            </button>
          </div>
        </div>
      </section>
      {error && <Alert tone="warn">{error}</Alert>}

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div>
          <SectionTitle kn="ಮಾಲೀಕರು">Owner</SectionTitle>
          {owner ? (
            <Card className="overflow-hidden text-center">
              <div className="h-16" style={{ background: `linear-gradient(135deg, ${bg}, #071226)` }} aria-hidden />
              <div className="-mt-12 flex flex-col items-center px-5 pb-6">
                <Avatar src={owner.photo_url} name={owner.name} size={104} className="border-4 border-white shadow-md" />
                <p className="font-display mt-3 text-lg font-extrabold text-navy-900">{owner.name}</p>
                <p className="text-xs font-bold uppercase tracking-wider text-gold-700">Franchise owner</p>
                {team.ownerNotPlaying && <Badge className="mt-2">Non-playing owner</Badge>}
                {owner.bio && <p className="mt-3 text-sm italic text-muted">“{owner.bio}”</p>}
              </div>
            </Card>
          ) : (
            <Card className="p-5"><p className="text-sm text-muted">Owner to be announced.</p></Card>
          )}
        </div>

        <div>
          <SectionTitle kn="ತಂಡದ ಆಟಗಾರರು">Squad</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
            {slots.map(({ slot, player }) => <PlayerCard key={slot} slot={slot} player={player} team={team} />)}
          </div>
        </div>
      </div>

      {games.length > 0 && (
        <section>
          <SectionTitle kn="ಪಂದ್ಯಗಳು">Matches</SectionTitle>
          <div className="grid gap-4 md:grid-cols-2">
            {games.map((m) => <MatchCard key={m.matchNumber} match={m} teams={teams} owners={owners} />)}
          </div>
        </section>
      )}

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
