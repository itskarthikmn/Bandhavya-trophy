import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { AdminStatus, Match, Owner, Player, PublicConfig, Team } from "../../../shared/types";
import { adminApi, api } from "../../lib/api";

export interface AdminData {
  season: number;
  setSeason: (y: number) => void;
  config: PublicConfig | null;
  status: AdminStatus | null;
  players: Player[];
  owners: Owner[];
  teams: Team[];
  matches: Match[];
  loading: boolean;
  error: string;
  reload: () => Promise<void>;
  toast: (msg: string, tone?: "success" | "error") => void;
  /** Run an admin action: shows errors as a toast, reloads data on success. */
  run: (fn: () => Promise<unknown>, success?: string) => Promise<boolean>;
}

const Ctx = createContext<AdminData | null>(null);

export function AdminDataProvider({ children, onSignedOut }: { children: ReactNode; onSignedOut: () => void }) {
  const [season, setSeason] = useState(0);
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toastMsg, setToastMsg] = useState<{ msg: string; tone: "success" | "error" } | null>(null);

  const toast = useCallback((msg: string, tone: "success" | "error" = "success") => {
    setToastMsg({ msg, tone });
    window.setTimeout(() => setToastMsg((t) => (t?.msg === msg ? null : t)), 4000);
  }, []);

  const reload = useCallback(async () => {
    setError("");
    try {
      const cfg = await api.config(season || undefined);
      const y = cfg.season;
      const [st, pl, ow, te, ma] = await Promise.all([
        adminApi.status(), adminApi.players(y), adminApi.owners(y), api.teams(y), api.matches(y),
      ]);
      setConfig(cfg); setStatus(st); setPlayers(pl); setOwners(ow); setTeams(te); setMatches(ma);
      if (!season) setSeason(y);
    } catch (e: any) {
      if (e.status === 401) onSignedOut();
      else setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [season, onSignedOut]);

  useEffect(() => { reload(); }, [reload]);

  const run = useCallback(async (fn: () => Promise<unknown>, success?: string) => {
    try {
      await fn();
      if (success) toast(success);
      await reload();
      return true;
    } catch (e: any) {
      if (e.status === 401) onSignedOut();
      toast(e.message || "Something went wrong.", "error");
      return false;
    }
  }, [reload, toast, onSignedOut]);

  return (
    <Ctx.Provider value={{ season, setSeason, config, status, players, owners, teams, matches, loading, error, reload, toast, run }}>
      {children}
      {toastMsg && (
        <div role="status" className={`fixed bottom-4 left-1/2 z-[60] -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium text-white shadow-lg ${toastMsg.tone === "error" ? "bg-danger" : "bg-navy-900"}`}>
          {toastMsg.msg}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useAdmin(): AdminData {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAdmin outside provider");
  return v;
}
