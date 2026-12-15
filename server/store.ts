import crypto from "crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Match, Owner, Player, Team, TournamentSettings } from "../shared/types.js";
import { withAadhaarCheckDigit } from "../shared/aadhaar.js";
import { MATCHES_2026, SETTINGS_2026, TEAMS_2026 } from "../shared/season2026.js";

export interface SeasonRow {
  year: number;
  settings: TournamentSettings;
  is_current: boolean;
}

export type NewPlayer = Omit<Player, "id" | "created_at">;
export type NewOwner = Omit<Owner, "id" | "created_at">;

/** Thrown when a unique constraint is hit (e.g. two approvals racing for one player code). */
export class ConflictError extends Error {}

export interface Store {
  kind: "supabase" | "demo";
  ping(): Promise<{ ok: boolean; message: string }>;
  schemaCheck(): Promise<{ ok: boolean; message: string }>;

  listSeasons(): Promise<SeasonRow[]>;
  saveSeason(year: number, settings: TournamentSettings): Promise<void>;
  setCurrentSeason(year: number): Promise<void>;

  listPlayers(season: number): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | null>;
  findPlayerByReference(reference: string): Promise<Player | null>;
  /** Registrations in a season that still hold a phone/Aadhaar (not rejected or failed). */
  findActiveByIdentity(season: number, phone: string, aadhaar: string): Promise<Player[]>;
  /** False until supabase/migrations/003_player_email.sql has been run. */
  hasEmailColumn(): Promise<boolean>;
  insertPlayer(p: NewPlayer): Promise<Player>;
  updatePlayer(id: number, patch: Partial<Player>): Promise<Player | null>;
  /** Mark paid only if not already paid. Returns null if it was already paid. */
  markPaidIfNotPaid(id: number, patch: Partial<Player>): Promise<Player | null>;
  deletePlayer(id: number): Promise<void>;

  listOwners(season: number): Promise<Owner[]>;
  insertOwner(o: NewOwner): Promise<Owner>;
  updateOwner(id: number, patch: Partial<Owner>): Promise<Owner | null>;
  deleteOwner(id: number): Promise<void>;

  listTeams(season: number): Promise<Team[]>;
  saveTeam(team: Team): Promise<void>;
  deleteTeam(season: number, name: string): Promise<void>;

  listMatches(season: number): Promise<Match[]>;
  saveMatch(match: Match): Promise<void>;
  deleteMatch(season: number, matchNumber: number): Promise<void>;

  uploadImage(dataUrl: string, prefix: string): Promise<string>;
}

// ---------------------------------------------------------------------------
// Supabase (production). Uses the service key on the server only.
// ---------------------------------------------------------------------------

const PLAYER_COLUMNS =
  "id, season, player_code, name, age, village, phone, aadhaar, jersey_size, photo_url, payment_status, " +
  "razorpay_order_id, razorpay_payment_id, payment_method, amount_paid, paid_at, role, created_at";

const BUCKET = "player-photos";

function fail(error: any): never {
  if (error?.code === "23505") throw new ConflictError(error.message);
  throw new Error(error?.message || "Database error");
}

function normaliseOwner(row: any): Owner {
  // 2026 rows stored "portrait||logo" in photo_url before logo_url existed.
  let photo = row.photo_url || "";
  let logo = row.logo_url || null;
  if (photo.includes("||")) {
    const [p, l] = photo.split("||");
    photo = p;
    logo = logo || l || null;
  }
  return { ...row, photo_url: photo, logo_url: logo };
}

function teamFromRow(row: any): Team {
  return {
    season: row.season,
    name: row.name,
    roster: Array.isArray(row.roster) ? row.roster.map(Number) : [],
    ownerNotPlaying: Boolean(row.owner_not_playing),
    logoUrl: row.logo_url,
    customInitials: row.custom_initials,
    customColorPrimary: row.custom_color_primary,
    customColorSecondary: row.custom_color_secondary,
  };
}

function teamToRow(t: Team) {
  return {
    season: t.season,
    name: t.name,
    roster: t.roster,
    owner_not_playing: Boolean(t.ownerNotPlaying),
    logo_url: t.logoUrl || null,
    custom_initials: t.customInitials || null,
    custom_color_primary: t.customColorPrimary || null,
    custom_color_secondary: t.customColorSecondary || null,
    updated_at: new Date().toISOString(),
  };
}

function matchFromRow(r: any): Match {
  return {
    season: r.season,
    matchNumber: r.match_number,
    day: r.day,
    date: r.date,
    stage: r.stage,
    stageNameEn: r.stage_name_en,
    stageNameKn: r.stage_name_kn,
    timeSlot: r.time_slot,
    team1: r.team1,
    team2: r.team2,
    team1Score: r.team1_score,
    team1Overs: r.team1_overs,
    team2Score: r.team2_score,
    team2Overs: r.team2_overs,
    resultSummary: r.result_summary,
    status: r.status || "Upcoming",
    highlight: Boolean(r.highlight),
    matchType: r.match_type,
    winner: r.winner,
    notes: r.notes,
  };
}

function matchToRow(m: Match) {
  return {
    season: m.season,
    match_number: m.matchNumber,
    day: m.day,
    date: m.date,
    stage: m.stage,
    stage_name_en: m.stageNameEn,
    stage_name_kn: m.stageNameKn || "",
    time_slot: m.timeSlot,
    team1: m.team1,
    team2: m.team2,
    team1_score: m.team1Score || null,
    team1_overs: m.team1Overs || null,
    team2_score: m.team2Score || null,
    team2_overs: m.team2Overs || null,
    result_summary: m.resultSummary || null,
    status: m.status || "Upcoming",
    highlight: Boolean(m.highlight),
    match_type: m.matchType || null,
    winner: m.winner || null,
    notes: m.notes || null,
    updated_at: new Date().toISOString(),
  };
}

export class SupabaseStore implements Store {
  kind = "supabase" as const;
  private db: SupabaseClient;
  private bucketReady = false;
  private emailColumn: boolean | null = null;

  /** Detected once: older databases don't have players.email until migration 003 runs. */
  async hasEmailColumn() {
    if (this.emailColumn === null) {
      const { error } = await this.db.from("players").select("email").limit(1);
      if (error && error.code !== "42703" && !/email/.test(error.message)) fail(error); // a real outage, not a missing column
      this.emailColumn = !error;
    }
    return this.emailColumn;
  }

  private async cols() {
    return (await this.hasEmailColumn()) ? `${PLAYER_COLUMNS}, email` : PLAYER_COLUMNS;
  }

  private async withoutMissing<T extends Record<string, any>>(row: T): Promise<T> {
    if (await this.hasEmailColumn()) return row;
    const { email: _e, ...rest } = row as any;
    return rest as T;
  }

  constructor(url: string, serviceKey: string) {
    this.db = createClient(url, serviceKey, { auth: { persistSession: false } });
  }

  async ping() {
    const { error } = await this.db.from("players").select("id").limit(1);
    return error ? { ok: false, message: error.message } : { ok: true, message: "Connected" };
  }

  async schemaCheck() {
    const seasons = await this.db.from("seasons").select("year").limit(1);
    if (seasons.error) return { ok: false, message: "Run supabase/migrations/002_seasons.sql (seasons table missing)." };
    const players = await this.db.from("players").select("season, payment_method").limit(1);
    if (players.error) return { ok: false, message: "Run supabase/migrations/002_seasons.sql (players.season missing)." };
    this.emailColumn = null;
    if (!(await this.hasEmailColumn())) return { ok: false, message: "Run supabase/migrations/003_player_email.sql so player emails are saved." };
    return { ok: true, message: "Schema up to date" };
  }

  async listSeasons() {
    const { data, error } = await this.db.from("seasons").select("year, settings, is_current").order("year", { ascending: false });
    if (error) fail(error);
    return (data || []) as SeasonRow[];
  }

  async saveSeason(year: number, settings: TournamentSettings) {
    const { error } = await this.db.from("seasons").upsert({ year, settings }, { onConflict: "year" });
    if (error) fail(error);
  }

  async setCurrentSeason(year: number) {
    const off = await this.db.from("seasons").update({ is_current: false }).neq("year", year);
    if (off.error) fail(off.error);
    const on = await this.db.from("seasons").update({ is_current: true }).eq("year", year);
    if (on.error) fail(on.error);
  }

  async listPlayers(season: number) {
    const { data, error } = await this.db.from("players").select(await this.cols()).eq("season", season).order("created_at", { ascending: true });
    if (error) fail(error);
    return (data || []) as unknown as Player[];
  }

  async getPlayer(id: number) {
    const { data, error } = await this.db.from("players").select(await this.cols()).eq("id", id).maybeSingle();
    if (error) fail(error);
    return (data as unknown as Player) || null;
  }

  async findPlayerByReference(reference: string) {
    const { data, error } = await this.db.from("players").select(await this.cols()).eq("razorpay_order_id", reference).maybeSingle();
    if (error) fail(error);
    return (data as unknown as Player) || null;
  }

  async findActiveByIdentity(season: number, phone: string, aadhaar: string) {
    // phone and aadhaar are validated as digits-only before reaching here.
    const { data, error } = await this.db
      .from("players")
      .select(await this.cols())
      .eq("season", season)
      .not("payment_status", "in", "(rejected,failed)")
      .or(`phone.eq.${phone},aadhaar.eq.${aadhaar}`);
    if (error) fail(error);
    return (data || []) as unknown as Player[];
  }


  async insertPlayer(p: NewPlayer) {
    const { data, error } = await this.db.from("players").insert(await this.withoutMissing(p)).select(await this.cols()).single();
    if (error) fail(error);
    return data as unknown as Player;
  }

  async updatePlayer(id: number, patch: Partial<Player>) {
    const { id: _i, created_at: _c, ...rest } = patch as any;
    const { data, error } = await this.db.from("players").update(await this.withoutMissing(rest)).eq("id", id).select(await this.cols());
    if (error) fail(error);
    return ((data || [])[0] as unknown as Player) || null;
  }

  async markPaidIfNotPaid(id: number, patch: Partial<Player>) {
    const { data, error } = await this.db
      .from("players")
      .update(patch)
      .eq("id", id)
      .neq("payment_status", "paid")
      .select(await this.cols());
    if (error) fail(error);
    return ((data || [])[0] as unknown as Player) || null;
  }

  async deletePlayer(id: number) {
    const { error } = await this.db.from("players").delete().eq("id", id);
    if (error) fail(error);
  }

  async listOwners(season: number) {
    const { data, error } = await this.db.from("owners").select("*").eq("season", season).order("created_at", { ascending: true });
    if (error) fail(error);
    return (data || []).map(normaliseOwner);
  }

  async insertOwner(o: NewOwner) {
    const { data, error } = await this.db.from("owners").insert(o).select("*").single();
    if (error) fail(error);
    return normaliseOwner(data);
  }

  async updateOwner(id: number, patch: Partial<Owner>) {
    const { id: _i, created_at: _c, ...rest } = patch as any;
    const { data, error } = await this.db.from("owners").update(rest).eq("id", id).select("*");
    if (error) fail(error);
    const row = (data || [])[0];
    return row ? normaliseOwner(row) : null;
  }

  async deleteOwner(id: number) {
    const { error } = await this.db.from("owners").delete().eq("id", id);
    if (error) fail(error);
  }

  async listTeams(season: number) {
    const { data, error } = await this.db.from("teams_rosters").select("*").eq("season", season).order("name");
    if (error) fail(error);
    return (data || []).map(teamFromRow);
  }

  async saveTeam(team: Team) {
    const { error } = await this.db.from("teams_rosters").upsert(teamToRow(team), { onConflict: "season,name" });
    if (error) fail(error);
  }

  async deleteTeam(season: number, name: string) {
    const { error } = await this.db.from("teams_rosters").delete().eq("season", season).eq("name", name);
    if (error) fail(error);
  }

  async listMatches(season: number) {
    const { data, error } = await this.db.from("match_schedules").select("*").eq("season", season).order("match_number");
    if (error) fail(error);
    return (data || []).map(matchFromRow);
  }

  async saveMatch(match: Match) {
    const { error } = await this.db.from("match_schedules").upsert(matchToRow(match), { onConflict: "season,match_number" });
    if (error) fail(error);
  }

  async deleteMatch(season: number, matchNumber: number) {
    const { error } = await this.db.from("match_schedules").delete().eq("season", season).eq("match_number", matchNumber);
    if (error) fail(error);
  }

  async uploadImage(dataUrl: string, prefix: string) {
    if (/^https:\/\//.test(dataUrl)) return dataUrl;
    const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!m) throw new Error("Unsupported image format.");
    const [, contentType, b64] = m;
    if (!this.bucketReady) {
      const { data } = await this.db.storage.getBucket(BUCKET);
      if (!data) await this.db.storage.createBucket(BUCKET, { public: true, fileSizeLimit: 2 * 1024 * 1024 });
      this.bucketReady = true;
    }
    const ext = contentType.split("/")[1].replace("jpeg", "jpg");
    const file = `${prefix}_${crypto.randomUUID()}.${ext}`;
    const { error } = await this.db.storage.from(BUCKET).upload(file, Buffer.from(b64, "base64"), {
      contentType,
      cacheControl: "31536000",
    });
    if (error) throw new Error(`Photo upload failed: ${error.message}`);
    return this.db.storage.from(BUCKET).getPublicUrl(file).data.publicUrl;
  }
}

// ---------------------------------------------------------------------------
// In-memory demo store: used when Supabase is not configured, so the site can
// be run and tested locally without any keys. Data resets on restart.
// ---------------------------------------------------------------------------

export class MemoryStore implements Store {
  kind = "demo" as const;
  private seasons: SeasonRow[] = [];
  private players: Player[] = [];
  private owners: Owner[] = [];
  private teams: Team[] = [];
  private matches: Match[] = [];
  private nextId = 1;

  async hasEmailColumn() { return true; }

  constructor(seed = true) {
    if (!seed) return;
    this.seasons.push({ year: 2026, settings: structuredClone(SETTINGS_2026), is_current: true });
    this.teams = structuredClone(TEAMS_2026);
    this.matches = structuredClone(MATCHES_2026);
    // Demo players for every roster code used by the 2026 teams.
    const codes = new Set<number>();
    for (const t of this.teams) for (const c of t.roster) if (c > 0) codes.add(c);
    const roles = ["Batsman", "Bowler", "Allrounder", "Wicket Keeper"];
    for (const code of [...codes].sort((a, b) => a - b)) {
      const id = this.nextId++;
      this.players.push({
        id, season: 2026, player_code: String(code).padStart(3, "0"), name: `Demo Player ${String(code).padStart(3, "0")}`,
        age: 18 + (code % 15), village: "Managondanahalli", phone: `9${String(100000000 + code)}`, aadhaar: withAadhaarCheckDigit(String(50000000000 + code)), email: null,
        jersey_size: ["M", "L", "XL"][code % 3], role: roles[code % 4], photo_url: "", payment_status: "paid",
        razorpay_order_id: `demo_${code}`, razorpay_payment_id: null, payment_method: "upi", amount_paid: 100,
        paid_at: new Date().toISOString(), created_at: new Date(Date.UTC(2026, 6, 1) + code * 60000).toISOString(),
      });
    }
    let ownerId = 1;
    for (const t of this.teams) {
      this.owners.push({
        id: ownerId++, season: 2026, name: `Owner of ${t.name}`, team_name: t.name, photo_url: "", logo_url: null,
        contact_info: "", bio: "", created_at: new Date().toISOString(),
      });
    }
    this.nextId = Math.max(this.nextId, 1000);
  }

  async ping() { return { ok: true, message: "Demo data (in memory, resets on restart)" }; }
  async schemaCheck() { return { ok: true, message: "Demo store" }; }

  async listSeasons() { return structuredClone([...this.seasons].sort((a, b) => b.year - a.year)); }
  async saveSeason(year: number, settings: TournamentSettings) {
    const s = this.seasons.find((x) => x.year === year);
    if (s) s.settings = structuredClone(settings);
    else this.seasons.push({ year, settings: structuredClone(settings), is_current: false });
  }
  async setCurrentSeason(year: number) { for (const s of this.seasons) s.is_current = s.year === year; }

  async listPlayers(season: number) { return structuredClone(this.players.filter((p) => p.season === season)); }
  async getPlayer(id: number) { return structuredClone(this.players.find((p) => p.id === id) || null); }
  async findPlayerByReference(reference: string) {
    return structuredClone(this.players.find((p) => p.razorpay_order_id === reference) || null);
  }
  async findActiveByIdentity(season: number, phone: string, aadhaar: string) {
    return structuredClone(this.players.filter((p) =>
      p.season === season && !["rejected", "failed"].includes(p.payment_status) && (p.phone === phone || p.aadhaar === aadhaar)));
  }
  async insertPlayer(p: NewPlayer) {
    const row: Player = { ...structuredClone(p), id: this.nextId++, created_at: new Date().toISOString() };
    this.assertUniqueCode(row);
    this.players.push(row);
    return structuredClone(row);
  }
  async updatePlayer(id: number, patch: Partial<Player>) {
    const row = this.players.find((p) => p.id === id);
    if (!row) return null;
    const next = { ...row, ...patch, id: row.id, created_at: row.created_at };
    this.assertUniqueCode(next);
    Object.assign(row, next);
    return structuredClone(row);
  }
  async markPaidIfNotPaid(id: number, patch: Partial<Player>) {
    const row = this.players.find((p) => p.id === id);
    if (!row || row.payment_status === "paid") return null;
    return this.updatePlayer(id, patch);
  }
  async deletePlayer(id: number) { this.players = this.players.filter((p) => p.id !== id); }
  private assertUniqueCode(p: Player) {
    if (p.payment_status !== "paid" || !p.player_code) return;
    if (this.players.some((o) => o.id !== p.id && o.season === p.season && o.payment_status === "paid" && o.player_code === p.player_code)) {
      throw new ConflictError("duplicate player code");
    }
  }

  async listOwners(season: number) { return structuredClone(this.owners.filter((o) => o.season === season)); }
  async insertOwner(o: NewOwner) {
    const row: Owner = { ...structuredClone(o), id: this.nextId++, created_at: new Date().toISOString() };
    this.owners.push(row);
    return structuredClone(row);
  }
  async updateOwner(id: number, patch: Partial<Owner>) {
    const row = this.owners.find((o) => o.id === id);
    if (!row) return null;
    Object.assign(row, patch, { id: row.id, created_at: row.created_at });
    return structuredClone(row);
  }
  async deleteOwner(id: number) { this.owners = this.owners.filter((o) => o.id !== id); }

  async listTeams(season: number) {
    return structuredClone(this.teams.filter((t) => t.season === season).sort((a, b) => a.name.localeCompare(b.name)));
  }
  async saveTeam(team: Team) {
    const i = this.teams.findIndex((t) => t.season === team.season && t.name === team.name);
    if (i >= 0) this.teams[i] = structuredClone(team);
    else this.teams.push(structuredClone(team));
  }
  async deleteTeam(season: number, name: string) {
    this.teams = this.teams.filter((t) => !(t.season === season && t.name === name));
  }

  async listMatches(season: number) {
    return structuredClone(this.matches.filter((m) => m.season === season).sort((a, b) => a.matchNumber - b.matchNumber));
  }
  async saveMatch(match: Match) {
    const i = this.matches.findIndex((m) => m.season === match.season && m.matchNumber === match.matchNumber);
    if (i >= 0) this.matches[i] = structuredClone(match);
    else this.matches.push(structuredClone(match));
  }
  async deleteMatch(season: number, matchNumber: number) {
    this.matches = this.matches.filter((m) => !(m.season === season && m.matchNumber === matchNumber));
  }

  async uploadImage(dataUrl: string) { return dataUrl; }
}

export function createStore(env = process.env): Store {
  const url = env.SUPABASE_URL?.trim();
  const key = env.SUPABASE_SERVICE_KEY?.trim();
  if (url && key) return new SupabaseStore(url, key);
  return new MemoryStore();
}
