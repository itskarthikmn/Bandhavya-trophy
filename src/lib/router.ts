import { useEffect, useState } from "react";

// Hash routes (#/matches, #/teams/Royal%20Mirage, #/status/BT2027-AB12) work on
// any static host with no rewrite rules. "?season=2026" selects a past season.

export interface Route {
  path: string[]; // e.g. ["teams", "Royal Mirage"]
  season?: number;
}

function parse(): Route {
  const raw = window.location.hash.replace(/^#\/?/, "");
  const [pathPart, query = ""] = raw.split("?");
  const path = pathPart.split("/").filter(Boolean).map(decodeURIComponent);
  const season = Number(new URLSearchParams(query).get("season")) || undefined;
  return { path, season };
}

export function href(path: string, season?: number): string {
  const clean = path.replace(/^\//, "");
  return `#/${clean}${season ? `?season=${season}` : ""}`;
}

export function navigate(path: string, season?: number) {
  window.location.hash = href(path, season);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const onChange = () => {
      setRoute(parse());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
