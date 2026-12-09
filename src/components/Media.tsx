import { useState } from "react";
import type { Owner, Team } from "../../shared/types";
import { initials } from "../lib/format";
import { teamColors, teamLogo } from "../lib/teams";
import { cx } from "./ui";

/** Photo with an initials fallback (missing or broken images). */
export function Avatar({ src, name, size = 48, rounded = "full", className }: { src?: string | null; name: string; size?: number; rounded?: "full" | "lg"; className?: string }) {
  const [broken, setBroken] = useState(false);
  const r = rounded === "full" ? "rounded-full" : "rounded-lg";
  const style = { width: size, height: size };
  if (src && !broken) {
    return <img src={src} alt={name} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} style={style} className={cx("shrink-0 bg-navy-50 object-cover", r, className)} />;
  }
  return (
    <span style={{ ...style, fontSize: size * 0.36 }} className={cx("inline-flex shrink-0 items-center justify-center bg-navy-100 font-semibold text-navy-700", r, className)} aria-label={name}>
      {initials(name, 2)}
    </span>
  );
}

/** Team crest: uploaded logo, else a coloured shield with initials. */
export function TeamLogo({ name, team, owner, size = 44 }: { name: string; team?: Team; owner?: Owner; size?: number }) {
  const [broken, setBroken] = useState(false);
  const logo = teamLogo(team, owner);
  if (logo && !broken) {
    return <img src={logo} alt={`${name} logo`} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} style={{ width: size, height: size }} className="shrink-0 rounded-lg border border-line bg-white object-cover" />;
  }
  const { bg, fg } = teamColors(team, name);
  const text = team?.customInitials || initials(name);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className="shrink-0" role="img" aria-label={`${name} crest`}>
      <path d="M24 2 44 9v14c0 12-8.5 19.5-20 23C12.5 42.5 4 35 4 23V9z" fill={bg} />
      <path d="M24 6 40 11.5V23c0 9.6-6.6 15.8-16 19-9.4-3.2-16-9.4-16-19V11.5z" fill="none" stroke={fg} strokeOpacity=".55" strokeWidth="1.2" />
      <text x="24" y="28.5" textAnchor="middle" fontSize={text.length > 2 ? 12 : 14} fontWeight="700" fill={fg} fontFamily="Inter, system-ui, sans-serif">{text}</text>
    </svg>
  );
}
