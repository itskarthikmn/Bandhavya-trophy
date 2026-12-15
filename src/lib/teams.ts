import type { Owner, PublicPlayer, Team } from "../../shared/types";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/**
 * Other spellings used for the same team (2026 fixtures were typed in English while
 * some teams are saved in Kannada). Each group lists names that mean one team.
 */
const ALIASES: string[][] = [
  ["Konda Boys", "ಕೊಂಡ boys"],
  ["Vishnudada", "ವಿಷ್ಣುದಾದ"],
  ["Sri Bheemeshwara Cricketers", "ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್"],
  ["Sri Vinayaka Geleyara Balaga", "ಶ್ರೀ ವಿನಾಯಕ ಗೆಳೆಯರ ಬಳಗ"],
  ["NDC", "Namma Dosti Cricketers"],
];

/** Every normalised spelling that means the same team as `name`. */
export function nameKeys(name: string): string[] {
  const n = norm(name);
  const group = ALIASES.find((g) => g.some((a) => norm(a) === n));
  return group ? group.map(norm) : [n];
}

/** True when two team names refer to the same team. */
export function sameTeam(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  const keys = nameKeys(a);
  return keys.includes(norm(b));
}

/** Find the team record for a name used in a fixture (handles case, spacing and aliases). */
export function findTeam(teams: Team[], name: string): Team | undefined {
  return teams.find((t) => sameTeam(name, t.name));
}

/** Owner for a team: exact name first, then a looser match (2026 data used mixed spellings). */
export function ownerForTeam(owners: Owner[], teamName: string): Owner | undefined {
  const n = norm(teamName);
  return (
    owners.find((o) => sameTeam(teamName, o.team_name)) ||
    owners.find((o) => {
      const on = norm(o.team_name);
      return on.length > 3 && (on.includes(n) || n.includes(on));
    })
  );
}

export function teamLogo(team: Team | undefined, owner: Owner | undefined): string | null {
  return team?.logoUrl || owner?.logo_url || null;
}

/** Resolve a roster slot (player code, -id, or 0) to a player. */
export function playerForSlot(entry: number, players: PublicPlayer[]): PublicPlayer | undefined {
  if (!entry) return undefined;
  if (entry < 0) return players.find((p) => p.id === -entry);
  return players.find((p) => p.payment_status === "paid" && parseInt(p.player_code || "", 10) === entry);
}

/** Roster value to store for a player: their code if they have one, else -id. */
export function slotValueFor(p: PublicPlayer): number {
  const c = parseInt(p.player_code || "", 10);
  return c > 0 ? c : -p.id;
}

const PALETTE = [
  ["#0b1f3a", "#c9972b"],
  ["#7a1c1c", "#f2c14e"],
  ["#14532d", "#d9f99d"],
  ["#1e3a8a", "#93c5fd"],
  ["#581c87", "#f0abfc"],
  ["#7c2d12", "#fdba74"],
  ["#134e4a", "#5eead4"],
  ["#3f3f46", "#fde68a"],
];

export function teamColors(team: Team | undefined, name: string): { bg: string; fg: string } {
  if (team?.customColorPrimary) return { bg: team.customColorPrimary, fg: team.customColorSecondary || "#ffffff" };
  const hash = [...name].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const [bg, fg] = PALETTE[hash % PALETTE.length];
  return { bg, fg };
}
