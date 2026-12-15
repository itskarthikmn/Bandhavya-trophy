import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Match, Owner, PublicConfig, PublicPlayer, Team } from "../../shared/types";
import { api } from "./api";

interface SiteData {
  config: PublicConfig | null;
  players: PublicPlayer[];
  owners: Owner[];
  teams: Team[];
  matches: Match[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const Ctx = createContext<SiteData | null>(null);

const POLL_MS = 30_000; // live scores refresh while the page is open

export function DataProvider({ season, children }: { season?: number; children: ReactNode }) {
  const [state, setState] = useState<Omit<SiteData, "refresh">>({
    config: null, players: [], owners: [], teams: [], matches: [], loading: true, error: null,
  });
  const seasonRef = useRef(season);
  seasonRef.current = season;

  const load = useCallback(async (quiet = false) => {
    const s = seasonRef.current;
    if (!quiet) setState((st) => ({ ...st, loading: true, error: null }));
    try {
      const [config, players, owners, teams, matches] = await Promise.all([
        api.config(s), api.players(s), api.owners(s), api.teams(s), api.matches(s),
      ]);
      if (seasonRef.current !== s) return; // season changed while loading
      setState({ config, players, owners, teams, matches, loading: false, error: null });
    } catch (e: any) {
      setState((st) => ({ ...st, loading: false, error: quiet ? st.error : e.message }));
    }
  }, []);

  useEffect(() => { load(); }, [season, load]);

  useEffect(() => {
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load(true);
    }, POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  return <Ctx.Provider value={{ ...state, refresh: () => load(true) }}>{children}</Ctx.Provider>;
}

export function useSiteData(): SiteData {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSiteData must be inside DataProvider");
  return v;
}
