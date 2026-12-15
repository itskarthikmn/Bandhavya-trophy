import type {
  AdminStatus, Match, Owner, Player, PublicConfig, PublicPlayer, RegistrationResult,
  RegistrationStatus, Team, TournamentSettings,
} from "../../shared/types";

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

const TOKEN_KEY = "bt_admin_token";

export const adminSession = {
  get(): string | null {
    const raw = sessionStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    const exp = Number(raw.split(".")[0]);
    if (!exp || exp < Date.now()) { sessionStorage.removeItem(TOKEN_KEY); return null; }
    return raw;
  },
  set(token: string) { sessionStorage.setItem(TOKEN_KEY, token); },
  clear() { sessionStorage.removeItem(TOKEN_KEY); },
};

async function request<T>(path: string, init: { method?: string; body?: unknown; admin?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (init.admin) {
    const token = adminSession.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let res: Response;
  try {
    res = await fetch(path, {
      method: init.method || "GET",
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your internet connection and try again.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && init.admin) adminSession.clear();
    throw new ApiError(res.status, data?.error || `Request failed (${res.status}).`);
  }
  return data as T;
}

const q = (season?: number) => (season ? `?season=${season}` : "");

export const api = {
  config: (season?: number) => request<PublicConfig>(`/api/config${q(season)}`),
  players: (season?: number) => request<PublicPlayer[]>(`/api/players${q(season)}`),
  owners: (season?: number) => request<Owner[]>(`/api/owners${q(season)}`),
  teams: (season?: number) => request<Team[]>(`/api/teams${q(season)}`),
  matches: (season?: number) => request<Match[]>(`/api/matches${q(season)}`),
  register: (body: unknown) => request<RegistrationResult>("/api/register", { method: "POST", body }),
  registrationStatus: (ref: string) => request<RegistrationStatus>(`/api/registration/${encodeURIComponent(ref)}`),
  verifyPayment: (body: { orderId: string; paymentId: string; signature: string }) =>
    request<RegistrationStatus>("/api/payments/verify", { method: "POST", body }),
};

export const adminApi = {
  login: (password: string) => request<{ token: string; expiresAt: number }>("/api/admin/login", { method: "POST", body: { password } }),
  status: () => request<AdminStatus>("/api/admin/status", { admin: true }),
  players: (season: number) => request<Player[]>(`/api/admin/players${q(season)}`, { admin: true }),
  addPlayer: (body: unknown) => request<Player>("/api/admin/players", { method: "POST", body, admin: true }),
  updatePlayer: (id: number, body: unknown) => request<Player>(`/api/admin/players/${id}`, { method: "PUT", body, admin: true }),
  approve: (id: number) => request<Player>(`/api/admin/players/${id}/approve`, { method: "POST", admin: true }),
  reject: (id: number) => request<Player>(`/api/admin/players/${id}/reject`, { method: "POST", admin: true }),
  deletePlayer: (id: number) => request(`/api/admin/players/${id}`, { method: "DELETE", admin: true }),
  resendEmail: (id: number) => request<{ ok: true }>(`/api/admin/players/${id}/email`, { method: "POST", admin: true }),
  owners: (season: number) => request<Owner[]>(`/api/admin/owners${q(season)}`, { admin: true }),
  addOwner: (season: number, body: unknown) => request<Owner>(`/api/admin/owners${q(season)}`, { method: "POST", body, admin: true }),
  updateOwner: (season: number, id: number, body: unknown) => request<Owner>(`/api/admin/owners/${id}${q(season)}`, { method: "PUT", body, admin: true }),
  deleteOwner: (id: number) => request(`/api/admin/owners/${id}`, { method: "DELETE", admin: true }),
  saveTeam: (season: number, body: unknown) => request<Team>(`/api/admin/teams${q(season)}`, { method: "PUT", body, admin: true }),
  deleteTeam: (season: number, name: string) => request(`/api/admin/teams/${encodeURIComponent(name)}${q(season)}`, { method: "DELETE", admin: true }),
  saveMatch: (season: number, body: unknown) => request<Match>(`/api/admin/matches${q(season)}`, { method: "PUT", body, admin: true }),
  deleteMatch: (season: number, n: number) => request(`/api/admin/matches/${n}${q(season)}`, { method: "DELETE", admin: true }),
  saveSettings: (season: number, body: unknown) => request<TournamentSettings>(`/api/admin/settings${q(season)}`, { method: "PUT", body, admin: true }),
  newSeason: (body: { year: number; copyTeams: boolean; copyOwners: boolean }) => request(`/api/admin/seasons`, { method: "POST", body, admin: true }),
  makeCurrent: (year: number) => request(`/api/admin/seasons/${year}/current`, { method: "POST", admin: true }),
};
