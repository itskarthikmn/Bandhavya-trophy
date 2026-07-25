import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Cpu, 
  Layers, 
  Lock, 
  User, 
  Users, 
  Plus, 
  Trash, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Search, 
  Filter, 
  Database, 
  Upload, 
  Code, 
  CreditCard, 
  Flame, 
  X, 
  Clipboard, 
  Landmark,
  Check,
  Edit3,
  Instagram,
  Calendar,
  Clock,
  MapPin,
  Trophy,
  Swords,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Award,
  RotateCcw,
  Save
} from 'lucide-react';

// ==============================================================================
// TYPE DECLARATIONS
// ==============================================================================
interface Player {
  id: number;
  player_code: string;
  name: string;
  age: number;
  village: string;
  phone: string;
  aadhaar: string;
  jersey_size: string;
  photo_url: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'awaiting_approval' | 'rejected';
  razorpay_order_id: string;
  razorpay_payment_id?: string;
  created_at: string;
  role?: string;
}

interface Owner {
  id: number;
  name: string;
  team_name: string;
  photo_url: string;
  contact_info: string;
  bio: string;
  created_at: string;
}

// ==============================================================================
// INITIAL DEMO DATA FOR COLD START
// ==============================================================================
const DEFAULT_OWNERS: Owner[] = [
  {
    id: 1,
    name: "ದಿನೇಶ್ ಗೌಡ (Dinesh Gowda)",
    team_name: "Managondanahalli Tigers",
    photo_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200||https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&q=80&w=150",
    contact_info: "+91 98860 12345",
    bio: "We don't play cricket. We conquer stadiums. Tigers ready to hunt the Trophy!",
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    name: "ರವಿ ಕುಮಾರ್ (Ravi Kumar)",
    team_name: "MCC Warriors",
    photo_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200||https://images.unsplash.com/photo-1540747737956-37872404a8c3?auto=format&fit=crop&q=80&w=150",
    contact_info: "+91 81234 56789",
    bio: "Driven by honour, sustained by raw cricket passion. Defend the village pride.",
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    name: "ವಿಕ್ರಮ್ ಸಿನ್ಹಾ (Vikram Sinha)",
    team_name: "Bandhavya Blasters",
    photo_url: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200||https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=150",
    contact_info: "+91 90088 11223",
    bio: "Unleashing critical tactical strikes. May the supreme team grab the 2026 title.",
    created_at: new Date().toISOString()
  }
];

const DEFAULT_PLAYERS: Player[] = [
  {
    id: 1,
    player_code: "001",
    name: "ಅಭಿಷೇಕ್ ಗೌಡ (Abhishek Gowda)",
    age: 22,
    village: "Managondanahalli",
    phone: "9876543210",
    aadhaar: "445588992211",
    jersey_size: "M",
    photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_LJK218H7293",
    razorpay_payment_id: "pay_XYZ872348",
    created_at: new Date().toISOString(),
    role: "Allrounder"
  },
  {
    id: 2,
    player_code: "002",
    name: "ಕಾರ್ತಿಕ್ ನಾರಾಯಣ್ (Karthik Narayan)",
    age: 25,
    village: "Managondanahalli",
    phone: "8123456789",
    aadhaar: "334455667788",
    jersey_size: "XL",
    photo_url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_MNR91823H1",
    razorpay_payment_id: "pay_PQR189231",
    created_at: new Date().toISOString(),
    role: "Batsman"
  },
  {
    id: 3,
    player_code: "003",
    name: "ಶಿವ ಪ್ರಸಾದ್ (Shiva Prasad)",
    age: 19,
    village: "Managondanahalli",
    phone: "9001122334",
    aadhaar: "123456789012",
    jersey_size: "L",
    photo_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_POI38219H3",
    razorpay_payment_id: "pay_KLY283129",
    created_at: new Date().toISOString(),
    role: "Bowler"
  },
  {
    id: 78,
    player_code: "007",
    name: "ಮಂಜುನಾಥ್ (Manjunath)",
    age: 25,
    village: "ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್",
    phone: "9111122222",
    aadhaar: "111122223333",
    jersey_size: "XL",
    photo_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_MANJ007",
    created_at: new Date().toISOString(),
    role: "Allrounder"
  },
  {
    id: 1361,
    player_code: "078",
    name: "Naveen",
    age: 24,
    village: "P Square Titans",
    phone: "9222233333",
    aadhaar: "222233334444",
    jersey_size: "L",
    photo_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_NAV078",
    created_at: new Date().toISOString(),
    role: "Batsman"
  },
  {
    id: 237,
    player_code: "019",
    name: "MURULI CG",
    age: 26,
    village: "NDC",
    phone: "9333344444",
    aadhaar: "333344445555",
    jersey_size: "XL",
    photo_url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_MUR019",
    created_at: new Date().toISOString(),
    role: "Bowler"
  },
  {
    id: 19,
    player_code: "006",
    name: "Sharath shetty",
    age: 25,
    village: "Royal mirage",
    phone: "9444455555",
    aadhaar: "444455556666",
    jersey_size: "M",
    photo_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_SHA006",
    created_at: new Date().toISOString(),
    role: "Allrounder"
  },
  {
    id: 7,
    player_code: "004",
    name: "Punith.N",
    age: 23,
    village: "ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್",
    phone: "9555566666",
    aadhaar: "555566667777",
    jersey_size: "L",
    photo_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    payment_status: "paid",
    razorpay_order_id: "order_PUN004",
    created_at: new Date().toISOString(),
    role: "Batsman"
  }
];

const ADMIN_PASS = "mcc@2468";

// ==============================================================================
// TEAMS CONFIGURATION
// ==============================================================================
interface TeamConfig {
  name: string;
  roster: number[];
  ownerNotPlaying?: boolean;
  logoUrl?: string;
  customInitials?: string;
  customColorPrimary?: string;
  customColorSecondary?: string;
}

const TEAMS_CONFIG: TeamConfig[] = [
  { name: "P Square Titans", roster: [14, 2, 98, 78, 9, 31, 90, 44, 25, 0] },
  { name: "ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್", roster: [7, 72, 102, 4, 10, 71, 45, 97, 42, 0] },
  { name: "ಕೊಂಡ boys", roster: [106, 3, 95, 38, 111, 109, 56, 40, 84, 0] },
  { name: "Jyothipura Warriors", roster: [32, 65, 81, 69, 112, 92, 55, 36, 108, 0] },
  { name: "NDC", roster: [23, 21, 49, 19, 107, 26, 93, 22, 33, 0] },
  { name: "Royal Mirage", roster: [8, 46, 39, 6, 53, 103, 54, 101, 91, 0] },
  { name: "ವಿಷ್ಣುದಾದ", roster: [29, 68, 70, 15, 48, 28, 24, 64, 17, 0] },
  { name: "ಶ್ರೀ ವಿನಾಯಕ ಗೆಳೆಯರ ಬಳಗ", roster: [89, 76, 51, 104, 62, 13, 105, 52, 11, 0] },
  { name: "Koira Challengers", roster: [100, 12, 63, 77, 75, 30, 57, 5, 66, 0] },
  { name: "MCC legends", roster: [1, 86, 88, 74, 94, 16, 73, 113, 50, 0] },
  { name: "Classic Royals MCC", roster: [20, 18, 79, 85, 80, 58, 67, 110, 0, 0] },
  { name: "MNS Kings", roster: [47, 96, 61, 34, 59, 27, 35, 37, 60, 82], ownerNotPlaying: true }
];

// ==============================================================================
// MATCH SCHEDULE CONFIGURATION (BANDHAVYA TROPHY 2026)
// ==============================================================================
export interface MatchScheduleItem {
  matchNumber: number;
  day: 'day1' | 'day2';
  date: string; // '8/8/2026' or '9/8/2026'
  stage: 'league1' | 'league2' | 'league3' | 'playoffs';
  stageNameEn: string;
  stageNameKn: string;
  timeSlot: string;
  team1: string;
  team2: string;
  highlight?: boolean;
  matchType?: 'regular' | 'qualifier1' | 'qualifier2' | 'finals';
  winner?: string;
  notes?: string;
}

export const SCHEDULE_TEAM_PRESETS = {
  registered: [
    "P Square Titans",
    "ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್",
    "ಕೊಂಡ boys",
    "Jyothipura Warriors",
    "NDC",
    "Royal Mirage",
    "ವಿಷ್ಣುದಾದ",
    "ಶ್ರೀ ವಿನಾಯಕ ಗೆಳೆಯರ ಬಳಗ",
    "Koira Challengers",
    "MCC legends",
    "Classic Royals MCC",
    "MNS Kings",
  ],
  brackets: [
    "1ST MATCH WINNER",
    "1ST MATCH LOSER",
    "2ND MATCH WINNER",
    "2ND MATCH LOSER",
    "3RD MATCH WINNER",
    "3RD MATCH LOSER",
    "4TH MATCH WINNER",
    "4TH MATCH LOSER",
    "5TH MATCH WINNER",
    "5TH MATCH LOSER",
    "6TH MATCH WINNER",
    "6TH MATCH LOSER",
    "QUALIFIED TEAM 1",
    "QUALIFIED TEAM 2",
    "QUALIFIED TEAM 3",
    "WINNER OF QUALIFIER 1",
    "LOSER OF QUALIFIER 1",
    "WINNER OF QUALIFIER 2",
  ],
  tbd: [
    "TO BE ANNOUNCED",
    "DECIDED AFTER DAY 1",
  ]
};

function TeamSelectInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  const allPresets = [
    ...SCHEDULE_TEAM_PRESETS.registered,
    ...SCHEDULE_TEAM_PRESETS.brackets,
    ...SCHEDULE_TEAM_PRESETS.tbd,
  ];

  const isPreset = allPresets.includes(value);
  const [showCustomInput, setShowCustomInput] = useState(!isPreset && value !== "");

  return (
    <div>
      <label className="block text-[9px] font-mono font-bold text-slate-500 uppercase mb-0.5">
        {label}
      </label>
      <select
        value={showCustomInput ? "__custom__" : value}
        onChange={(e) => {
          const val = e.target.value;
          if (val === "__custom__") {
            setShowCustomInput(true);
          } else {
            setShowCustomInput(false);
            onChange(val);
          }
        }}
        className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 mb-1"
      >
        <optgroup label="📋 REGISTRATION TEAMS (12 TEAMS)">
          {SCHEDULE_TEAM_PRESETS.registered.map((t) => (
            <option key={`reg-${t}`} value={t}>
              {t}
            </option>
          ))}
        </optgroup>
        <optgroup label="🏆 BRACKETS & QUALIFIERS (DEFAULT)">
          {SCHEDULE_TEAM_PRESETS.brackets.map((b) => (
            <option key={`bra-${b}`} value={b}>
              {b}
            </option>
          ))}
        </optgroup>
        <optgroup label="⏳ TO BE ANNOUNCED / TBD">
          {SCHEDULE_TEAM_PRESETS.tbd.map((tbd) => (
            <option key={`tbd-${tbd}`} value={tbd}>
              {tbd}
            </option>
          ))}
        </optgroup>
        <option value="__custom__">✏️ Custom Team Name...</option>
      </select>

      {showCustomInput && (
        <input
          type="text"
          value={value}
          placeholder="Enter custom team name..."
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-amber-50 border border-amber-300 rounded p-1.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-amber-500"
        />
      )}
    </div>
  );
}

function MatchTeamBox({
  teamName,
  winnerName,
  defaultClasses = "bg-white border-slate-200 text-slate-900",
}: {
  teamName: string;
  winnerName?: string;
  defaultClasses?: string;
}) {
  const hasWinner = Boolean(winnerName && winnerName.trim() !== "");
  const isWinner = hasWinner && winnerName!.trim().toLowerCase() === teamName.trim().toLowerCase();
  const isRunnerUp = hasWinner && !isWinner;

  if (isWinner) {
    return (
      <div 
        style={{ fontFamily: "'Noto Sans Kannada', 'Inter', system-ui, sans-serif" }}
        className="relative font-sans font-black text-xs md:text-sm uppercase tracking-tight py-2 px-2.5 rounded-lg bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 text-white border-2 border-emerald-400 min-h-[48px] flex items-center justify-center text-center leading-tight shadow-md ring-2 ring-emerald-300/80 scale-[1.02] transition-all"
      >
        <span className="absolute -top-2.5 -right-1 bg-amber-400 text-slate-950 text-[9px] font-mono font-black px-1.5 py-0.5 rounded-full border border-amber-500 shadow-xs flex items-center gap-0.5 z-10">
          🏆 WINNER
        </span>
        <span className="drop-shadow-xs">{teamName}</span>
      </div>
    );
  }

  if (isRunnerUp) {
    return (
      <div 
        style={{ fontFamily: "'Noto Sans Kannada', 'Inter', system-ui, sans-serif" }}
        className="font-sans font-bold text-xs md:text-sm uppercase tracking-tight py-2 px-2.5 rounded-lg bg-slate-100 text-slate-400 border border-slate-200 min-h-[48px] flex items-center justify-center text-center leading-tight opacity-60 line-through decoration-rose-400/80"
      >
        <span>{teamName}</span>
      </div>
    );
  }

  return (
    <div 
      style={{ fontFamily: "'Noto Sans Kannada', 'Inter', system-ui, sans-serif" }}
      className={`font-sans font-black text-xs md:text-sm uppercase tracking-tight py-2 px-2.5 rounded-lg border min-h-[48px] flex items-center justify-center text-center leading-tight shadow-xs ${defaultClasses}`}
    >
      <span>{teamName}</span>
    </div>
  );
}

const DEFAULT_MATCH_SCHEDULE: MatchScheduleItem[] = [
  // DAY 1 (8/8/2026) - LEAGUE STAGE 1 (Matches 1-6)
  {
    matchNumber: 1,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league1',
    stageNameEn: 'LEAGUE STAGE 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '08:30 AM - 09:15 AM',
    team1: 'ಶ್ರೀ ಭೀಮೇಶ್ವರ ಕ್ರಿಕೆಟರ್ಸ್',
    team2: 'MNS KINGS'
  },
  {
    matchNumber: 2,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league1',
    stageNameEn: 'LEAGUE STAGE 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '09:15 AM - 10:00 AM',
    team1: 'KOIRA CHALLENGE',
    team2: 'MCC LEGENDS'
  },
  {
    matchNumber: 3,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league1',
    stageNameEn: 'LEAGUE STAGE 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '10:00 AM - 10:45 AM',
    team1: 'JYOTIPURA WARRIORS',
    team2: 'NDC'
  },
  {
    matchNumber: 4,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league1',
    stageNameEn: 'LEAGUE STAGE 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '10:45 AM - 11:30 AM',
    team1: 'ROYAL MIRAGE',
    team2: 'ಶ್ರೀ ವಿನಾಯಕ ಗೆಳೆಯರ ಬಳಗ'
  },
  {
    matchNumber: 5,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league1',
    stageNameEn: 'LEAGUE STAGE 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '11:30 AM - 12:15 PM',
    team1: 'ROYAL CLASSIC',
    team2: 'ಕೊಂಡ BOYS'
  },
  {
    matchNumber: 6,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league1',
    stageNameEn: 'LEAGUE STAGE 1',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
    timeSlot: '12:15 PM - 01:00 PM',
    team1: 'P SQUARE TITANS',
    team2: 'ವಿಷ್ಣುದಾದ'
  },

  // DAY 1 (8/8/2026) - LEAGUE STAGE 2 (Matches 7-12)
  {
    matchNumber: 7,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league2',
    stageNameEn: 'LEAGUE STAGE 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '01:30 PM - 02:15 PM',
    team1: '1ST MATCH LOSER',
    team2: '2ND MATCH LOSER'
  },
  {
    matchNumber: 8,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league2',
    stageNameEn: 'LEAGUE STAGE 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '02:15 PM - 03:00 PM',
    team1: '1ST MATCH WINNER',
    team2: '2ND MATCH WINNER',
    highlight: true
  },
  {
    matchNumber: 9,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league2',
    stageNameEn: 'LEAGUE STAGE 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '03:00 PM - 03:45 PM',
    team1: '3RD MATCH LOSER',
    team2: '4TH MATCH LOSER'
  },
  {
    matchNumber: 10,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league2',
    stageNameEn: 'LEAGUE STAGE 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '03:45 PM - 04:30 PM',
    team1: '3RD MATCH WINNER',
    team2: '4TH MATCH WINNER',
    highlight: true
  },
  {
    matchNumber: 11,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league2',
    stageNameEn: 'LEAGUE STAGE 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '04:30 PM - 05:15 PM',
    team1: '5TH MATCH LOSER',
    team2: '6TH MATCH LOSER'
  },
  {
    matchNumber: 12,
    day: 'day1',
    date: '8/8/2026',
    stage: 'league2',
    stageNameEn: 'LEAGUE STAGE 2',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೨',
    timeSlot: '05:15 PM - 06:00 PM',
    team1: '5TH MATCH WINNER',
    team2: '6TH MATCH WINNER'
  },

  // DAY 2 (9/8/2026) - LEAGUE STAGE 3 (Matches 13-18) [Decided later / Editable by Admin]
  {
    matchNumber: 13,
    day: 'day2',
    date: '9/8/2026',
    stage: 'league3',
    stageNameEn: 'LEAGUE STAGE 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩ (ನಂತರ ನಿರ್ಧರಿಸಲಾಗುವುದು)',
    timeSlot: '08:30 AM - 09:15 AM',
    team1: '7TH MATCH WINNER',
    team2: '8TH MATCH LOSER',
    notes: 'Editable by Admin'
  },
  {
    matchNumber: 14,
    day: 'day2',
    date: '9/8/2026',
    stage: 'league3',
    stageNameEn: 'LEAGUE STAGE 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩ (ನಂತರ ನಿರ್ಧರಿಸಲಾಗುವುದು)',
    timeSlot: '09:15 AM - 10:00 AM',
    team1: '9TH MATCH WINNER',
    team2: '10TH MATCH LOSER',
    notes: 'Editable by Admin'
  },
  {
    matchNumber: 15,
    day: 'day2',
    date: '9/8/2026',
    stage: 'league3',
    stageNameEn: 'LEAGUE STAGE 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩ (ನಂತರ ನಿರ್ಧರಿಸಲಾಗುವುದು)',
    timeSlot: '10:00 AM - 10:45 AM',
    team1: '11TH MATCH WINNER',
    team2: '12TH MATCH LOSER',
    notes: 'Editable by Admin'
  },
  {
    matchNumber: 16,
    day: 'day2',
    date: '9/8/2026',
    stage: 'league3',
    stageNameEn: 'LEAGUE STAGE 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩ (ನಂತರ ನಿರ್ಧರಿಸಲಾಗುವುದು)',
    timeSlot: '10:45 AM - 11:30 AM',
    team1: 'GROUP A POOL MATCH',
    team2: 'GROUP B POOL MATCH',
    notes: 'Editable by Admin'
  },
  {
    matchNumber: 17,
    day: 'day2',
    date: '9/8/2026',
    stage: 'league3',
    stageNameEn: 'LEAGUE STAGE 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩ (ನಂತರ ನಿರ್ಧರಿಸಲಾಗುವುದು)',
    timeSlot: '11:30 AM - 12:15 PM',
    team1: 'GROUP C POOL MATCH',
    team2: 'GROUP D POOL MATCH',
    notes: 'Editable by Admin'
  },
  {
    matchNumber: 18,
    day: 'day2',
    date: '9/8/2026',
    stage: 'league3',
    stageNameEn: 'LEAGUE STAGE 3',
    stageNameKn: 'ಲೀಗ್ ಹಂತ ೩ (ನಂತರ ನಿರ್ಧರಿಸಲಾಗುವುದು)',
    timeSlot: '12:15 PM - 01:00 PM',
    team1: 'LEAGUE POOL DECIDER A',
    team2: 'LEAGUE POOL DECIDER B',
    notes: 'Editable by Admin'
  },

  // DAY 2 (9/8/2026) - PLAYOFFS & FINALS (Matches 19-21)
  {
    matchNumber: 19,
    day: 'day2',
    date: '9/8/2026',
    stage: 'playoffs',
    stageNameEn: 'QUALIFIER 1',
    stageNameKn: 'ಕ್ವಾಲಿಫೈಯರ್ ೧',
    timeSlot: '02:00 PM - 03:00 PM',
    team1: 'QUALIFIED TEAM 1',
    team2: 'QUALIFIED TEAM 2',
    matchType: 'qualifier1',
    highlight: true,
    notes: 'Winner advances directly to GRAND FINALS; Loser plays Qualifier 2'
  },
  {
    matchNumber: 20,
    day: 'day2',
    date: '9/8/2026',
    stage: 'playoffs',
    stageNameEn: 'QUALIFIER 2 / ELIMINATOR',
    stageNameKn: 'ಕ್ವಾಲಿಫೈಯರ್ ೨ / ಎಲಿಮಿನೇಟರ್',
    timeSlot: '03:15 PM - 04:15 PM',
    team1: 'LOSER OF QUALIFIER 1',
    team2: 'QUALIFIED TEAM 3',
    matchType: 'qualifier2',
    notes: 'Winner advances to GRAND FINALS; Loser is eliminated'
  },
  {
    matchNumber: 21,
    day: 'day2',
    date: '9/8/2026',
    stage: 'playoffs',
    stageNameEn: 'GRAND FINALS',
    stageNameKn: 'ಮಹಾ ಫೈನಲ್ಸ್ - 🏆 ಬಿರುದಿನ ಸಮರ',
    timeSlot: '04:45 PM - 06:15 PM',
    team1: 'WINNER OF QUALIFIER 1',
    team2: 'WINNER OF QUALIFIER 2',
    matchType: 'finals',
    highlight: true,
    notes: '🏆 Bandhavya Trophy 2026 Championship Match'
  }
];

const getOwnerPhotos = (photoUrl: string) => {
  if (!photoUrl) {
    return {
      portrait: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
      logo: ""
    };
  }
  const parts = photoUrl.split("||");
  return {
    portrait: parts[0] || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    logo: parts[1] || ""
  };
};

const getTeamLogoSVG = (
  name: string, 
  logoUrl?: string, 
  customInitials?: string, 
  customColorPrimary?: string, 
  customColorSecondary?: string
) => {
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const initials = customInitials || name.split(' ').map(n => n[0]).join('').substring(0, 3).toUpperCase() || name.substring(0, 2).toUpperCase();
  
  const themes = [
    { primary: "#00f0ff", secondary: "#ff007f", fill: "#030712" }, // cyan / magenta
    { primary: "#10b981", secondary: "#06b6d4", fill: "#022c22" }, // emerald / cyan
    { primary: "#f59e0b", secondary: "#ef4444", fill: "#451a03" }, // amber / red
    { primary: "#8b5cf6", secondary: "#ec4899", fill: "#1e1b4b" }, // violet / pink
    { primary: "#3b82f6", stroke: "#10b981", fill: "#172554" }, // blue / emerald
    { primary: "#f43f5e", secondary: "#d946ef", fill: "#4c0519" }  // rose / fuchsia
  ];
  
  const defaultTheme = themes[hash % themes.length];
  const primaryColor = customColorPrimary || defaultTheme.primary;
  const secondaryColor = customColorSecondary || defaultTheme.secondary || defaultTheme.primary;
  const fillBg = defaultTheme.fill;

  if (logoUrl) {
    return (
      <div className="w-16 h-16 relative transition-all duration-300 group-hover:scale-110 drop-shadow-[0_0_8px_rgba(0,240,255,0.25)] flex items-center justify-center">
        {/* Hexagonal polygon frame for custom logoUrl */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <polygon points="50,5 90,25 90,75 50,95 10,75 10,25" fill={fillBg} stroke={primaryColor} strokeWidth="3" />
          <polygon points="50,12 82,28 82,72 50,88 18,72 18,28" stroke={secondaryColor} strokeWidth="1" strokeDasharray="4 2" />
        </svg>
        <div 
          className="absolute inset-0 m-[12px] overflow-hidden bg-slate-900 flex items-center justify-center"
          style={{ clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}
        >
          <img 
            src={logoUrl} 
            alt={name} 
            className="w-full h-full object-cover animate-fade-in" 
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = `https://images.unsplash.com/photo-1540747737956-37872404a8c1?auto=format&fit=crop&q=80&w=120`;
            }}
          />
        </div>
      </div>
    );
  }
  
  return (
    <svg className="w-16 h-16 transition-all duration-300 group-hover:scale-110 drop-shadow-[0_0_8px_rgba(0,240,255,0.2)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="50,5 90,25 90,75 50,95 10,75 10,25" fill={fillBg} stroke={primaryColor} strokeWidth="3" />
      <polygon points="50,12 82,28 82,72 50,88 18,72 18,28" stroke={secondaryColor} strokeWidth="1" strokeDasharray="4 2" />
      <line x1="50" y1="5" x2="50" y2="95" stroke={primaryColor} strokeWidth="0.5" opacity="0.3" />
      <line x1="10" y1="50" x2="90" y2="50" stroke={secondaryColor} strokeWidth="0.5" opacity="0.3" />
      <text x="50" y="55" fill="#ffffff" fontSize="24" fontWeight="900" fontFamily="'Share Tech Mono', 'VT323', monospace" textAnchor="middle" letterSpacing="-1">
        {initials}
      </text>
      <text x="50" y="75" fill={primaryColor} fontSize="8" fontWeight="bold" fontFamily="'Share Tech Mono', monospace" textAnchor="middle" letterSpacing="1">
        MCC
      </text>
    </svg>
  );
};

export default function App() {
  // Theme State
  const [appTheme, setAppTheme] = useState<'heritage' | 'spiderman'>(() => {
    const saved = localStorage.getItem("mcc_app_theme");
    return (saved === 'spiderman' || saved === 'heritage') ? saved : 'heritage';
  });

  const [webShootAnim, setWebShootAnim] = useState(false);

  useEffect(() => {
    if (appTheme === 'spiderman') {
      document.body.classList.add('spiderman-mode');
    } else {
      document.body.classList.remove('spiderman-mode');
    }
  }, [appTheme]);

  const toggleTheme = (theme: 'heritage' | 'spiderman') => {
    if (theme === 'spiderman') {
      setWebShootAnim(true);
      setTimeout(() => setWebShootAnim(false), 2400);
    }
    setAppTheme(theme);
    localStorage.setItem("mcc_app_theme", theme);
  };

  // Navigation State
  const [activeTab, setActiveTab] = useState<'home' | 'owners' | 'teams' | 'register' | 'players' | 'admin'>('home');
  const [selectedTeamName, setSelectedTeamName] = useState<string | null>(null);
  const [scheduleStageFilter, setScheduleStageFilter] = useState<'day1' | 'league3' | 'playoffs'>('day1');
  const [isCandidatesDirectoryOpen, setIsCandidatesDirectoryOpen] = useState(false);

  // Match Schedule State backed by localStorage
  const [matchSchedule, setMatchSchedule] = useState<MatchScheduleItem[]>(() => {
    const saved = localStorage.getItem("mcc_match_schedule_2026");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        // ignore
      }
    }
    return DEFAULT_MATCH_SCHEDULE;
  });

  const handleUpdateSchedule = async (matchNumOrList: number | MatchScheduleItem[], partial?: Partial<MatchScheduleItem>) => {
    let updated: MatchScheduleItem[] = matchSchedule;
    if (Array.isArray(matchNumOrList)) {
      updated = matchNumOrList;
    } else if (typeof matchNumOrList === 'number' && partial) {
      updated = matchSchedule.map(m => m.matchNumber === matchNumOrList ? { ...m, ...partial } : m);
    }
    setMatchSchedule(updated);
    localStorage.setItem("mcc_match_schedule_2026", JSON.stringify(updated));

    try {
      await fetch("/api/schedule", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      logSystemMsg("[🛰️] SCHEDULE_SYNC: Central schedule synced across devices.");
    } catch (err) {
      console.error("❌ Failed to sync schedule to server:", err);
    }
  };

  const handleResetSchedule = async () => {
    if (confirm("Reset match schedule to default 21 fixtures?")) {
      setMatchSchedule(DEFAULT_MATCH_SCHEDULE);
      localStorage.removeItem("mcc_match_schedule_2026");
      try {
        await fetch("/api/schedule/reset", { method: "POST" });
        logSystemMsg("[🛰️] SCHEDULE_RESET: Server schedule reset to defaults.");
      } catch (err) {
        console.error("❌ Failed to reset server schedule:", err);
      }
    }
  };

  // Teams config state backed by localStorage
  const [teamsData, setTeamsData] = useState<TeamConfig[]>(() => {
    let teams = TEAMS_CONFIG;
    const saved = localStorage.getItem("mcc_teams_rosters");
    if (saved) {
      try {
        teams = JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    // Force every team's roster to be exactly 10 slots
    return teams.map(t => {
      let roster = [...t.roster];
      if (roster.length < 10) {
        while (roster.length < 10) {
          roster.push(0);
        }
      } else if (roster.length > 10) {
        roster = roster.slice(0, 10);
      }
      return { ...t, roster };
    });
  });

  // Owner Authentication State
  const [authenticatedOwner, setAuthenticatedOwner] = useState<Owner | null>(() => {
    const saved = localStorage.getItem("mcc_authenticated_owner");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return null;
  });

  const [ownerLoginInput, setOwnerLoginInput] = useState("");
  const [ownerLoginError, setOwnerLoginError] = useState("");
  const [isEditingRoster, setIsEditingRoster] = useState(false);

  const verifyOwner = (input: string) => {
    if (!input.trim()) return;
    const cleanedInput = input.replace(/\D/g, "");
    const found = owners.find(o => {
      const cleanedOwnerContact = o.contact_info.replace(/\D/g, "");
      return (cleanedOwnerContact && cleanedInput && (cleanedOwnerContact.includes(cleanedInput) || cleanedInput.includes(cleanedOwnerContact))) || 
             o.name.toLowerCase().includes(input.toLowerCase().trim()) ||
             o.team_name.toLowerCase().includes(input.toLowerCase().trim());
    });
    
    if (found) {
      setAuthenticatedOwner(found);
      localStorage.setItem("mcc_authenticated_owner", JSON.stringify(found));
      setOwnerLoginInput("");
      setOwnerLoginError("");
      logSystemMsg(`[🛰️] AUTHENTICATED: Authorized as Owner of ${found.team_name}.`);
    } else {
      setOwnerLoginError("No owner matching credentials found in database directory.");
      logSystemMsg(`[🛰️] AUTH_FAIL: Failed owner credentials verification.`);
    }
  };

  const handleOwnerLogout = () => {
    setAuthenticatedOwner(null);
    localStorage.removeItem("mcc_authenticated_owner");
    setIsEditingRoster(false);
    logSystemMsg(`[🛰️] DE-AUTHORIZED: Owner session terminated.`);
  };

  const canEditTeam = (teamName: string) => {
    return isAdminAuthenticated;
  };

  const syncTeamsToServer = async (teamsToSync: TeamConfig[]) => {
    setTeamsData(teamsToSync);
    localStorage.setItem("mcc_teams_rosters", JSON.stringify(teamsToSync));
    try {
      await fetch("/api/teams", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(teamsToSync),
      });
    } catch (err) {
      console.error("❌ Failed to sync teams to server:", err);
    }
  };

  const handleUpdateSlot = (teamName: string, slotIndex: number, newPlayerId: number | null) => {
    let rosterValue = 0;
    if (newPlayerId !== null) {
      const foundPlayer = players.find(p => Number(p.id) === newPlayerId);
      if (foundPlayer) {
        const parsedCode = parseInt(foundPlayer.player_code, 10);
        if (!isNaN(parsedCode) && parsedCode !== 0) {
          rosterValue = parsedCode;
        } else {
          rosterValue = -foundPlayer.id;
        }
      } else {
        rosterValue = newPlayerId;
      }
    }

    const updatedTeams = teamsData.map(t => {
      if (t.name === teamName) {
        const newRoster = [...t.roster];
        newRoster[slotIndex] = rosterValue;
        return { ...t, roster: newRoster };
      }
      return t;
    });
    syncTeamsToServer(updatedTeams);
    logSystemMsg(`[🛰️] SQUAD_UPDATE: Roster slot updated to Code #${String(rosterValue).padStart(3, '0')} successfully.`);
  };

  const handleAddRosterSlot = (teamName: string) => {
    const updatedTeams = teamsData.map(t => {
      if (t.name === teamName) {
        return { ...t, roster: [...t.roster, 0] };
      }
      return t;
    });
    syncTeamsToServer(updatedTeams);
    logSystemMsg(`[🛰️] SLOT_ADDED: Open draft slot allocated.`);
  };

  const handleRemoveRosterSlot = (teamName: string, index: number) => {
    const updatedTeams = teamsData.map(t => {
      if (t.name === teamName) {
        const newRoster = t.roster.filter((_, i) => i !== index);
        return { ...t, roster: newRoster };
      }
      return t;
    });
    syncTeamsToServer(updatedTeams);
    logSystemMsg(`[🛰️] SLOT_REMOVED: Player slot de-allocated.`);
  };

  const handleUpdateTeamIdentity = (
    teamName: string, 
    logoUrl?: string, 
    customInitials?: string, 
    customColorPrimary?: string, 
    customColorSecondary?: string
  ) => {
    const updatedTeams = teamsData.map(t => {
      if (t.name === teamName) {
        return { 
          ...t, 
          logoUrl: logoUrl !== undefined ? logoUrl : t.logoUrl,
          customInitials: customInitials !== undefined ? customInitials : t.customInitials,
          customColorPrimary: customColorPrimary !== undefined ? customColorPrimary : t.customColorPrimary,
          customColorSecondary: customColorSecondary !== undefined ? customColorSecondary : t.customColorSecondary
        };
      }
      return t;
    });
    syncTeamsToServer(updatedTeams);
    logSystemMsg(`[🛰️] IDENTITY_UPDATE: Team identity updated successfully.`);
  };

  const handleDownloadRostersCSV = () => {
    let csvContent = "\ufeffTeam Name,Owner Name,Slot Number,Player Code,Player Name,Role,Village,Phone,Payment Status\n";

    teamsData.forEach(team => {
      const teamOwner = owners.find(o => 
        o.team_name.toLowerCase().trim() === team.name.toLowerCase().trim() ||
        team.name.toLowerCase().trim().includes(o.team_name.toLowerCase().trim()) ||
        o.team_name.toLowerCase().trim().includes(team.name.toLowerCase().trim())
      );
      const ownerName = teamOwner ? teamOwner.name : "N/A";

      team.roster.forEach((rosterCode, idx) => {
        const slotNum = idx + 1;
        const player = players.find(p => {
          if (rosterCode < 0) {
            return p.id === -rosterCode;
          }
          const codeNum = parseInt(p.player_code, 10);
          return codeNum === rosterCode;
        });

        const playerCode = player ? player.player_code : (rosterCode ? String(rosterCode).padStart(3, '0') : "N/A");
        const playerName = player ? player.name : (rosterCode ? "Awaiting Sync" : "Empty Slot");
        const playerRole = player ? (player.role || "N/A") : "N/A";
        const playerVillage = player ? player.village : "N/A";
        const playerPhone = player ? player.phone : "N/A";
        const paymentStatus = player ? player.payment_status.toUpperCase() : "N/A";

        const cleanCsvField = (field: string) => {
          if (!field) return "";
          return `"${field.replace(/"/g, '""')}"`;
        };

        csvContent += `${cleanCsvField(team.name)},${cleanCsvField(ownerName)},${slotNum},${cleanCsvField(playerCode)},${cleanCsvField(playerName)},${cleanCsvField(playerRole)},${cleanCsvField(playerVillage)},${cleanCsvField(playerPhone)},${cleanCsvField(paymentStatus)}\n`;
      });
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "MCC_Bandhavya_Trophy_2026_Team.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    logSystemMsg("[🛰️] EXPORT_SUCCESSFUL: Franchise players exported to CSV format.");
  };

  const handleDownloadRosterImage = async (teamName: string) => {
    const posterEl = document.getElementById(`poster-container-${teamName.replace(/\s+/g, '-')}`);
    if (!posterEl) {
      logSystemMsg("[🛰️] CAPTURE_ERROR: Poster rendering node not found.");
      return;
    }
    
    logSystemMsg("[🛰️] CAPTURE_INITIATED: Generating team poster image...");
    
    // Monkeypatch window.getComputedStyle to intercept and convert "oklch" and "oklab" colors
    // because html2canvas fails to parse the modern CSS color functions.
    const originalGetComputedStyle = window.getComputedStyle;
    
    const oklabToRgb = (L: number, a: number, b: number): [number, number, number] => {
      const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
      const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
      const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
      const lLinear = l_ * l_ * l_;
      const mLinear = m_ * m_ * m_;
      const sLinear = s_ * s_ * s_;
      const r =  4.0767416621 * lLinear - 3.3077115913 * mLinear + 0.2309699292 * sLinear;
      const g = -1.2684380046 * lLinear + 2.6097574011 * mLinear - 0.3413193965 * sLinear;
      const b_ = -0.0041960863 * lLinear - 0.7034186147 * mLinear + 1.7076147010 * sLinear;
      const gammaCorrect = (val: number) => {
        if (val <= 0.0031308) {
          return 12.92 * val;
        } else {
          return 1.055 * Math.pow(val, 1 / 2.4) - 0.055;
        }
      };
      const rSRGB = Math.max(0, Math.min(1, gammaCorrect(r)));
      const gSRGB = Math.max(0, Math.min(1, gammaCorrect(g)));
      const bSRGB = Math.max(0, Math.min(1, gammaCorrect(b_)));
      return [
        Math.round(rSRGB * 255),
        Math.round(gSRGB * 255),
        Math.round(bSRGB * 255)
      ];
    };

    const oklchToRgb = (l: number, c: number, h: number): [number, number, number] => {
      const hRad = (h * Math.PI) / 180;
      const a = c * Math.cos(hRad);
      const b = c * Math.sin(hRad);
      return oklabToRgb(l, a, b);
    };

    const replaceModernColors = (str: string): string => {
      if (!str || typeof str !== 'string') return str;
      let result = str;
      if (result.includes('oklch(')) {
        result = result.replace(/oklch\(([^)]+)\)/g, (match, p1) => {
          const parts = p1.trim().split(/[\s/]+/);
          const l = parts[0].includes('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]) || 0;
          const c = parts[1].includes('%') ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]) || 0;
          const h = parseFloat(parts[2]) || 0;
          const aPart = parts[3];
          let alpha = 1;
          if (aPart) {
            if (aPart.endsWith('%')) {
              alpha = parseFloat(aPart) / 100;
            } else {
              alpha = parseFloat(aPart);
            }
          }
          if (isNaN(alpha)) alpha = 1;
          const rgb = oklchToRgb(l, c, h);
          return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        });
      }
      if (result.includes('oklab(')) {
        result = result.replace(/oklab\(([^)]+)\)/g, (match, p1) => {
          const parts = p1.trim().split(/[\s/]+/);
          const l = parts[0].includes('%') ? parseFloat(parts[0]) / 100 : parseFloat(parts[0]) || 0;
          const a = parts[1].includes('%') ? (parseFloat(parts[1]) / 100) * 0.4 : parseFloat(parts[1]) || 0;
          const b = parts[2].includes('%') ? (parseFloat(parts[2]) / 100) * 0.4 : parseFloat(parts[2]) || 0;
          const aPart = parts[3];
          let alpha = 1;
          if (aPart) {
            if (aPart.endsWith('%')) {
              alpha = parseFloat(aPart) / 100;
            } else {
              alpha = parseFloat(aPart);
            }
          }
          if (isNaN(alpha)) alpha = 1;
          const rgb = oklabToRgb(l, a, b);
          return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        });
      }
      return result;
    };

    window.getComputedStyle = function (el, pseudoElt) {
      const style = originalGetComputedStyle(el, pseudoElt);
      return new Proxy(style, {
        get(target, prop, receiver) {
          if (prop === 'getPropertyValue') {
            return function(propertyName: string) {
              const val = target.getPropertyValue(propertyName);
              return replaceModernColors(val);
            };
          }
          const val = (target as any)[prop];
          if (typeof val === 'function') {
            return val.bind(target);
          }
          return typeof val === 'string' ? replaceModernColors(val) : val;
        }
      });
    };

    try {
      const html2canvasModule = await import("html2canvas");
      const html2canvas = html2canvasModule.default;
      const canvas = await html2canvas(posterEl, {
        useCORS: true,
        allowTaint: true,
        scale: 2, // 2x resolution for high quality share
        backgroundColor: "#ffffff" // Force clean light background
      });
      
      const imgData = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `${teamName.replace(/\s+/g, '_')}_Official_team_2026.png`;
      downloadLink.href = imgData;
      downloadLink.click();
      logSystemMsg("[🛰️] CAPTURE_SUCCESS: Team poster downloaded successfully.");
    } catch (err: any) {
      console.error("Capture failed:", err);
      logSystemMsg(`[🛰️] CAPTURE_FAILED: ${err.message}`);
      alert("Failed to generate image. Please try again.");
    } finally {
      // Restore getComputedStyle
      window.getComputedStyle = originalGetComputedStyle;
    }
  };

  const handleResetToOfficialRosters = () => {
    if (window.confirm("Are you sure you want to reset all team rosters to their official original blueprints? This will clear any local modifications you have made in this browser.")) {
      syncTeamsToServer(TEAMS_CONFIG);
      logSystemMsg("[🛰️] RESTORE_SUCCESSFUL: Franchise players restored to official original blueprints.");
    }
  };

  const fetchScheduleAndTeams = async () => {
    try {
      const sRes = await fetch("/api/schedule");
      if (sRes.ok) {
        const sData = await sRes.json();
        if (Array.isArray(sData) && sData.length > 0) {
          setMatchSchedule(sData);
          localStorage.setItem("mcc_match_schedule_2026", JSON.stringify(sData));
        }
      }
      const tRes = await fetch("/api/teams");
      if (tRes.ok) {
        const tData = await tRes.json();
        if (Array.isArray(tData) && tData.length > 0) {
          const formatted = tData.map((t: any) => {
            let roster = Array.isArray(t.roster) ? [...t.roster] : [];
            if (roster.length < 10) {
              while (roster.length < 10) roster.push(0);
            } else if (roster.length > 10) {
              roster = roster.slice(0, 10);
            }
            return { ...t, roster };
          });
          setTeamsData(formatted);
          localStorage.setItem("mcc_teams_rosters", JSON.stringify(formatted));
        }
      }
    } catch (err) {
      console.error("❌ ERROR FETCHING SCHEDULE/TEAMS:", err);
    }
  };
  
  // Data States (Synced dynamically via Express SQL layers)
  const [players, setPlayers] = useState<Player[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [loading, setLoading] = useState(true);

  // Database Telemetry diagnostics
  const [dbDiag, setDbDiag] = useState<any>(null);
  const [showDiagModal, setShowDiagModal] = useState(false);
  const [isDiagRefreshing, setIsDiagRefreshing] = useState(false);
  const [isForceSeeding, setIsForceSeeding] = useState(false);
  const [forceSeedStatus, setForceSeedStatus] = useState<string>("");

  const triggerForceSeeding = async () => {
    setIsForceSeeding(true);
    setForceSeedStatus("INITIATING SEED MATRIX...");
    try {
      const res = await fetch("/api/force-seed", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setForceSeedStatus(data.message || "SEEDED_OK");
        await fetchPlayersAndOwners();
        await fetchDbDiagnostics();
      } else {
        setForceSeedStatus(`MALFUNCTION: ${data.error || "Unknown Error"}`);
      }
    } catch (err: any) {
      setForceSeedStatus(`MALFUNCTION: ${err.message}`);
    } finally {
      setIsForceSeeding(false);
    }
  };

  const fetchDbDiagnostics = async () => {
    setIsDiagRefreshing(true);
    try {
      const res = await fetch("/api/db-diagnostics");
      if (res.ok) {
        const data = await res.json();
        setDbDiag(data);
      }
    } catch (err) {
      console.error("❌ DIAGNOSTICS FAILURE:", err);
    } finally {
      setIsDiagRefreshing(false);
    }
  };

  // Polling Status Indicators for Real Checkout Verification
  const [pollingStatus, setPollingStatus] = useState<'idle' | 'checking' | 'confirmed' | 'timeout' | 'error'>('idle');
  const [pollingOrderId, setPollingOrderId] = useState<string>("");
  const [assignedCode, setAssignedCode] = useState<string>("");
  const [paymentError, setPaymentError] = useState<string>("");

  // Administrative Inline Editing States
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);

  // Spider-Man Theme Web Shot Splatter Animations State
  const [webImpacts, setWebImpacts] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const triggerWebShotAt = (x: number, y: number) => {
    if (appTheme !== 'spiderman') return;
    const id = Date.now() + Math.random();
    setWebImpacts(prev => [...prev.slice(-8), { id, x, y }]);
    setTimeout(() => {
      setWebImpacts(prev => prev.filter(w => w.id !== id));
    }, 900);
  };

  // Dynamic fetcher engine for real-time ledger sync
  const fetchPlayersAndOwners = async () => {
    try {
      const pRes = await fetch("/api/players");
      if (pRes.ok) {
        const pData = await pRes.json();
        setPlayers(pData);
      }
      const oRes = await fetch("/api/owners");
      if (oRes.ok) {
        const oData = await oRes.json();
        setOwners(oData);
      }
    } catch (err) {
      console.error("❌ ERROR QUERYING RECLAY RESOURCING:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayersAndOwners();
    fetchScheduleAndTeams();
    fetchDbDiagnostics();

    // Cross-device sync polling interval
    const pollInterval = setInterval(() => {
      fetchScheduleAndTeams();
    }, 8000);

    return () => clearInterval(pollInterval);
  }, []);

  // Terminal & Static Animation State
  const [systemAlert, setSystemAlert] = useState<string>("");
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [tickerCount, setTickerCount] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerCount(prev => prev + 1);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Admin Login Protection
  const [adminPassword, setAdminPassword] = useState("");
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  // Franchise Team Logo URL for Add Owner Form
  const [newOwnLogo, setNewOwnLogo] = useState("");

  // Player Registration Fields
  const [regName, setRegName] = useState("");
  const [regAge, setRegAge] = useState<number>(20);
  const [regVillage, setRegVillage] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAadhaar, setRegAadhaar] = useState("");
  const [regJersey, setRegJersey] = useState("M");
  const [regRole, setRegRole] = useState("Batsman");
  const [regPhoto, setRegPhoto] = useState<string>("");
  const [regUtr, setRegUtr] = useState("");
  const [showRegSuccess, setShowRegSuccess] = useState(false);
  const [recentRegOrder, setRecentRegOrder] = useState<string>("");
  const [regError, setRegError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Simulated Payment Overlay Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingPaymentOrder, setPendingPaymentOrder] = useState<Player | null>(null);
  const [isProcessingTransaction, setIsProcessingTransaction] = useState(false);

  // Owners Admin inputs
  const [newOwnName, setNewOwnName] = useState("");
  const [newOwnTeam, setNewOwnTeam] = useState("");
  const [newOwnBio, setNewOwnBio] = useState("");
  const [newOwnContact, setNewOwnContact] = useState("");
  const [newOwnPhoto, setNewOwnPhoto] = useState<string>("");
  const [isOwnerDragging, setIsOwnerDragging] = useState(false);
  const [ownerUploadError, setOwnerUploadError] = useState("");

  // Search/Filters
  const [playerSearchQuery, setPlayerSearchQuery] = useState("");
  const [playerRoleFilter, setPlayerRoleFilter] = useState("ALL");

  // Admin overrides
  const [selectedOverrideId, setSelectedOverrideId] = useState<number | null>(null);
  const [overrideStatus, setOverrideStatus] = useState<'pending' | 'paid' | 'failed'>('paid');

  // Deletion confirmation state variables
  const [playerToDeleteId, setPlayerToDeleteId] = useState<number | null>(null);
  const [ownerToDeleteId, setOwnerToDeleteId] = useState<number | null>(null);

  // REAL ACTIVE MOCK PAYU Webcheckout state management
  const [simulationStep, setSimulationStep] = useState<'checkout' | 'webhook' | 'success'>('checkout');
  const [payuScreen, setPayuScreen] = useState<'methods' | 'processing'>('methods');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'phonepe' | 'google_pay' | ''>('');
  const [webhookSignatureLog, setWebhookSignatureLog] = useState<string>('');
  const [isOrderSummaryOpen, setIsOrderSummaryOpen] = useState(false);

  const handleDismissPaymentSimulation = () => {
    setShowPaymentModal(false);
    setPendingPaymentOrder(null);
    setSimulationStep('checkout');
    setPayuScreen('methods');
    setSelectedUpiApp('');
    setWebhookSignatureLog('');
    setIsOrderSummaryOpen(false);
  };

  const handleStartUPIIntentPayment = (appKey: 'phonepe' | 'google_pay') => {
    setSelectedUpiApp(appKey);
    setPayuScreen('processing');
    logSystemMsg(`[🛰️] UPI INTENT REDIRECT: Redirecting user request vector to ${appKey === 'phonepe' ? 'PhonePe' : 'Google Pay'} sandbox.`);

    setTimeout(() => {
      if (!pendingPaymentOrder) return;
      
      const rzpOrderId = pendingPaymentOrder.razorpay_order_id;
      const fakePaymentId = `pay_sim_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      
      const mockSignature = "sha256_mock_sig_hash_" + Math.random().toString(36).substr(2, 12);

      const webhookPayload = {
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: fakePaymentId,
              amount: 10000,
              currency: "INR",
              status: "captured",
              order_id: rzpOrderId,
              method: "upi",
              vpa: `${pendingPaymentOrder.phone}@upi`,
              email: "athlete@mccjuniors.in",
              contact: pendingPaymentOrder.phone,
            }
          }
        }
      };

      const logText = `[SYS INFO] TRANSACTION INGRESS DETECTED AT ${new Date().toLocaleTimeString()}
X-Razorpay-Signature: ${mockSignature}
EVENT INGRESS: payment.captured

PAYLOAD PACKET STRUCT:
${JSON.stringify(webhookPayload, null, 2)}

[SIGNATURE MATCH SUCCESS] Ready to commit changes to database.`;

      setWebhookSignatureLog(logText);
      setSimulationStep('webhook');
      logSystemMsg(`[🛰️] WEBHOOK SIMULATED: Ingress callback triggered for ${rzpOrderId}. Signature checks passed.`);
    }, 2800);
  };

  const handleFinalizeWebhookIngress = async () => {
    if (!pendingPaymentOrder) return;

    setIsProcessingTransaction(true);
    logSystemMsg("[🛰️] DB SYNCHRONIZER: Broadlisted thread writing to players schema...");

    try {
      const rzpOrderId = pendingPaymentOrder.razorpay_order_id;
      const payIdMatch = webhookSignatureLog.match(/"id": "([^"]+)"/);
      const fakePaymentId = payIdMatch ? payIdMatch[1] : `pay_sim_${Date.now()}`;

      const webhookPayload = {
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: fakePaymentId,
              amount: 10000,
              currency: "INR",
              status: "captured",
              order_id: rzpOrderId,
              method: "upi",
              vpa: `${pendingPaymentOrder.phone}@upi`,
              email: "student@mccjuniors.in",
              contact: pendingPaymentOrder.phone
            }
          }
        }
      };

      const response = await fetch("/api/razorpay-webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": "simulated_checksum_bypass"
        },
        body: JSON.stringify(webhookPayload)
      });

      if (!response.ok) {
        throw new Error("Web portal backend block rejected webhook delivery stream.");
      }

      logSystemMsg("[🛰️] RESOLVED: Athlete assigned permanent registry number.");

      // Fetch permanent allocated code
      const statusResponse = await fetch(`/api/registration-status/${rzpOrderId}`);
      if (statusResponse.ok) {
        const statusData = await statusResponse.json();
        if (statusData.player_code && statusData.player_code !== "PENDING") {
          setAssignedCode(statusData.player_code);
        } else {
          // If polling server state is slow/instant delay, calculate immediate locally matching sequence count + 1
          const activePlayersCount = players.filter(p => p.payment_status === 'paid').length;
          setAssignedCode(String(activePlayersCount + 1).padStart(3, "0"));
        }
      }

      setSimulationStep('success');
      fetchPlayersAndOwners();

    } catch (err: any) {
      console.error(err);
      logSystemMsg(`[🛰️] SYSTEM FAULT: Webhook resolution failure. ${err.message}`);
      alert(`Webhook simulation failed: ${err.message}`);
    } finally {
      setIsProcessingTransaction(false);
    }
  };

  // Trigger terminal alerts dynamically
  const logSystemMsg = (msg: string) => {
    setSystemAlert(msg);
  };

  // Generate public sport avatar placeholder on file select or mock
  const selectRandomPhoto = (name: string) => {
    // Generate a sporty or pixel profile mock depending on seed
    const index = Math.abs(name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % 10;
    const urls = [
      "https://images.unsplash.com/photo-1542103749-8ef59b94f4d3?auto=format&fit=crop&q=80&w=200", // athlete 1
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200", // athlete 2
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200", // athlete 3
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200", // athlete 4
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200", // athlete 5
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200"  // athlete 6
    ];
    return urls[index % urls.length];
  };

  // Process the uploaded file and convert to base64 for persistent preview and storage
  const processUploadedFile = (file: File) => {
    setUploadError("");
    
    // Check if it's an image
    if (!file.type.startsWith('image/')) {
      setUploadError("UNSUPPORTED FORMAT: ONLY IMAGE FILES (PNG, JPG, WEBP) ARE APPROVED.");
      logSystemMsg("UPLOAD_FAILURE: Candidate file not recognized as image.");
      return;
    }

    // Check size (5 MB limit for safety)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("FILE EXCEEDS METRIC LIMIT: CHOOSE AN IMAGE VALUE UNDER 5MB.");
      logSystemMsg("UPLOAD_FAILURE: File is oversized.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === 'string') {
        setRegPhoto(e.target.result);
        logSystemMsg("UPLOAD_SUCCESS: Registered athlete base64 photo stream.");
      }
    };
    reader.onerror = () => {
      setUploadError("TRANSMISSION ERROR: UNABLE TO DECODE BINARY STREAM.");
      logSystemMsg("UPLOAD_FAILURE: FileReader experienced error stream.");
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const processOwnerUploadedFile = (file: File) => {
    setOwnerUploadError("");
    if (!file.type.startsWith('image/')) {
      setOwnerUploadError("UNSUPPORTED FORMAT: ONLY IMAGE FILES (PNG, JPG, WEBP) ARE APPROVED.");
      logSystemMsg("OWNER_UPLOAD_FAILURE: File is not an image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setOwnerUploadError("FILE EXCEEDS METRIC LIMIT: CHOOSE AN IMAGE VALUE UNDER 5MB.");
      logSystemMsg("OWNER_UPLOAD_FAILURE: File is oversized.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === 'string') {
        setNewOwnPhoto(e.target.result);
        logSystemMsg("OWNER_UPLOAD_SUCCESS: Registered owner photo base64 data.");
      }
    };
    reader.onerror = () => {
      setOwnerUploadError("TRANSMISSION ERROR: UNABLE TO DECODE BINARY STREAM.");
      logSystemMsg("OWNER_UPLOAD_FAILURE: FileReader experienced error stream.");
    };
    reader.readAsDataURL(file);
  };

  const handleOwnerDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOwnerDragging(true);
  };

  const handleOwnerDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOwnerDragging(false);
  };

  const handleOwnerDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOwnerDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processOwnerUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleOwnerFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processOwnerUploadedFile(e.target.files[0]);
    }
  };

  // Helper inside client to load Razorpay library CDN dynamically
  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Webhook confirmation polling sequence loader
  const startPollingPaymentStatus = (orderId: string) => {
    setPollingStatus('checking');
    setPollingOrderId(orderId);
    let attempts = 0;
    const maxAttempts = 15; // Represents ~30s timeout

    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await fetch(`/api/registration-status/${orderId}`);
        if (res.ok) {
          const data = await res.json();
          if (data.status === 'paid') {
            clearInterval(interval);
            setPollingStatus('confirmed');
            setAssignedCode(data.player_code || "000");

            // Empty registration form
            setRegName("");
            setRegPhone("");
            setRegAadhaar("");
            setRegPhoto("");

            logSystemMsg(`VERIFIED_PAID: Athlete successfully licensed with player code #${data.player_code}.`);
            fetchPlayersAndOwners();
            return;
          }
        }
      } catch (err) {
        console.error("Poller error:", err);
      }

      if (attempts >= maxAttempts) {
        clearInterval(interval);
        setPollingStatus('timeout');
        logSystemMsg("POLLING_TIMEOUT: Order verification timed out. Roster draft will auto-sync upon webhook arrival.");
      }
    }, 2000);
  };

  // ==============================================================================
  // PROCESS PLAYER FORM REGISTRATION SUBMIT
  // ==============================================================================
  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError("");
    setPaymentError("");

    if (!regName.trim()) {
      setRegError("Candidate legal name must be filed.");
      logSystemMsg("ERROR_01: Candidate name is empty.");
      return;
    }
    if (!regPhone.trim() || regPhone.length < 10) {
      setRegError("Provide a valid active 10-digit Phone Number.");
      logSystemMsg("ERROR_02: Invalid contact number format.");
      return;
    }
    if (!regAadhaar.trim() || regAadhaar.length !== 12 || !/^\d+$/.test(regAadhaar)) {
      setRegError("Aadhaar Card number must be explicitly 12 digits.");
      logSystemMsg("ERROR_03: Aadhaar biometric length fail.");
      return;
    }

    if (!regUtr.trim() || regUtr.trim().length < 6) {
      setRegError("Provide a valid UPI Transaction Reference ID (UTR / Ref No) of at least 6 digits.");
      logSystemMsg("ERROR_04: Missing or invalid UTR reference.");
      return;
    }

    try {
      const finalPhoto = regPhoto || selectRandomPhoto(regName);

      // Trigger server-side Order creation with manual UPI/UTR
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          age: Number(regAge),
          village: regVillage.trim(),
          phone: regPhone.trim(),
          aadhaar: regAadhaar.trim(),
          jersey_size: regJersey,
          photo_url: finalPhoto,
          role: regRole,
          utr: regUtr.trim()
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        setRegError(errorData.error || "GATEWAY_ERROR: Order rejection.");
        return;
      }

      const orderData = await response.json();
      const { order_id } = orderData;
      setRecentRegOrder(order_id);
      setShowRegSuccess(true);
      logSystemMsg(`[🛰️] UPI REGISTRATION SUBMITTED: tracking ID: ${order_id}, status: awaiting_approval, UTR: ${regUtr.trim()}`);

      // Reset form variables
      setRegName("");
      setRegPhone("");
      setRegAadhaar("");
      setRegPhoto("");
      setRegUtr("");
      
      // Update players list
      fetchPlayersAndOwners();
    } catch (err: any) {
      console.error(err);
      setRegError(`Verification failed: ${err.message}`);
    }
  };

  const handleApprovePlayer = async (id: number) => {
    logSystemMsg(`APPROVAL_DISPATCH: Verifying UPI transaction for Player ID: ${id}`);
    try {
      const response = await fetch(`/api/approve-player/${id}`, {
        method: "POST",
        headers: {
          "x-admin-password": adminPassword,
        }
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to approve player");
      }
      logSystemMsg(`[✓] SUCCESS: Player ID ${id} approved successfully.`);
      fetchPlayersAndOwners(); // Refresh lists
    } catch (err: any) {
      alert(`Approval Error: ${err.message}`);
      logSystemMsg(`APPROVAL_ERROR: ${err.message}`);
    }
  };

  const handleRejectPlayer = async (id: number) => {
    logSystemMsg(`REJECTION_DISPATCH: Declining UPI transaction for Player ID: ${id}`);
    try {
      const response = await fetch(`/api/reject-player/${id}`, {
        method: "POST",
        headers: {
          "x-admin-password": adminPassword,
        }
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to reject player");
      }
      logSystemMsg(`[✗] SUCCESS: Player ID ${id} rejected successfully.`);
      fetchPlayersAndOwners(); // Refresh lists
    } catch (err: any) {
      alert(`Rejection Error: ${err.message}`);
      logSystemMsg(`REJECTION_ERROR: ${err.message}`);
    }
  };

  // Administrative player corrections
  const handleUpdatePlayerAttributes = async (playerObj: Player) => {
    try {
      const response = await fetch(`/api/players/${playerObj.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify(playerObj),
      });

      if (!response.ok) {
        const err = await response.json();
        alert(`Correction failed: ${err.error || 'Server rejected request.'}`);
        return;
      }

      const correctedObj = await response.json();
      setPlayers(prev => prev.map(p => p.id === correctedObj.id ? correctedObj : p));
      setEditingPlayer(null);
      logSystemMsg(`CORRECTED_REGISTRY: Restored attributes of athlete #${correctedObj.player_code}.`);
    } catch (err: any) {
      alert(`Correction transmission error: ${err.message}`);
    }
  };

  // Administrative owner updates
  const handleUpdateOwnerAttributes = async (ownerObj: Owner) => {
    try {
      const response = await fetch(`/api/owners/${ownerObj.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify(ownerObj),
      });

      if (!response.ok) {
        const err = await response.json();
        alert(`Correction failed: ${err.error || 'Server rejected request.'}`);
        return;
      }

      const correctedObj = await response.json();
      setOwners(prev => prev.map(o => o.id === correctedObj.id ? correctedObj : o));
      setEditingOwner(null);
      logSystemMsg(`CORRECTED_OWNER: Restored franchise team attributes for ${correctedObj.team_name}.`);
    } catch (err: any) {
      alert(`Correction transmission error: ${err.message}`);
    }
  };

  // Delete Player (Admin Cap)
  const handleDeletePlayer = (id: number) => {
    setPlayerToDeleteId(id);
  };

  const executeDeletePlayer = async (id: number) => {
    try {
      const response = await fetch(`/api/players/${id}`, {
        method: "DELETE",
        headers: { "x-admin-password": adminPassword },
      });

      if (!response.ok) {
        const err = await response.json();
        alert(`Deletion denied: ${err.error || "unauthorized"}`);
        return;
      }

      setPlayers(prev => prev.filter(p => p.id !== id));
      logSystemMsg(`RECORD_DELETED: Removed player key node [ID: ${id}]`);
      setPlayerToDeleteId(null);
    } catch (err: any) {
      alert(`Deletion trigger fail: ${err.message}`);
    }
  };

  // Override status
  const handleApplyOverride = async () => {
    if (selectedOverrideId === null) return;
    const targetPlayer = players.find(p => p.id === selectedOverrideId);
    if (!targetPlayer) return;

    try {
      let updatedCode = targetPlayer.player_code;
      if (overrideStatus === 'paid' && (!targetPlayer.player_code || targetPlayer.player_code === 'PENDING' || targetPlayer.player_code === 'TBD')) {
        const paidPlayers = players.filter(pl => pl.payment_status === 'paid' && pl.player_code !== 'PENDING' && pl.player_code !== 'TBD');
        const numericCodes = paidPlayers.map(pl => parseInt(pl.player_code, 10)).filter(n => !isNaN(n));
        const nextNum = numericCodes.length > 0 ? Math.max(...numericCodes) + 1 : 1;
        updatedCode = String(nextNum).padStart(3, '0');
      }

      const response = await fetch(`/api/players/${selectedOverrideId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          ...targetPlayer,
          payment_status: overrideStatus,
          player_code: updatedCode,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        alert(`Override failed: ${err.error || 'Server rejected request'}`);
        return;
      }

      const updatedObj = await response.json();
      setPlayers(prev => prev.map(p => p.id === selectedOverrideId ? updatedObj : p));
      setSelectedOverrideId(null);
      logSystemMsg("OVERRIDE_EXECUTED: Operator override manually re-arranged player states.");
    } catch (err: any) {
      alert(`Override trigger fail: ${err.message}`);
    }
  };

  // Add Owner
  const handleAddOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOwnName.trim() || !newOwnTeam.trim()) {
      alert("Name and Team Name are required profile fields.");
      return;
    }
    const portraitPhoto = newOwnPhoto.trim() || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200";
    const finalPhoto = `${portraitPhoto}||${newOwnLogo.trim()}`;

    try {
      const response = await fetch("/api/owners", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": adminPassword,
        },
        body: JSON.stringify({
          name: newOwnName.trim(),
          team_name: newOwnTeam.trim(),
          photo_url: finalPhoto,
          contact_info: newOwnContact.trim(),
          bio: newOwnBio.trim()
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        alert(`Server rejected insertion: ${err.error || 'Check authentication.'}`);
        return;
      }

      const createdObj = await response.json();
      setOwners(prev => [...prev, createdObj]);
      setNewOwnName("");
      setNewOwnTeam("");
      setNewOwnBio("");
      setNewOwnContact("");
      setNewOwnPhoto("");
      setNewOwnLogo("");
      logSystemMsg(`OWNER_CREATED: Allocated new team franchise node [${createdObj.team_name}].`);
    } catch (err: any) {
      alert(`Owner insertion error: ${err.message}`);
    }
  };

  const handleDeleteOwner = (id: number) => {
    setOwnerToDeleteId(id);
  };

  const executeDeleteOwner = async (id: number) => {
    try {
      const response = await fetch(`/api/owners/${id}`, {
        method: "DELETE",
        headers: { "x-admin-password": adminPassword },
      });

      if (!response.ok) {
        const err = await response.json();
        alert(`Delete failed: ${err.error || 'Server refused operations'}`);
        return;
      }

      setOwners(prev => prev.filter(o => o.id !== id));
      logSystemMsg(`OWNER_REMOVED: Severed node [ID: ${id}]`);
      setOwnerToDeleteId(null);
    } catch (err: any) {
      alert(`FRANCHISE delete failed: ${err.message}`);
    }
  };

  // CSV Mock Export Array
  const exportToCSVMock = () => {
    const headers = "id,player_code,name,age,village,phone,aadhaar,jersey_size,role,payment_status\n";
    const rows = players.map(p => `${p.id},${p.player_code},"${p.name}",${p.age},"${p.village}","${p.phone}","${p.aadhaar}","${p.jersey_size}","${p.role || 'N/A'}","${p.payment_status}"`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'mcc_bandhavya_trophy_players.csv');
    a.click();
    logSystemMsg("EXPORT_MASTER: File system emitted compiled CSV successfully.");
  };

  return (
    <div 
      onClick={(e) => {
        // Trigger web shoot splatter on direct background clicks in Spiderman mode
        if (appTheme === 'spiderman') {
          const target = e.target as HTMLElement;
          if (target.tagName === 'DIV' || target.tagName === 'BODY' || target.tagName === 'MAIN') {
            triggerWebShotAt(e.clientX, e.clientY);
          }
        }
      }}
      className={`min-h-screen p-4 md:p-6 lg:p-8 flex flex-col justify-between font-sans transition-colors duration-400 ${
      appTheme === 'spiderman' ? 'bg-[#080d1a] text-slate-100 spidey-web-overlay selection:bg-[#E53935] selection:text-white' : 'bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white'
    }`}>
      {/* Spider-Man Full Cinematic Swinging Entrance Reveal Animation */}
      {webShootAnim && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center bg-[#030712]/90 backdrop-blur-md transition-all overflow-hidden">
          {/* Background Web Rays & Radial Glow */}
          <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
            <svg width="100%" height="100%" viewBox="0 0 800 800" className="animate-web-spin">
              <polygon points="400,50 650,150 750,400 650,650 400,750 150,650 50,400 150,150" fill="none" stroke="#FF1744" strokeWidth="2" />
              <polygon points="400,120 580,200 680,400 580,600 400,680 220,600 120,400 220,200" fill="none" stroke="#00F0FF" strokeWidth="1.5" />
              <polygon points="400,200 500,250 600,400 500,550 400,600 300,550 200,400 300,250" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
              <line x1="400" y1="0" x2="400" y2="800" stroke="#FF1744" strokeWidth="2" />
              <line x1="0" y1="400" x2="800" y2="400" stroke="#FF1744" strokeWidth="2" />
              <line x1="120" y1="120" x2="680" y2="680" stroke="#00F0FF" strokeWidth="1.5" />
              <line x1="680" y1="120" x2="120" y2="680" stroke="#00F0FF" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Web Lines Shooting across screen */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <line x1="0" y1="0" x2="50%" y2="50%" stroke="#FFFFFF" strokeWidth="3" className="animate-web-line-shoot" />
            <line x1="100%" y1="0" x2="50%" y2="50%" stroke="#FFFFFF" strokeWidth="3" className="animate-web-line-shoot" />
            <line x1="0" y1="100%" x2="50%" y2="50%" stroke="#FF1744" strokeWidth="2" className="animate-web-line-shoot" />
            <line x1="100%" y1="100%" x2="50%" y2="50%" stroke="#FF1744" strokeWidth="2" className="animate-web-line-shoot" />
          </svg>

          {/* Central Container: Spider-Man Swinging Down */}
          <div className="relative flex flex-col items-center justify-center z-10">
            {/* Hanging Web Line from Top */}
            <div className="absolute -top-96 w-1 h-96 bg-gradient-to-b from-white via-[#FF1744] to-[#E53935] shadow-[0_0_15px_#FF1744]"></div>

            {/* Spider-Man Hero Character SVG swinging down */}
            <div className="animate-spidey-swing relative flex flex-col items-center">
              {/* Spider Sense Lightning Arcs around head */}
              <div className="absolute -top-10 flex items-center justify-center gap-3 animate-spider-sense">
                <span className="text-yellow-400 font-mono font-black text-2xl drop-shadow-[0_0_10px_#FFD54F]">⚡</span>
                <span className="text-[#FF1744] font-mono font-black text-xs px-2.5 py-0.5 rounded-full bg-black/90 border border-[#FF1744] uppercase tracking-widest shadow-lg">
                  SPIDER-SENSE TINGLING!
                </span>
                <span className="text-yellow-400 font-mono font-black text-2xl drop-shadow-[0_0_10px_#FFD54F]">⚡</span>
              </div>

              {/* Full Detailed Spider-Man Figure */}
              <svg width="220" height="260" viewBox="0 0 200 240" className="drop-shadow-[0_0_35px_rgba(255,23,68,0.95)]">
                {/* Legs */}
                <path d="M70,160 L40,220 L20,225" stroke="#1A237E" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M130,160 L160,220 L180,225" stroke="#1A237E" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {/* Red Boots */}
                <path d="M40,220 L20,225" stroke="#E53935" strokeWidth="24" strokeLinecap="round" fill="none" />
                <path d="M160,220 L180,225" stroke="#E53935" strokeWidth="24" strokeLinecap="round" fill="none" />
                {/* Blue Thighs */}
                <path d="M85,130 L70,160 M115,130 L130,160" stroke="#1A237E" strokeWidth="24" strokeLinecap="round" fill="none" />
                {/* Chest & Torso */}
                <path d="M60,85 C60,65 140,65 140,85 L130,140 C130,150 70,150 70,140 Z" fill="#E53935" stroke="#101828" strokeWidth="3" />
                {/* Blue Torso Sides */}
                <path d="M60,95 Q75,115 70,140" fill="none" stroke="#1A237E" strokeWidth="16" />
                <path d="M140,95 Q125,115 130,140" fill="none" stroke="#1A237E" strokeWidth="16" />
                {/* Black Spider Chest Emblem */}
                <path d="M100,95 L92,105 L100,120 L108,105 Z" fill="#101828" />
                <path d="M100,105 L75,90 M100,105 L125,90 M100,110 L72,110 M100,110 L128,110 M100,115 L78,128 M100,115 L122,128" stroke="#101828" strokeWidth="2.5" strokeLinecap="round" />
                {/* Arms Extending for Web Shoot */}
                <path d="M65,85 L20,100 L5,90" stroke="#E53935" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                <path d="M135,85 L180,100 L195,90" stroke="#E53935" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                {/* Web Shooters on Wrists */}
                <circle cx="20" cy="100" r="8" fill="#101828" stroke="#00F0FF" strokeWidth="2" />
                <circle cx="180" cy="100" r="8" fill="#101828" stroke="#00F0FF" strokeWidth="2" />
                {/* Spider-Man Head */}
                <path d="M100,20 C70,20 60,45 60,68 C60,90 80,100 100,100 C120,100 140,90 140,68 C140,45 130,20 100,20 Z" fill="#E53935" stroke="#101828" strokeWidth="3.5" />
                {/* Head Webbing Lines */}
                <path d="M100,20 L100,100 M60,68 L140,68 M70,40 L130,88 M70,88 L130,40" stroke="#101828" strokeWidth="1.5" opacity="0.5" />
                {/* Eye Lenses */}
                <path d="M72,55 C80,42 94,52 96,72 C85,75 72,70 72,55 Z" fill="#FFFFFF" stroke="#101828" strokeWidth="4" />
                <path d="M128,55 C120,42 106,52 104,72 C115,75 128,70 128,55 Z" fill="#FFFFFF" stroke="#101828" strokeWidth="4" />
              </svg>

              {/* Dynamic Comic Sound FX Badge */}
              <div className="animate-comic-pop mt-2 flex flex-col items-center">
                <div className="bg-gradient-to-r from-[#FF1744] via-[#E53935] to-[#1A237E] text-white px-6 py-2 rounded-2xl border-2 border-white shadow-[0_0_30px_#FF1744] transform -rotate-3 flex items-center gap-2">
                  <span className="text-2xl font-black font-mono">THWIP!</span>
                  <span className="text-xl">🕸️</span>
                  <span className="font-display font-black text-sm tracking-wider uppercase">SPIDER-MAN ARRIVES!</span>
                </div>
                <p className="text-xs font-mono font-bold text-[#00F0FF] mt-2 tracking-widest bg-black/90 px-4 py-1 rounded-full border border-[#00F0FF]/50 shadow-md">
                  MCC BANDHAVYA TROPHY 2026 // SPIDER-VERSE ACTIVATED
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================================
          SPIDER-MAN THEME SPECIAL ANIMATIONS & OVERLAYS
         ============================================================================== */}
      {appTheme === 'spiderman' && (
        <>
          {/* 1. HANGING SPIDERMAN FROM TOP OF VIEWPORT */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              triggerWebShotAt(e.clientX, e.clientY);
              logSystemMsg("[🕸️] SPIDERMAN_ACTION: Web string thwip deployed!");
            }}
            className="fixed top-0 right-10 md:right-32 z-40 cursor-pointer group animate-spidey-drop animate-spidey-hang"
            title="Click Spiderman to shoot web!"
          >
            {/* Glowing Web Thread hanging down */}
            <div className="w-0.5 h-32 md:h-44 bg-gradient-to-b from-white via-red-400 to-[#E53935] mx-auto shadow-[0_0_8px_rgba(255,23,68,0.9)]"></div>
            
            {/* Upside down Spiderman figure */}
            <div className="relative -mt-1 flex flex-col items-center">
              <div className="relative transform hover:scale-115 transition-transform">
                <svg width="65" height="75" viewBox="0 0 100 120" className="drop-shadow-[0_0_15px_rgba(229,57,53,0.95)]">
                  {/* Head upside down */}
                  <path d="M50,110 C30,110 20,85 20,65 C20,45 35,35 50,35 C65,35 80,45 80,65 C80,85 70,110 50,110 Z" fill="#E53935" stroke="#1A237E" strokeWidth="3" />
                  {/* Web Suit Line Patterns */}
                  <path d="M50,35 L50,110 M20,65 L80,65 M28,48 L72,82 M28,82 L72,48" stroke="#101828" strokeWidth="1.5" opacity="0.6" />
                  {/* White Spidey Eyes */}
                  <path d="M32,70 C36,60 46,65 48,78 C40,80 32,75 32,70 Z" fill="#FFFFFF" stroke="#101828" strokeWidth="2.5" />
                  <path d="M68,70 C64,60 54,65 52,78 C60,80 68,75 68,70 Z" fill="#FFFFFF" stroke="#101828" strokeWidth="2.5" />
                  {/* Arms holding web string */}
                  <path d="M35,35 L20,10 L30,5 M65,35 L80,10 L70,5" stroke="#E53935" strokeWidth="7" strokeLinecap="round" fill="none" />
                  <path d="M35,35 L20,10 M65,35 L80,10" stroke="#1A237E" strokeWidth="3" strokeLinecap="round" fill="none" />
                </svg>
                
                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-[#FF1744] text-white text-[9.5px] font-mono font-black px-2.5 py-0.5 rounded-full whitespace-nowrap shadow-lg border border-white/40 opacity-90 group-hover:opacity-100 transition-opacity animate-pulse">
                  THWIP! 🕸️
                </span>
              </div>
            </div>
          </div>

          {/* 2. CRAWLING SPIDERS AROUND THE PAGE */}
          {/* Crawler Spider 1: Top / Left Sidebar path */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              triggerWebShotAt(e.clientX, e.clientY);
            }}
            className="fixed z-30 pointer-events-auto cursor-pointer animate-spider-crawl-1 hover:scale-125 transition-transform"
            title="Click Spider to shoot web!"
          >
            <svg width="34" height="34" viewBox="0 0 100 100" className="drop-shadow-[0_0_10px_rgba(255,23,68,0.95)]">
              <circle cx="50" cy="50" r="16" fill="#101828" stroke="#FF1744" strokeWidth="3" />
              <circle cx="50" cy="32" r="10" fill="#E53935" stroke="#FF1744" strokeWidth="2" />
              <circle cx="46" cy="28" r="2.5" fill="#FFFFFF" />
              <circle cx="54" cy="28" r="2.5" fill="#FFFFFF" />
              <path d="M36,45 Q15,30 10,40 M34,50 Q10,50 8,60 M36,55 Q12,70 14,80 M38,60 Q20,85 28,92" stroke="#E53935" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M64,45 Q85,30 90,40 M66,50 Q90,50 92,60 M64,55 Q88,70 86,80 M62,60 Q80,85 72,92" stroke="#E53935" strokeWidth="4" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          {/* Crawler Spider 2: Bottom / Right path */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              triggerWebShotAt(e.clientX, e.clientY);
            }}
            className="fixed z-30 pointer-events-auto cursor-pointer animate-spider-crawl-2 hover:scale-125 transition-transform"
            title="Click Spider to shoot web!"
          >
            <svg width="40" height="40" viewBox="0 0 100 100" className="drop-shadow-[0_0_12px_rgba(26,35,126,0.95)]">
              <circle cx="50" cy="50" r="18" fill="#E53935" stroke="#1A237E" strokeWidth="3" />
              <circle cx="50" cy="30" r="12" fill="#1A237E" stroke="#FF1744" strokeWidth="2" />
              <circle cx="45" cy="26" r="3" fill="#00F0FF" />
              <circle cx="55" cy="26" r="3" fill="#00F0FF" />
              <path d="M34,45 Q12,25 8,35 M32,52 Q8,50 6,62 M34,58 Q10,75 12,85 M36,62 Q18,90 26,96" stroke="#1A237E" strokeWidth="4.5" strokeLinecap="round" fill="none" />
              <path d="M66,45 Q88,25 92,35 M68,52 Q92,50 94,62 M66,58 Q90,75 88,85 M64,62 Q82,90 74,96" stroke="#1A237E" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          {/* Crawler Spider 3: Diagonal crawler */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              triggerWebShotAt(e.clientX, e.clientY);
            }}
            className="fixed z-20 pointer-events-auto cursor-pointer animate-spider-crawl-diagonal hover:scale-125 transition-transform"
            title="Click Spider to shoot web!"
          >
            <svg width="30" height="30" viewBox="0 0 100 100" className="drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]">
              <circle cx="50" cy="50" r="15" fill="#FF1744" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="50" cy="34" r="9" fill="#101828" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="46" cy="30" r="2" fill="#FFFFFF" />
              <circle cx="54" cy="30" r="2" fill="#FFFFFF" />
              <path d="M36,45 Q15,30 10,40 M34,50 Q10,50 8,60 M36,55 Q12,70 14,80 M38,60 Q20,85 28,92" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <path d="M64,45 Q85,30 90,40 M66,50 Q90,50 92,60 M64,55 Q88,70 86,80 M62,60 Q80,85 72,92" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            </svg>
          </div>

          {/* 3. DYNAMIC WEB SHOT IMPACT BURSTS */}
          {webImpacts.map(impact => (
            <div 
              key={impact.id}
              style={{ left: impact.x - 160, top: impact.y - 160 }}
              className="fixed pointer-events-none z-50 animate-web-shot-impact"
            >
              <svg width="320" height="320" viewBox="0 0 200 200" className="drop-shadow-[0_0_20px_rgba(255,23,68,0.95)]">
                {/* Concentric Spider Webs */}
                <polygon points="100,20 156,43 180,100 156,156 100,180 43,156 20,100 43,43" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.95" />
                <polygon points="100,45 138,61 155,100 138,138 100,155 61,138 45,100 61,61" fill="none" stroke="#FF1744" strokeWidth="2" opacity="0.85" />
                <polygon points="100,70 121,80 130,100 121,120 100,130 80,120 70,100 80,80" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.75" />
                {/* Web Radial Spokes */}
                <line x1="100" y1="10" x2="100" y2="190" stroke="#FFFFFF" strokeWidth="2.5" />
                <line x1="10" y1="100" x2="190" y2="100" stroke="#FFFFFF" strokeWidth="2.5" />
                <line x1="36" y1="36" x2="164" y2="164" stroke="#FF1744" strokeWidth="2.5" />
                <line x1="164" y1="36" x2="36" y2="164" stroke="#FF1744" strokeWidth="2.5" />
                {/* Core Impact Node */}
                <circle cx="100" cy="100" r="14" fill="#E53935" stroke="#FFFFFF" strokeWidth="2.5" />
              </svg>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono font-black text-xs text-white bg-[#101828] px-2.5 py-1 rounded-full border border-[#FF1744] shadow-lg uppercase tracking-wider">
                THWIP! 🕸️
              </div>
            </div>
          ))}

          {/* 4. FLOATING ACTION WEB SHOOTER BUTTON */}
          <div className="fixed bottom-6 right-6 z-40">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                // Shoot a barrage of 5 webs across the page
                const points = [
                  { x: window.innerWidth * 0.25, y: window.innerHeight * 0.3 },
                  { x: window.innerWidth * 0.75, y: window.innerHeight * 0.35 },
                  { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 },
                  { x: window.innerWidth * 0.3, y: window.innerHeight * 0.7 },
                  { x: window.innerWidth * 0.7, y: window.innerHeight * 0.75 }
                ];
                points.forEach((pt, idx) => {
                  setTimeout(() => triggerWebShotAt(pt.x, pt.y), idx * 100);
                });
                logSystemMsg("[🕸️] WEB_BARRAGE: 5-way web shot fired!");
              }}
              className="bg-gradient-to-r from-[#E53935] via-[#FF1744] to-[#1A237E] text-white border-2 border-[#FF1744] hover:border-white font-mono font-black text-xs px-4 py-3 rounded-2xl shadow-[0_0_20px_rgba(229,57,53,0.8)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer select-none"
            >
              <span className="text-xl animate-bounce">🕸️</span>
              <span>THWIP! SHOOT WEBS</span>
            </button>
          </div>
        </>
      )}

      {/* CRT Scanline overlay integrated for retro-futurist design overlay */}
      <div className="crt-scroller"></div>

      <div className="max-w-7xl mx-auto w-full flex-grow flex flex-col">
        {/* ==============================================================================
            HEADER BRAND BANNER (BOLD TYPOGRAPHY AESTHETIC - IPL & KARNATAKA HERITAGE OR SPIDER-MAN)
           ============================================================================== */}
        <header className={`${
          appTheme === 'spiderman' 
            ? 'bg-gradient-to-r from-[#0A1128] via-[#8E0000] to-[#1A237E] border-b-4 border-[#E53935] shadow-red-900/20' 
            : 'bg-gradient-to-r from-[#101828] via-[#1E293B] to-[#0F172A] border-b-4 border-[#C89B3C]'
        } p-8 relative overflow-hidden rounded-2xl mb-8 shadow-xl transition-all duration-300`}>
          <div className="absolute right-4 top-4 flex flex-wrap items-center gap-3 select-none z-10">
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-mono tracking-widest text-slate-300 uppercase">
              <span className={`w-2 h-2 rounded-full animate-pulse ${appTheme === 'spiderman' ? 'bg-[#FF1744]' : 'bg-emerald-500'}`}></span>
              <span>OFFICIAL TOURNAMENT PORTAL</span>
            </div>

            {/* THEME TOGGLE BUTTON IN HEADER */}
            <div className="flex items-center p-1 bg-[#0A1128]/80 backdrop-blur-md rounded-xl border border-white/20 shadow-lg">
              <button
                type="button"
                onClick={() => toggleTheme('heritage')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  appTheme === 'heritage'
                    ? 'bg-[#C89B3C] text-[#101828] shadow-md scale-105'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>🏆</span>
                <span>HERITAGE</span>
              </button>
              <button
                type="button"
                onClick={() => toggleTheme('spiderman')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  appTheme === 'spiderman'
                    ? 'bg-[#E53935] text-white shadow-md ring-2 ring-[#FF1744] scale-105'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>🕷️</span>
                <span>SPIDER-MAN</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-8 md:mt-0">
            <div>
              <h2 className={`font-bold text-xs tracking-[0.3em] uppercase mb-1 ${appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]'}`}>
                {appTheme === 'spiderman' ? '🕷️ MCC JUNIORS MARVEL SPECIAL' : 'MCC Juniors Presents'}
              </h2>
              <h1 className="text-white font-display font-black text-3xl md:text-5xl leading-none uppercase tracking-tight flex items-center gap-2">
                <span className={appTheme === 'spiderman' ? 'text-[#E53935] drop-shadow-[0_0_12px_rgba(229,57,53,0.6)]' : 'text-[#C89B3C]'}>
                  ಬಾಂಧವ್ಯ ಟ್ರೋಫಿ 2026
                </span>
              </h1>
              <h3 className="text-slate-300 font-sans text-lg tracking-wide mt-2">
                1st Year Bandhavya Trophy: Season 1
              </h3>
            </div>
            <div className="text-left md:text-right shrink-0">
              <div className={`text-xs font-bold inline-block px-3.5 py-1.5 mb-2 rounded-lg font-sans tracking-wide shadow-sm ${
                appTheme === 'spiderman' ? 'bg-[#E53935] text-white' : 'bg-[#C89B3C] text-[#101828]'
              }`}>
                08/08/2026 - 09/08/2026
              </div>
              <p className="text-slate-300 text-sm font-semibold uppercase tracking-wider">
                chapparadakallu ground, devanahalli
              </p>
            </div>
          </div>
        </header>

        {/* Ticker alert bar */}
        {systemAlert && (
          <div className="bg-[#101828] text-white font-mono text-xs p-3.5 mb-6 rounded-xl border border-slate-800 flex justify-between items-center overflow-hidden shadow-sm">
            <div className="flex items-center space-x-2 truncate">
              <span className={`${appTheme === 'spiderman' ? 'bg-[#E53935] text-white' : 'bg-[#C89B3C] text-[#101828]'} px-2.5 py-0.5 text-[10px] font-bold uppercase shrink-0 rounded-md`}>
                NOTICE
              </span>
              <span className="truncate text-slate-200 uppercase tracking-wide">
                {systemAlert}
              </span>
            </div>
            <div className="hidden md:flex space-x-6 text-[10px] text-slate-400 uppercase select-none font-mono">
              <span>TCK_REF: {tickerCount}</span>
              <span>SYSTEM_TIME: 2026-06-19 09:41:40</span>
            </div>
          </div>
        )}

        {/* ==============================================================================
            TOP HERO STATS WIDGETS BAR
           ============================================================================== */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className={`${appTheme === 'spiderman' ? 'bg-[#0F172A] border-t-4 border-[#E53935] border-x border-b border-[#E53935]/40 text-white spidey-card-hover animate-spidey-bounce' : 'bg-white border-t-4 border-[#C89B3C] border-x border-b border-slate-200 text-[#101828]'} p-5 shadow-sm rounded-2xl transition-all hover:-translate-y-0.5 relative overflow-hidden`}>
            {appTheme === 'spiderman' && <span className="absolute top-2 right-2 text-xs">🕸️</span>}
            <p className={`text-[10px] uppercase font-black tracking-wider ${appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-slate-500'}`}>Slots Left // ಉಳಿದಿರುವ ಸ್ಥಾನಗಳು</p>
            <h4 className={`text-3xl font-display font-black mt-1 ${appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]'}`}>
              {Math.max(0, 120 - players.filter(p => p.payment_status === 'paid').length)} / 120
            </h4>
          </div>
          <div className={`${appTheme === 'spiderman' ? 'bg-[#0F172A] border-t-4 border-[#E53935] border-x border-b border-[#E53935]/40 text-white spidey-card-hover animate-spidey-bounce' : 'bg-white border-t-4 border-[#C89B3C] border-x border-b border-slate-200 text-[#101828]'} p-5 shadow-sm rounded-2xl transition-all hover:-translate-y-0.5 relative overflow-hidden`}>
            {appTheme === 'spiderman' && <span className="absolute top-2 right-2 text-xs">🕷️</span>}
            <p className={`text-[10px] uppercase font-black tracking-wider ${appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-slate-500'}`}>Team Owners // ಸಕ್ರಿಯ ಮಾಲೀಕರು</p>
            <h4 className={`text-3xl font-display font-black mt-1 ${appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]'}`}>
              {String(owners.length).padStart(2, '0')} / 12
            </h4>
          </div>
          <div className={`${appTheme === 'spiderman' ? 'bg-[#0F172A] border-t-4 border-[#1A237E] border-x border-b border-[#1A237E]/60 text-white spidey-card-hover animate-spidey-bounce' : 'bg-white border-t-4 border-[#101828] border-x border-b border-slate-200 text-[#101828]'} p-5 shadow-sm rounded-2xl transition-all hover:-translate-y-0.5 relative overflow-hidden`}>
            {appTheme === 'spiderman' && <span className="absolute top-2 right-2 text-xs">🕸️</span>}
            <p className={`text-[10px] uppercase font-black tracking-wider ${appTheme === 'spiderman' ? 'text-blue-400' : 'text-slate-500'}`}>Confirmed Players // ಒಟ್ಟು ಆಟಗಾರರು</p>
            <h4 className={`text-3xl font-display font-black mt-1 ${appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]'}`}>
              {players.filter(p => p.payment_status === 'paid').length} Approved
            </h4>
          </div>
          <div className={`${appTheme === 'spiderman' ? 'bg-[#0F172A] border-t-4 border-[#FF1744] border-x border-b border-[#FF1744]/40 text-white spidey-card-hover animate-spidey-bounce' : 'bg-white border-t-4 border-emerald-600 border-x border-b border-slate-200 text-[#101828]'} p-5 shadow-sm rounded-2xl transition-all hover:-translate-y-0.5 relative overflow-hidden`}>
            {appTheme === 'spiderman' && <span className="absolute top-2 right-2 text-xs">🏆</span>}
            <p className={`text-[10px] uppercase font-black tracking-wider ${appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-slate-500'}`}>Prize Pool // ಒಟ್ಟು ಬಹುಮಾನ</p>
            <h4 className={`text-3xl font-display font-black mt-1 ${appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-emerald-600'}`}>
              ₹75,000
            </h4>
          </div>
        </div>

        {/* ==============================================================================
            PRIMARY GRID WORKSPACE (NAV BAR + VIEWS CONTAINERS)
           ============================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start flex-grow">
          
          {/* NAVIGATION SIDE PANEL */}
          <nav className={`p-6 flex flex-col space-y-3 border rounded-2xl shadow-xl uppercase text-slate-100 font-sans transition-all duration-300 ${
            appTheme === 'spiderman'
              ? 'bg-gradient-to-b from-[#0A1128] via-[#1A237E] to-[#0A0E17] border-[#E53935]/40'
              : 'bg-gradient-to-b from-[#101828] to-[#1E293B] border-slate-800'
          }`}>
            <div className="mb-4">
              <div className={`p-4 text-center font-display font-black rounded-xl flex flex-col shadow-md transition-all ${
                appTheme === 'spiderman'
                  ? 'bg-gradient-to-r from-[#E53935] to-[#B71C1C] text-white border border-[#FF1744]/40'
                  : 'bg-gradient-to-r from-[#C89B3C] to-[#E2B857] text-[#101828]'
              }`}>
                <span className="text-xs leading-none tracking-widest font-bold opacity-90">
                  {appTheme === 'spiderman' ? '🕷️ SPIDER-MAN MODE' : 'MCC JUNIORS'}
                </span>
                <span className="text-lg leading-none tracking-tight mt-1 font-extrabold uppercase">
                  BANDHAVYA TROPHY 2026
                </span>
              </div>
            </div>

            <div className="text-[10px] border-b border-slate-800 pb-2 mb-3 text-slate-400 tracking-widest font-bold flex items-center justify-between">
              <span>TOURNAMENT NAVIGATION</span>
              {appTheme === 'spiderman' && <span className="text-[#FF1744]">🕷️</span>}
            </div>

            <button
              onClick={() => setActiveTab('home')}
              className={`text-left px-4 py-3 rounded-xl transition-all flex items-center space-x-3 cursor-pointer text-sm ${
                activeTab === 'home' 
                  ? appTheme === 'spiderman'
                    ? 'bg-[#E53935] text-white font-bold shadow-md shadow-[#E53935]/30 -translate-y-0.5'
                    : 'bg-[#C89B3C] text-[#101828] font-bold shadow-md shadow-[#C89B3C]/20 -translate-y-0.5' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium'
              }`}
            >
              <Cpu size={18} className={activeTab === 'home' ? (appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]') : (appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]')} />
              <span> Home / ಪರಿಚಯ</span>
            </button>

            <button
              onClick={() => setActiveTab('owners')}
              className={`text-left px-4 py-3 rounded-xl transition-all flex items-center space-x-3 cursor-pointer text-sm ${
                activeTab === 'owners' 
                  ? appTheme === 'spiderman'
                    ? 'bg-[#E53935] text-white font-bold shadow-md shadow-[#E53935]/30 -translate-y-0.5'
                    : 'bg-[#C89B3C] text-[#101828] font-bold shadow-md shadow-[#C89B3C]/20 -translate-y-0.5' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium'
              }`}
            >
              <Users size={18} className={activeTab === 'owners' ? (appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]') : (appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]')} />
              <span> Owners Arena</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('teams');
                setSelectedTeamName(null);
              }}
              className={`text-left px-4 py-3 rounded-xl transition-all flex items-center space-x-3 cursor-pointer text-sm ${
                activeTab === 'teams' 
                  ? appTheme === 'spiderman'
                    ? 'bg-[#E53935] text-white font-bold shadow-md shadow-[#E53935]/30 -translate-y-0.5'
                    : 'bg-[#C89B3C] text-[#101828] font-bold shadow-md shadow-[#C89B3C]/20 -translate-y-0.5' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium'
              }`}
            >
              <Layers size={18} className={activeTab === 'teams' ? (appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]') : (appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]')} />
              <span> Team Squads</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('register');
                setRegError("");
              }}
              className={`text-left px-4 py-3 rounded-xl transition-all flex items-center space-x-3 cursor-pointer text-sm ${
                activeTab === 'register' 
                  ? appTheme === 'spiderman'
                    ? 'bg-[#E53935] text-white font-bold shadow-md shadow-[#E53935]/30 -translate-y-0.5'
                    : 'bg-[#C89B3C] text-[#101828] font-bold shadow-md shadow-[#C89B3C]/20 -translate-y-0.5' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium'
              }`}
            >
              <CreditCard size={18} className={activeTab === 'register' ? (appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#101828]') : (appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]')} />
              <span> Player Signup</span>
            </button>

            <button
              onClick={() => setActiveTab('players')}
              className={`text-left px-4 py-3 rounded-xl transition-all flex items-center space-x-3 cursor-pointer text-sm ${
                activeTab === 'players' 
                  ? appTheme === 'spiderman'
                    ? 'bg-[#E53935] text-white font-bold shadow-md shadow-[#E53935]/30 -translate-y-0.5'
                    : 'bg-[#C89B3C] text-[#101828] font-bold shadow-md shadow-[#C89B3C]/20 -translate-y-0.5' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium'
              }`}
            >
              <User size={18} className={activeTab === 'players' ? (appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]') : (appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]')} />
              <span> Registered list</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`text-left px-4 py-3 rounded-xl transition-all flex items-center space-x-3 cursor-pointer text-sm ${
                activeTab === 'admin' 
                  ? appTheme === 'spiderman'
                    ? 'bg-[#E53935] text-white font-bold shadow-md shadow-[#E53935]/30 -translate-y-0.5'
                    : 'bg-[#C89B3C] text-[#101828] font-bold shadow-md shadow-[#C89B3C]/20 -translate-y-0.5' 
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60 font-medium'
              }`}
            >
              <Lock size={18} className={activeTab === 'admin' ? (appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]') : (appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]')} />
              <span> Override Vault</span>
            </button>

            {/* Sidebar Theme Switcher */}
            <div className="pt-3 border-t border-slate-800/80 mt-2">
              <div className="text-[10px] text-slate-400 tracking-widest font-bold uppercase mb-2">
                THEME SELECTION
              </div>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0F172A] rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => toggleTheme('heritage')}
                  className={`px-2.5 py-2 rounded-lg text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    appTheme === 'heritage'
                      ? 'bg-[#C89B3C] text-[#101828] shadow-sm font-extrabold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>🏆</span>
                  <span>HERITAGE</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleTheme('spiderman')}
                  className={`px-2.5 py-2 rounded-lg text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    appTheme === 'spiderman'
                      ? 'bg-[#E53935] text-white shadow-sm font-extrabold ring-1 ring-[#FF1744]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <span>🕷️</span>
                  <span>SPIDER-MAN</span>
                </button>
              </div>
            </div>

            {isAdminAuthenticated && (
              <div className="pt-4 mt-4 border-t border-slate-800">
                <div className="text-[10px] pb-2 text-slate-500 tracking-wider font-bold">
                  BUDGET ACCOUNTING
                </div>
                <div className="bg-slate-900 p-4 rounded-xl font-mono text-[11px] leading-relaxed border border-slate-800 space-y-1 text-slate-300">
                  <div>PLAYERS CLEARED: <span className="font-bold text-blue-500">{players.filter(p => p.payment_status === 'paid').length}</span></div>
                  <div>PENDING TRANS: <span className="font-bold text-sky-400">{players.filter(p => p.payment_status === 'pending').length}</span></div>
                  <div>FRANCHISED CODES: <span className="font-bold text-slate-100">{owners.length}</span></div>
                  <div>POOL COLLECTED: <span className="text-emerald-400 font-bold">₹{players.filter(p => p.payment_status === 'paid').length * 100}</span></div>
                </div>
              </div>
            )}

            {/* DATABASE DIAGNOSTICS TELEMETRY */}
            {isAdminAuthenticated && (
              <div className="pt-4 mt-4 border-t border-slate-800">
                <div className="text-[10px] pb-2 text-slate-500 tracking-wider font-bold font-mono">
                  SYSTEM TELEMETRY
                </div>
                <button
                  onClick={() => {
                    fetchDbDiagnostics();
                    setShowDiagModal(true);
                  }}
                  className="w-full text-left bg-slate-900 hover:bg-slate-850 p-3 rounded-xl border border-slate-800 transition-all font-mono text-[10.5px] leading-relaxed cursor-pointer active:scale-95 flex flex-col space-y-1.5"
                  title="Inspect real-time Supabase connection and Row counts"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">DB STATUS:</span>
                    {dbDiag && dbDiag.connected ? (
                      dbDiag.playersTable?.success && dbDiag.ownersTable?.success ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                          ONLINE_OK
                        </span>
                      ) : (
                        <span className="text-pink-500 font-bold flex items-center gap-1 animate-pulse">
                          <span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>
                          ERR_DEVIATION
                        </span>
                      )
                    ) : (
                      <span className="text-pink-600 font-bold flex items-center gap-1 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-650"></span>
                        UNRESPONSIVE
                      </span>
                    )}
                  </div>
                  
                  <div className="flex justify-between text-slate-500">
                    <span>PLAYERS IN DB:</span>
                    <span className={dbDiag?.playersTable?.success ? "text-slate-300 font-bold" : "text-pink-500 font-bold"}>
                      {dbDiag?.playersTable?.success ? dbDiag.playersTable.rowCount : "ERROR"}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-500">
                    <span>OWNERS IN DB:</span>
                    <span className={dbDiag?.ownersTable?.success ? "text-slate-300 font-bold" : "text-pink-500 font-bold"}>
                      {dbDiag?.ownersTable?.success ? dbDiag.ownersTable.rowCount : "ERROR"}
                    </span>
                  </div>

                  <div className="text-[9px] text-center text-blue-400 mt-1 hover:underline">
                    🔍 DECRYPT REPORT / SYSTEM FIX
                  </div>
                </button>
              </div>
            )}
          </nav>

          {/* DYNAMIC CONTENT STAGE */}
          <main className={`lg:col-span-3 p-6 md:p-8 shadow-2xl rounded-2xl flex flex-col justify-between min-h-[500px] transition-all duration-300 relative overflow-hidden ${
            appTheme === 'spiderman'
              ? 'bg-[#0A1128]/95 border-2 border-[#E53935]/40 text-white shadow-red-950/40 animate-spidey-bounce'
              : 'bg-white border border-slate-200 text-slate-900'
          }`}>
            
            {/* VIEW 1: HOME */}
            {activeTab === 'home' && (
              <div className="space-y-6">
                <div className={`flex justify-between items-center border-b pb-3 mb-6 ${appTheme === 'spiderman' ? 'border-slate-800' : 'border-slate-200'}`}>
                  <h2 className={`font-display font-black text-2xl uppercase tracking-tight flex items-center gap-2 ${appTheme === 'spiderman' ? 'text-white' : 'text-slate-900'}`}>
                    <span>🏠 Welcome Workspace // ಪೀಠಿಕೆ</span>
                    {appTheme === 'spiderman' && <span className="text-[#FF1744] text-lg">🕸️</span>}
                  </h2>
                  <span className={`font-mono text-xs px-3 py-1 rounded font-bold ${appTheme === 'spiderman' ? 'bg-[#E53935] text-white shadow-xs' : 'bg-blue-100 text-blue-800'}`}>PAGE_01</span>
                </div>
                
                <p className={`font-sans leading-relaxed text-lg ${appTheme === 'spiderman' ? 'text-slate-200' : 'text-slate-700'}`}>
                  ಎಂಸಿಸಿ ಜೂನಿಯರ್ಸ್ ಮನಗೊಂಡನಹಳ್ಳಿ ಹೆಮ್ಮೆಯಿಂದ ಅರ್ಪಿಸುವ ಪ್ರಥಮ ವರ್ಷದ <strong>ಬಾಂಧವ್ಯ ಟ್ರೋಫಿ 2026</strong> ಕ್ರೀಡಾ ಪೋರ್ಟಲ್‌ಗೆ ಸುಸ್ವಾಗತ. 
                  ನಮ್ಮ ಗ್ರಾಮ ಹಾಗೂ ಆಸುಪಾಸಿನ ಕ್ರೀಡಾಸ್ಪರ್ಧಿಗಳನ್ನು ಒಂದೇ ವೇದಿಕೆಯಲ್ಲಿ ಸೇರಿಸುವ ಸದುದ್ದೇಶದಿಂದ ಈ ಆನ್‌ಲೈನ್ ರೆಜಿಸ್ಟ್ರೇಷನ್ ಮತ್ತು ಮಾಲೀಕರ ಮಾಹಿತಿಯ ವರ್ಕ್‌ಸ್ಪೇಸ್ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.
                </p>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`border rounded-xl p-6 shadow-sm transition-all border-l-4 ${
                    appTheme === 'spiderman' 
                      ? 'bg-[#0F172A] border-[#E53935]/40 border-l-[#E53935] text-white spidey-card-hover' 
                      : 'bg-white border-[#EAECF0] border-l-[#C89B3C]'
                  }`}>
                    <h3 className={`font-display text-lg font-extrabold pb-1 flex items-center space-x-2 ${appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]'}`}>
                      <Flame size={18} className={appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]'} />
                      <span> TOURNAMENT HIGHLIGHTS</span>
                    </h3>
                    <ul className={`space-y-2 text-sm font-sans mt-3 ${appTheme === 'spiderman' ? 'text-slate-300' : 'text-[#344054]'}`}>
                      <li><strong>📅 MATCH SCHEDULE:</strong> 08-08-2026 &amp; 09-08-2026</li>
                      <li><strong>📍 CENTRAL HOST VENUE:</strong> chapparadakallu ground, devanahalli</li>
                      <li><strong>🏏 FORMAT:</strong> 4 over wilson ball tournament</li>
                    </ul>
                  </div>

                  <div className={`border rounded-xl p-6 shadow-sm transition-all border-l-4 flex flex-col justify-between ${
                    appTheme === 'spiderman' 
                      ? 'bg-[#0F172A] border-[#E53935]/40 border-l-[#E53935] text-white spidey-card-hover' 
                      : 'bg-white border-[#EAECF0] border-l-[#C89B3C]'
                  }`}>
                    <div>
                      <h3 className={`font-display text-lg font-extrabold pb-1 flex items-center space-x-2 ${appTheme === 'spiderman' ? 'text-white' : 'text-[#101828]'}`}>
                        <Instagram size={18} className={appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]'} />
                        <span> CONNECT ON INSTAGRAM</span>
                      </h3>
                      <p className={`text-sm font-sans mt-3 leading-relaxed ${appTheme === 'spiderman' ? 'text-slate-300' : 'text-[#667085]'}`}>
                        Follow the official MCC Cricketers Instagram handle for live updates, squad listings, match videos, and behind-the-scenes coverage of the <strong>Bandhavya Trophy 2026</strong>!
                      </p>
                    </div>
                    <div className="mt-4">
                      <a 
                        href="https://www.instagram.com/_mcc_cricketers?utm_source=qr&igsh=MTMwNWp1ZzhyaWp1Ng%3D%3D" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-2 ${appTheme === 'spiderman' ? 'bg-[#E53935] hover:bg-[#C62828] text-white border border-[#FF1744]/40 shadow-red-950/50' : 'bg-[#101828] hover:bg-[#1D2939] text-[#C89B3C] border border-[#C89B3C]/30'} font-mono font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md select-none hover:-translate-y-0.5`}
                      >
                        <Instagram size={14} className={appTheme === 'spiderman' ? 'text-white' : 'text-[#C89B3C]'} />
                        <span>FOLLOW @_MCC_CRICKETERS</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* OFFICIAL MATCH SCHEDULE SECTION */}
                <div className={`mt-8 border rounded-2xl p-5 md:p-8 shadow-sm relative overflow-hidden transition-all ${
                  appTheme === 'spiderman' ? 'bg-[#0F172A] border-[#E53935]/40 text-white' : 'bg-white border-[#EAECF0] text-[#1D2939]'
                }`}>
                  {/* Subtle Background Accent */}
                  <div className={`absolute top-0 right-0 w-96 h-96 ${appTheme === 'spiderman' ? 'bg-gradient-to-bl from-red-100/40 via-blue-50/20 to-transparent' : 'bg-gradient-to-bl from-amber-50/40 via-slate-50/20 to-transparent'} rounded-full blur-3xl pointer-events-none`}></div>

                  {/* Header */}
                  <div className="flex flex-col gap-4 pb-6 border-b border-[#EAECF0] relative z-10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`${appTheme === 'spiderman' ? 'bg-[#0A1128] text-[#FF1744] border-[#FF1744]/40' : 'bg-[#101828] text-[#C89B3C] border-[#C89B3C]/40'} border text-[10px] font-mono font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-xs`}>
                          <Swords size={12} className={appTheme === 'spiderman' ? 'text-[#FF1744]' : 'text-[#C89B3C]'} />
                          OFFICIAL FIXTURES {appTheme === 'spiderman' && '🕷️'}
                        </span>
                        <span className="text-xs text-[#667085] font-mono font-bold tracking-wider">
                          MCC BANDHAVYA TROPHY 2026
                        </span>
                      </div>
                      <h3 className="font-sans font-black text-2xl md:text-3xl text-[#101828] tracking-tight flex items-center gap-2.5">
                        <span className={appTheme === 'spiderman' ? 'text-[#E53935]' : 'text-[#C89B3C]'}>
                          {appTheme === 'spiderman' ? '🕸️' : '⚡'}
                        </span>
                        <span style={{ fontFamily: "'Noto Sans Kannada', 'Poppins', system-ui, sans-serif" }}>
                          ಬಾಂಧವ್ಯ ಟ್ರೋಫಿ 2026 — ಪಂದ್ಯದ ವೇಳಾಪಟ್ಟಿ
                        </span>
                      </h3>
                      <p className="text-xs text-[#667085] font-sans mt-1">
                        Match Schedule: Day 1 (8/8/26 - League 1 &amp; 2) | Day 2 (9/8/26 - League 3 &amp; Playoffs)
                      </p>
                    </div>

                    {/* Stage Filter Buttons - Placed below the title section */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC] p-2.5 rounded-2xl border border-[#EAECF0] shadow-inner mt-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setScheduleStageFilter('day1')}
                          className={`px-4 py-2.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-2 border shadow-xs ${
                            scheduleStageFilter === 'day1'
                              ? appTheme === 'spiderman'
                                ? 'bg-[#E53935] text-white border-[#FF1744] shadow-md ring-2 ring-[#FF1744]/30 scale-[1.02]'
                                : 'bg-[#101828] text-[#C89B3C] border-[#C89B3C] shadow-md ring-2 ring-[#C89B3C]/30 scale-[1.02]'
                              : 'bg-white text-[#344054] border-[#EAECF0] hover:bg-slate-100 hover:text-[#101828]'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${scheduleStageFilter === 'day1' ? (appTheme === 'spiderman' ? 'bg-white animate-pulse' : 'bg-[#C89B3C] animate-pulse') : 'bg-[#16A34A]'}`}></span>
                          <span>DAY 1: LEAGUE 1 &amp; 2</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setScheduleStageFilter('league3')}
                          className={`px-4 py-2.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-2 border shadow-xs ${
                            scheduleStageFilter === 'league3'
                              ? appTheme === 'spiderman'
                                ? 'bg-[#E53935] text-white border-[#FF1744] shadow-md ring-2 ring-[#FF1744]/30 scale-[1.02]'
                                : 'bg-[#101828] text-[#C89B3C] border-[#C89B3C] shadow-md ring-2 ring-[#C89B3C]/30 scale-[1.02]'
                              : 'bg-white text-[#344054] border-[#EAECF0] hover:bg-slate-100 hover:text-[#101828]'
                          }`}
                        >
                          <span className={`w-2.5 h-2.5 rounded-full ${scheduleStageFilter === 'league3' ? (appTheme === 'spiderman' ? 'bg-white animate-pulse' : 'bg-[#101828]') : 'bg-[#101828]'}`}></span>
                          <span>DAY 2: LEAGUE 3 (TBD)</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setScheduleStageFilter('playoffs')}
                          className={`px-4 py-2.5 rounded-xl text-xs font-mono font-black transition-all cursor-pointer flex items-center gap-2 border shadow-xs ${
                            scheduleStageFilter === 'playoffs'
                              ? appTheme === 'spiderman'
                                ? 'bg-[#E53935] text-white border-[#FF1744] shadow-md ring-2 ring-[#FF1744]/50 scale-[1.02]'
                                : 'bg-[#C89B3C] text-[#101828] border-[#C89B3C] shadow-md ring-2 ring-[#C89B3C]/50 scale-[1.02]'
                              : 'bg-white text-[#344054] border-[#EAECF0] hover:bg-amber-50 hover:text-[#101828]'
                          }`}
                        >
                          <span className="text-sm">{appTheme === 'spiderman' ? '🕸️' : '🏆'}</span>
                          <span>PLAYOFFS &amp; FINALS</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (isAdminAuthenticated) {
                            setActiveTab('admin');
                          } else {
                            const pass = prompt("🔐 Enter Admin Password (MCC Admin) to edit schedule:");
                            if (pass === ADMIN_PASS) {
                              setIsAdminAuthenticated(true);
                              setActiveTab('admin');
                            } else if (pass !== null) {
                              alert("❌ Incorrect password.");
                            }
                          }
                        }}
                        className="px-3.5 py-2.5 rounded-xl text-xs font-mono font-bold bg-[#101828] hover:bg-[#1D2939] text-[#C89B3C] border border-[#C89B3C]/40 shadow-xs cursor-pointer transition-all flex items-center gap-1.5 uppercase"
                      >
                        <Lock size={12} className="text-[#C89B3C]" />
                        <span>Edit Schedule</span>
                      </button>
                    </div>
                  </div>

                  {/* Tournament Metadata Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3.5 my-5 bg-[#F8FAFC] border border-[#EAECF0] rounded-xl px-4 text-xs font-mono relative z-10">
                    <div className="flex items-center gap-2.5 text-[#344054]">
                      <Calendar size={16} className="text-[#C89B3C] shrink-0" />
                      <div>
                        <span className="text-[9px] text-[#667085] block uppercase tracking-wider font-semibold">DATES / ದಿನಾಂಕ</span>
                        <span className="font-bold text-[#101828] text-xs">8/8/26 &amp; 9/8/26</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-[#344054]">
                      <MapPin size={16} className="text-[#16A34A] shrink-0" />
                      <div>
                        <span className="text-[9px] text-[#667085] block uppercase tracking-wider font-semibold">PLACE / ಸ್ಥಳ</span>
                        <span className="font-bold text-[#101828] text-xs">Chapparadakallu</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-[#344054]">
                      <Trophy size={16} className="text-[#C89B3C] shrink-0" />
                      <div>
                        <span className="text-[9px] text-[#667085] block uppercase tracking-wider font-semibold">ORGANIZER / ಆಯೋಜಕರು</span>
                        <span className="font-bold text-[#101828] text-xs">MCC JUNIORS</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 text-[#344054]">
                      <Clock size={16} className="text-[#101828] shrink-0" />
                      <div>
                        <span className="text-[9px] text-[#667085] block uppercase tracking-wider font-semibold">TIMINGS / ಸಮಯ</span>
                        <span className="font-bold text-[#101828] text-xs">8:30 AM – 6:30 PM</span>
                      </div>
                    </div>
                  </div>

                  {/* VISUAL PLAYOFF BRACKET GUI */}
                  {scheduleStageFilter === 'playoffs' && (
                    <div className="mb-8 bg-[#F8FAFC] border-2 border-[#C89B3C]/50 rounded-2xl p-5 md:p-6 shadow-sm relative overflow-hidden">
                      <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#EAECF0]">
                        <div className="flex items-center gap-2">
                          <Trophy size={20} className="text-[#C89B3C]" />
                          <h4 
                            style={{ fontFamily: "'Noto Sans Kannada', 'Poppins', system-ui, sans-serif" }}
                            className="font-sans text-base md:text-lg font-black uppercase text-[#101828] tracking-tight flex items-center gap-2"
                          >
                            🏆 DAY 2 PLAYOFF &amp; FINALS BRACKET // ಪ್ಲೇಆಫ್ಸ್ ಮತ್ತು ಫೈನಲ್ಸ್ ನಕ್ಷೆ
                          </h4>
                        </div>
                        <span className="text-[10px] font-mono font-extrabold bg-[#C89B3C] text-[#101828] px-3 py-1 rounded-full uppercase shadow-xs">
                          MATCHES 19, 20 &amp; 21
                        </span>
                      </div>

                      {/* Bracket Stacked GUI: Match 19, Match 20 below Match 19, Match 21 below Match 20 */}
                      <div className="flex flex-col gap-4 relative z-10">
                        {/* QUALIFIER 1 CARD (MATCH #19) */}
                        <div className="bg-white border-2 border-[#C89B3C]/60 rounded-2xl p-4 md:p-5 shadow-sm relative flex flex-col gap-3">
                          <div className="flex items-center justify-between border-b border-[#EAECF0] pb-2">
                            <span className="bg-[#101828] text-[#C89B3C] font-mono font-black text-[11px] px-2.5 py-0.5 rounded-md uppercase">
                              MATCH #19 • QUALIFIER 1
                            </span>
                            <span className="text-[11px] font-mono font-bold text-[#667085] flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#EAECF0]">
                              <Clock size={12} className="text-[#C89B3C]" />
                              02:00 PM - 03:00 PM
                            </span>
                          </div>
                          
                          <div className="py-1">
                            {(() => {
                              const match19 = matchSchedule.find(m => m.matchNumber === 19);
                              const team1Name = match19?.team1 || "QUALIFIED TEAM 1";
                              const team2Name = match19?.team2 || "QUALIFIED TEAM 2";
                              const winnerName = match19?.winner;

                              return (
                                <>
                                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                                    <MatchTeamBox teamName={team1Name} winnerName={winnerName} defaultClasses="bg-[#F8FAFC] border-[#EAECF0] text-[#101828]" />
                                    <div className="w-9 h-9 rounded-full bg-[#101828] text-[#C89B3C] font-black text-xs font-mono flex items-center justify-center shadow-xs shrink-0 border border-[#C89B3C]/40">
                                      VS
                                    </div>
                                    <MatchTeamBox teamName={team2Name} winnerName={winnerName} defaultClasses="bg-[#F8FAFC] border-[#EAECF0] text-[#101828]" />
                                  </div>
                                  
                                  {winnerName && (
                                    <div className="mt-3 text-center bg-emerald-50 text-[#16A34A] border border-emerald-300 font-mono font-black text-xs py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-2xs">
                                      <Trophy size={14} className="text-[#C89B3C] fill-[#C89B3C]" />
                                      <span>MATCH #19 WINNER: {winnerName}</span>
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                          </div>

                          <div className="pt-2 border-t border-[#EAECF0] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                            <div className="flex items-center gap-1 text-[#16A34A] bg-emerald-50 p-1.5 rounded-lg border border-emerald-200">
                              <Sparkles size={12} className="shrink-0" />
                              <span>WINNER &rarr; Advances directly to GRAND FINALS (Match #21)</span>
                            </div>
                            <div className="flex items-center gap-1 text-[#C89B3C] bg-amber-50 p-1.5 rounded-lg border border-amber-200">
                              <RotateCcw size={12} className="shrink-0" />
                              <span>LOSER &rarr; Plays Qualifier 2 (Match #20)</span>
                            </div>
                          </div>
                        </div>

                        {/* QUALIFIER 2 CARD (MATCH #20) */}
                        <div className="bg-white border-2 border-[#C89B3C]/60 rounded-2xl p-4 md:p-5 shadow-sm relative flex flex-col gap-3">
                          <div className="flex items-center justify-between border-b border-[#EAECF0] pb-2">
                            <span className="bg-[#101828] text-[#C89B3C] font-mono font-black text-[11px] px-2.5 py-0.5 rounded-md uppercase">
                              MATCH #20 • QUALIFIER 2
                            </span>
                            <span className="text-[11px] font-mono font-bold text-[#667085] flex items-center gap-1 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#EAECF0]">
                              <Clock size={12} className="text-[#C89B3C]" />
                              03:15 PM - 04:15 PM
                            </span>
                          </div>

                          <div className="py-1">
                            {(() => {
                              const match20 = matchSchedule.find(m => m.matchNumber === 20);
                              const team1Name = match20?.team1 || "LOSER OF QUALIFIER 1";
                              const team2Name = match20?.team2 || "QUALIFIED TEAM 3";
                              const winnerName = match20?.winner;

                              return (
                                <>
                                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                                    <MatchTeamBox teamName={team1Name} winnerName={winnerName} defaultClasses="bg-amber-50/70 border-amber-200 text-amber-900" />
                                    <div className="w-9 h-9 rounded-full bg-[#101828] text-[#C89B3C] font-black text-xs font-mono flex items-center justify-center shadow-xs shrink-0 border border-[#C89B3C]/40">
                                      VS
                                    </div>
                                    <MatchTeamBox teamName={team2Name} winnerName={winnerName} defaultClasses="bg-[#F8FAFC] border-[#EAECF0] text-[#101828]" />
                                  </div>

                                  {winnerName && (
                                    <div className="mt-3 text-center bg-emerald-50 text-[#16A34A] border border-emerald-300 font-mono font-black text-xs py-1.5 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-2xs">
                                      <Trophy size={14} className="text-[#C89B3C] fill-[#C89B3C]" />
                                      <span>MATCH #20 WINNER: {winnerName}</span>
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                          </div>

                          <div className="pt-2 border-t border-[#EAECF0] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                            <div className="flex items-center gap-1 text-[#16A34A] bg-emerald-50 p-1.5 rounded-lg border border-emerald-200">
                              <Sparkles size={12} className="shrink-0" />
                              <span>WINNER &rarr; Advances to GRAND FINALS (Match #21)</span>
                            </div>
                            <div className="flex items-center gap-1 text-[#D92D20] bg-red-50 p-1.5 rounded-lg border border-red-200">
                              <X size={12} className="shrink-0" />
                              <span>LOSER &rarr; Eliminated</span>
                            </div>
                          </div>
                        </div>

                        {/* GRAND FINALS CARD (MATCH #21) */}
                        <div style={{ background: "linear-gradient(135deg, #C89B3C, #E9C46A)" }} className="border-2 border-[#C89B3C] rounded-2xl p-4 md:p-5 shadow-md relative flex flex-col gap-3 text-[#101828]">
                          <div className="flex items-center justify-between border-b border-[#101828]/20 pb-2">
                            <span className="bg-[#101828] text-[#C89B3C] font-mono font-extrabold text-[11px] px-2.5 py-0.5 rounded-md uppercase flex items-center gap-1 shadow-xs">
                              <Trophy size={12} className="text-[#C89B3C]" />
                              MATCH #21 • GRAND FINALS
                            </span>
                            <span className="text-[11px] font-mono font-bold text-[#101828] flex items-center gap-1 bg-white/70 px-2.5 py-1 rounded-lg">
                              <Clock size={12} className="text-[#101828]" />
                              04:45 PM - 06:15 PM
                            </span>
                          </div>

                          <div className="py-1">
                            {(() => {
                              const match21 = matchSchedule.find(m => m.matchNumber === 21);
                              const team1Name = match21?.team1 || "WINNER OF QUALIFIER 1";
                              const team2Name = match21?.team2 || "WINNER OF QUALIFIER 2";
                              const winnerName = match21?.winner;

                              return (
                                <>
                                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
                                    <MatchTeamBox teamName={team1Name} winnerName={winnerName} defaultClasses="bg-white/90 border-[#101828]/20 text-[#101828] font-bold" />
                                    <div className="w-10 h-10 rounded-full bg-[#101828] text-[#C89B3C] font-black text-sm font-mono flex items-center justify-center shadow-md shrink-0 border border-[#101828]">
                                      VS
                                    </div>
                                    <MatchTeamBox teamName={team2Name} winnerName={winnerName} defaultClasses="bg-white/90 border-[#101828]/20 text-[#101828] font-bold" />
                                  </div>

                                  {winnerName && (
                                    <div className="mt-4 text-center bg-[#101828] text-[#C89B3C] border-2 border-[#101828] font-mono font-black text-sm py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg">
                                      <Trophy size={18} className="text-[#C89B3C] fill-[#C89B3C]" />
                                      <span>TOURNAMENT CHAMPION: {winnerName}</span>
                                    </div>
                                  )}
                                </>
                              );
                            })()}
                          </div>

                          <div className="pt-2 border-t border-[#101828]/20 flex items-center justify-center text-[11px] font-mono">
                            <div className="flex items-center gap-1.5 text-[#101828] bg-white/90 px-3 py-1.5 rounded-lg border border-[#101828]/20 font-bold shadow-xs">
                              <Trophy size={14} className="shrink-0 text-[#101828] fill-[#C89B3C]" />
                              <span>WINNER &rarr; BANDHAVYA TROPHY 2026 CHAMPION 🏆</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DAY 1: LEAGUE STAGE 1 (Matches 1-6) */}
                  {scheduleStageFilter === 'day1' && (
                    <div>
                      {/* Header Banner - League Stage 1 */}
                      <div className="bg-[#101828] text-white border border-[#C89B3C]/40 rounded-2xl p-3.5 md:p-4 mb-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                        <div className="flex items-center gap-2.5">
                          <div className="w-3 h-3 rounded-full bg-[#16A34A] animate-pulse ring-4 ring-emerald-900/50"></div>
                          <div>
                            <h4 
                              style={{ fontFamily: "'Noto Sans Kannada', 'Poppins', system-ui, sans-serif" }}
                              className="font-mono text-sm md:text-base font-black uppercase text-[#C89B3C] tracking-wider flex items-center gap-2"
                            >
                              🏏 DAY 1 — LEAGUE STAGE 1 // ಲೀಗ್ ಹಂತ ೧
                            </h4>
                            <p className="text-[11px] text-slate-300 font-mono">
                              Saturday, August 8, 2026 • Opening Qualification Fixtures
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-black bg-[#C89B3C] text-[#101828] px-3 py-1 rounded-xl shadow-2xs border border-[#C89B3C] uppercase">
                          MATCHES 1 – 6
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {matchSchedule.filter(m => m.stage === 'league1').map(match => (
                          <div 
                            key={`match-${match.matchNumber}`}
                            className={`bg-white border rounded-2xl p-4 transition-all shadow-xs hover:shadow-md relative group ${
                              match.winner && match.winner.trim() !== '' ? 'border-[#16A34A] bg-emerald-50/20 ring-2 ring-emerald-300/60' : 'border-[#EAECF0] hover:border-[#C89B3C]'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="bg-[#101828] text-[#C89B3C] font-mono font-black text-[11px] px-2.5 py-0.5 rounded-lg uppercase tracking-wider shadow-2xs flex items-center gap-1.5">
                                MATCH #{match.matchNumber}
                                {match.winner && match.winner.trim() !== '' && (
                                  <span className="bg-[#16A34A] text-white text-[9px] px-1.5 py-0.2 rounded font-black">RESULT</span>
                                )}
                              </span>
                              <span className="text-[11px] font-mono font-bold text-[#344054] flex items-center gap-1.5 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#EAECF0]">
                                <Clock size={12} className="text-[#C89B3C]" />
                                {match.timeSlot}
                              </span>
                            </div>

                            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1 text-center">
                              <MatchTeamBox teamName={match.team1} winnerName={match.winner} defaultClasses="bg-[#F8FAFC] border-[#EAECF0] text-[#101828]" />
                              <div className="w-8 h-8 rounded-full bg-[#101828] text-[#C89B3C] font-black text-xs font-mono flex items-center justify-center shadow-xs shrink-0 border border-[#C89B3C]/40">
                                VS
                              </div>
                              <MatchTeamBox teamName={match.team2} winnerName={match.winner} defaultClasses="bg-[#F8FAFC] border-[#EAECF0] text-[#101828]" />
                            </div>

                            {match.winner && match.winner.trim() !== '' && (
                              <div className="mt-2.5 pt-2 border-t border-[#EAECF0] flex items-center justify-between text-[11px] font-mono bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                                <span className="text-[#16A34A] font-black flex items-center gap-1 uppercase">
                                  <Trophy size={13} className="text-[#C89B3C] fill-[#C89B3C]" />
                                  <span>MATCH WINNER:</span>
                                </span>
                                <span className="font-black text-[#16A34A] uppercase tracking-tight bg-white px-2.5 py-0.5 rounded-lg border border-emerald-300 shadow-2xs">
                                  {match.winner}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* DAY 1: LEAGUE STAGE 2 (Matches 7-12) */}
                  {scheduleStageFilter === 'day1' && (
                    <div className="mt-8">
                      {/* Header Banner - League Stage 2 */}
                      <div className="bg-[#101828] text-white border border-[#C89B3C]/40 rounded-2xl p-3.5 md:p-4 mb-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                        <div className="flex items-center gap-2.5">
                          <div className="w-3 h-3 rounded-full bg-[#C89B3C] animate-pulse ring-4 ring-amber-900/50"></div>
                          <div>
                            <h4 
                              style={{ fontFamily: "'Noto Sans Kannada', 'Poppins', system-ui, sans-serif" }}
                              className="font-mono text-sm md:text-base font-black uppercase text-[#C89B3C] tracking-wider flex items-center gap-2"
                            >
                              ⚡ DAY 1 — LEAGUE STAGE 2 // ಲೀಗ್ ಹಂತ ೨
                            </h4>
                            <p className="text-[11px] text-slate-300 font-mono">
                              Saturday, August 8, 2026 • Winners &amp; Losers Bracket Matches
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-black bg-[#C89B3C] text-[#101828] px-3 py-1 rounded-xl shadow-2xs border border-[#C89B3C] uppercase">
                          MATCHES 7 – 12
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {matchSchedule.filter(m => m.stage === 'league2').map(match => (
                          <div 
                            key={`match-${match.matchNumber}`}
                            className={`bg-white border rounded-2xl p-4 transition-all shadow-xs hover:shadow-md relative group ${
                              match.winner && match.winner.trim() !== '' ? 'border-[#16A34A] bg-emerald-50/20 ring-2 ring-emerald-300/60' : 'border-[#EAECF0] hover:border-[#C89B3C]'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="bg-[#101828] text-[#C89B3C] font-mono font-black text-[11px] px-2.5 py-0.5 rounded-lg uppercase tracking-wider shadow-2xs flex items-center gap-1.5">
                                MATCH #{match.matchNumber}
                                {match.winner && match.winner.trim() !== '' && (
                                  <span className="bg-[#16A34A] text-white text-[9px] px-1.5 py-0.2 rounded font-black">RESULT</span>
                                )}
                              </span>
                              <span className="text-[11px] font-mono font-bold text-[#344054] flex items-center gap-1.5 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#EAECF0]">
                                <Clock size={12} className="text-[#C89B3C]" />
                                {match.timeSlot}
                              </span>
                            </div>

                            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1 text-center">
                              <MatchTeamBox 
                                teamName={match.team1} 
                                winnerName={match.winner} 
                                defaultClasses={match.team1.includes('WINNER') ? 'text-[#16A34A] bg-emerald-50 border-emerald-300' : match.team1.includes('LOSER') ? 'text-[#D92D20] bg-red-50 border-red-200' : 'text-[#101828] border-[#EAECF0] bg-[#F8FAFC]'} 
                              />
                              <div className="w-8 h-8 rounded-full bg-[#101828] text-[#C89B3C] font-black text-xs font-mono flex items-center justify-center shadow-xs shrink-0 border border-[#C89B3C]/40">
                                VS
                              </div>
                              <MatchTeamBox 
                                teamName={match.team2} 
                                winnerName={match.winner} 
                                defaultClasses={match.team2.includes('WINNER') ? 'text-[#16A34A] bg-emerald-50 border-emerald-300' : match.team2.includes('LOSER') ? 'text-[#D92D20] bg-red-50 border-red-200' : 'text-[#101828] border-[#EAECF0] bg-[#F8FAFC]'} 
                              />
                            </div>

                            {match.winner && match.winner.trim() !== '' && (
                              <div className="mt-2.5 pt-2 border-t border-[#EAECF0] flex items-center justify-between text-[11px] font-mono bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                                <span className="text-[#16A34A] font-black flex items-center gap-1 uppercase">
                                  <Trophy size={13} className="text-[#C89B3C] fill-[#C89B3C]" />
                                  <span>MATCH WINNER:</span>
                                </span>
                                <span className="font-black text-[#16A34A] uppercase tracking-tight bg-white px-2.5 py-0.5 rounded-lg border border-emerald-300 shadow-2xs">
                                  {match.winner}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* DAY 2: LEAGUE STAGE 3 (Matches 13-18 - DECIDED LATER / ADMIN EDITABLE) */}
                  {scheduleStageFilter === 'league3' && (
                    <div className="mt-8">
                      {/* Header Banner - League Stage 3 */}
                      <div className="bg-[#101828] text-white border border-[#C89B3C]/40 rounded-2xl p-3.5 md:p-4 mb-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                        <div className="flex items-center gap-2.5">
                          <div className="w-3 h-3 rounded-full bg-[#C89B3C] animate-pulse ring-4 ring-amber-900/50"></div>
                          <div>
                            <h4 
                              style={{ fontFamily: "'Noto Sans Kannada', 'Poppins', system-ui, sans-serif" }}
                              className="font-mono text-sm md:text-base font-black uppercase text-[#C89B3C] tracking-wider flex items-center gap-2"
                            >
                              🔥 DAY 2 — LEAGUE STAGE 3 // ಲೀಗ್ ಹಂತ ೩
                            </h4>
                            <p className="text-[11px] text-slate-300 font-mono">
                              Sunday, August 9, 2026 • Final Group Elimination &amp; Qualification Matches
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-black bg-[#C89B3C] text-[#101828] px-3 py-1 rounded-xl shadow-2xs border border-[#C89B3C] uppercase">
                          MATCHES 13 – 18
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {matchSchedule.filter(m => m.stage === 'league3').map(match => (
                          <div 
                            key={`match-${match.matchNumber}`}
                            className={`bg-white border rounded-2xl p-4 transition-all shadow-xs hover:shadow-md relative group ${
                              match.winner && match.winner.trim() !== '' ? 'border-[#16A34A] bg-emerald-50/20 ring-2 ring-emerald-300/60' : 'border-[#EAECF0] hover:border-[#C89B3C]'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="bg-[#101828] text-[#C89B3C] font-mono font-black text-[11px] px-2.5 py-0.5 rounded-lg uppercase tracking-wider shadow-2xs flex items-center gap-1.5">
                                MATCH #{match.matchNumber}
                                {match.winner && match.winner.trim() !== '' && (
                                  <span className="bg-[#16A34A] text-white text-[9px] px-1.5 py-0.2 rounded font-black">RESULT</span>
                                )}
                              </span>
                              <span className="text-[11px] font-mono font-bold text-[#344054] flex items-center gap-1.5 bg-[#F8FAFC] px-2.5 py-1 rounded-lg border border-[#EAECF0]">
                                <Clock size={12} className="text-[#C89B3C]" />
                                {match.timeSlot}
                              </span>
                            </div>

                            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1 text-center">
                              <MatchTeamBox teamName={match.team1} winnerName={match.winner} defaultClasses="bg-[#F8FAFC] border-[#EAECF0] text-[#101828]" />
                              <div className="w-8 h-8 rounded-full bg-[#101828] text-[#C89B3C] font-black text-xs font-mono flex items-center justify-center shadow-xs shrink-0 border border-[#C89B3C]/40">
                                VS
                              </div>
                              <MatchTeamBox teamName={match.team2} winnerName={match.winner} defaultClasses="bg-[#F8FAFC] border-[#EAECF0] text-[#101828]" />
                            </div>

                            {match.winner && match.winner.trim() !== '' && (
                              <div className="mt-2.5 pt-2 border-t border-[#EAECF0] flex items-center justify-between text-[11px] font-mono bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                                <span className="text-[#16A34A] font-black flex items-center gap-1 uppercase">
                                  <Trophy size={13} className="text-[#C89B3C] fill-[#C89B3C]" />
                                  <span>MATCH WINNER:</span>
                                </span>
                                <span className="font-black text-[#16A34A] uppercase tracking-tight bg-white px-2.5 py-0.5 rounded-lg border border-emerald-300 shadow-2xs">
                                  {match.winner}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="border border-[#C89B3C]/40 bg-[#F8FAFC] rounded-xl p-6 flex flex-col gap-2 shadow-sm text-[#344054] text-xs mt-6">
                  <h4 className="font-display font-bold pb-1 flex items-center space-x-2 text-[#101828] text-sm">
                    <AlertTriangle size={16} className="text-[#C89B3C]" />
                    <span>⚠️ MANDATORY DISCLOSURE:</span>
                  </h4>
                  All candidates registering through the player portal must feed unique Aadhaar IDs. Double Registrations or faulty payment overrides on server side will cause permanent league expulsion blacklists. Use UPI or Cards with native authorization screens.
                </div>
              </div>
            )}

            {/* VIEW 2: OWNERS ARENA */}
            {activeTab === 'owners' && (
              <div className="space-y-6 animate-fade-in">
                <div className={`flex justify-between items-center border-b pb-3 mb-6 ${appTheme === 'spiderman' ? 'border-slate-800' : 'border-slate-200'}`}>
                  <h2 className={`font-display font-black text-2xl uppercase tracking-tight flex items-center gap-2 ${appTheme === 'spiderman' ? 'text-white' : 'text-slate-900'}`}>
                    <span>🤝 Owners' Arena // ಫ್ರ್ಯಾಂಚೈಸ್ ಮಾಲೀಕರು</span>
                    {appTheme === 'spiderman' && <span className="text-[#FF1744] text-lg">🕷️</span>}
                  </h2>
                  <span className={`font-mono text-xs px-3 py-1 rounded font-bold ${appTheme === 'spiderman' ? 'bg-[#E53935] text-white' : 'bg-blue-100 text-blue-800'}`}>PAGE_02</span>
                </div>

                {/* Grid display of all Owners */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {owners.map(owner => (
                    <div key={owner.id} className={`rounded-2xl p-6 relative shadow-sm transition-all flex flex-col justify-between ${
                      appTheme === 'spiderman' 
                        ? 'bg-[#0F172A] border-2 border-[#E53935]/40 text-white spidey-card-hover animate-spidey-bounce' 
                        : 'bg-slate-50 border border-slate-200 hover:shadow-lg hover:-translate-y-1'
                    }`}>
                      {isAdminAuthenticated && (
                        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                          <button 
                            onClick={() => setEditingOwner(owner)}
                            type="button"
                            className="text-cyan-600 hover:text-cyan-800 bg-cyan-50 hover:bg-cyan-100 border border-cyan-250 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer transition-colors font-mono text-xs font-bold"
                            title="Correct Owner Node Details"
                          >
                            ✎
                          </button>
                          <button 
                            onClick={() => handleDeleteOwner(owner.id)}
                            type="button"
                            className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-full w-6 h-6 flex items-center justify-center cursor-pointer transition-colors font-bold"
                            title="Delete Owner Node"
                          >
                            ✕
                          </button>
                        </div>
                      )}
                      {(() => {
                        const { portrait, logo } = getOwnerPhotos(owner.photo_url);
                        return (
                          <div>
                            <div className="flex justify-center mb-4 relative w-24 h-24 mx-auto">
                              <img 
                                src={portrait} 
                                alt={owner.name}
                                className={`w-24 h-24 object-cover border-4 ${appTheme === 'spiderman' ? 'border-[#E53935]' : 'border-white'} shadow-md rounded-full`}
                              />
                              {logo && (
                                <img 
                                  src={logo} 
                                  alt="Team Logo" 
                                  className="w-8 h-8 object-cover border-2 border-white rounded-full absolute -bottom-1 -right-1 shadow-lg bg-slate-900"
                                  title="Team Franchise Logo"
                                />
                              )}
                            </div>
                            <h3 className={`font-display font-extrabold text-center text-lg mb-1 ${appTheme === 'spiderman' ? 'text-white' : 'text-slate-900'}`}>
                              {owner.name}
                            </h3>
                            <div className={`text-center text-xs font-semibold py-1 rounded-full mb-3 border uppercase ${
                              appTheme === 'spiderman' ? 'bg-[#E53935] text-white border-[#FF1744]/40 shadow-xs' : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}>
                              👑 Owner: {owner.team_name}
                            </div>
                            <p className={`font-sans text-xs text-center italic mb-4 leading-relaxed ${appTheme === 'spiderman' ? 'text-slate-300' : 'text-slate-600'}`}>
                              "{owner.bio || 'Representing regional cricketing brilliance.'}"
                            </p>
                          </div>
                        );
                      })()}
                      <div className={`border-t pt-3 text-center ${appTheme === 'spiderman' ? 'border-slate-800' : 'border-slate-200'}`}>
                        <span className={`font-mono text-[11px] px-3 py-1 rounded-full ${appTheme === 'spiderman' ? 'bg-[#1A237E]/60 text-slate-200 border border-[#1A237E]' : 'text-slate-500 bg-slate-200/50'}`}>📞 {owner.contact_info || "No Contact filed"}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-200 pt-6 mt-8">
                  {isAdminAuthenticated ? (
                    <>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-display font-extrabold text-blue-600 text-xl uppercase tracking-tight">
                          🛠️ Operator Owner Allocation Form
                        </h3>
                        <button 
                          type="button"
                          onClick={() => {
                            setIsAdminAuthenticated(false);
                            logSystemMsg("VAULT_SEAL: Sealed owner operations catalog.");
                          }}
                          className="text-[10px] bg-red-100 border border-red-200 text-red-600 px-3 py-1.5 rounded-xl font-bold uppercase cursor-pointer"
                        >
                          Lock Owner Form
                        </button>
                      </div>
                      <form onSubmit={handleAddOwner} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4 font-sans text-sm">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block font-bold mb-1 text-xs text-slate-700">OWNER FULL NAME:</label>
                            <input 
                              type="text" 
                              value={newOwnName}
                              onChange={e => setNewOwnName(e.target.value)}
                              placeholder="e.g. Ramesh Kumar" 
                              className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                            />
                          </div>
                          <div>
                            <label className="block font-bold mb-1 text-xs text-slate-705">FRANCHISE / TEAM NAME:</label>
                            <input 
                              type="text" 
                              value={newOwnTeam}
                              onChange={e => setNewOwnTeam(e.target.value)}
                              placeholder="e.g. Managondanahalli Warriors" 
                              className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block font-bold mb-1 text-xs text-slate-700">CONTACT CHANNELS:</label>
                            <input 
                              type="text" 
                              value={newOwnContact}
                              onChange={e => setNewOwnContact(e.target.value)}
                              placeholder="Phone / Email info" 
                              className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                            />
                          </div>
                        </div>

                        <div className="bg-slate-100/50 p-4 rounded-xl border border-slate-200">
                          <label className="block font-bold mb-1.5 text-xs text-slate-700">OWNER LOGO / PROFILE PHOTO UPLOAD:</label>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* Drag & Drop Upload Zone */}
                            <div className="md:col-span-2">
                              <div
                                onDragOver={handleOwnerDragOver}
                                onDragLeave={handleOwnerDragLeave}
                                onDrop={handleOwnerDrop}
                                className={`border-2 border-dashed rounded-xl p-4 text-center transition-all duration-200 select-none relative h-36 flex flex-col justify-center items-center ${
                                  isOwnerDragging 
                                    ? 'border-pink-500 bg-pink-50/20 shadow-[0_0_15px_rgba(236,72,153,0.3)] animate-pulse' 
                                    : newOwnPhoto 
                                      ? 'border-emerald-500 bg-emerald-50/20' 
                                      : 'border-slate-300 hover:border-blue-500 bg-white'
                                }`}
                              >
                                <input 
                                  type="file" 
                                  id="owner-photo-upload" 
                                  accept="image/*" 
                                  className="hidden" 
                                  onChange={handleOwnerFileChange} 
                                />
                                
                                {newOwnPhoto ? (
                                  <div className="space-y-1">
                                    <div className="text-emerald-600 font-bold text-xs flex items-center justify-center gap-1">
                                      <CheckCircle2 size={14} /> ACTIVE CAPTURE VERIFIED
                                    </div>
                                    <p className="text-[10px] text-slate-500">
                                      Base64 / URL image source is successfully registered.
                                    </p>
                                    <div className="flex justify-center gap-2 mt-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setNewOwnPhoto("");
                                          setOwnerUploadError("");
                                          logSystemMsg("OWNER_UPLOAD_CLEAR: Evacuated owner photo registry.");
                                        }}
                                        className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer"
                                      >
                                        Clear Image
                                      </button>
                                      <label
                                        htmlFor="owner-photo-upload"
                                        className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 rounded px-2.5 py-1 text-[10px] font-bold uppercase cursor-pointer"
                                      >
                                        Replace File
                                      </label>
                                    </div>
                                  </div>
                                ) : (
                                  <label htmlFor="owner-photo-upload" className="cursor-pointer space-y-1 text-center w-full block">
                                    <Upload size={24} className="mx-auto text-slate-400 mb-1 animate-bounce" />
                                    <span className="text-xs font-bold text-slate-700 block text-center">DRAG FILE HERE OR CLICK TO BROWSE</span>
                                    <span className="text-[10px] text-slate-400 block text-center uppercase font-mono">png, jpg, webp up to 5mb</span>
                                  </label>
                                )}
                                
                                {ownerUploadError && (
                                  <div className="absolute bottom-1 left-2 right-2 text-[10.5px] font-bold text-red-600 bg-red-50 py-0.5 rounded border border-red-200 uppercase font-mono tracking-tight text-center">
                                    ⚠️ {ownerUploadError}
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Manual Link Input & Live Preview */}
                            <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col justify-between">
                              <div>
                                <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono text-left">
                                  IMAGE LINK / FALLBACK URL:
                                </span>
                                <input 
                                  type="text" 
                                  value={newOwnPhoto.startsWith('data:') ? "" : newOwnPhoto}
                                  onChange={e => {
                                    setNewOwnPhoto(e.target.value);
                                    setOwnerUploadError("");
                                    if (e.target.value) {
                                      logSystemMsg("OWNER_PHOTO_LINK: Manually parsed remote photo pointer.");
                                    }
                                  }}
                                  placeholder="https://images.unsplash.com/..." 
                                  className="w-full border border-slate-300 rounded-lg p-2 bg-slate-50 text-slate-900 focus:ring-1 focus:ring-blue-500 outline-none text-[11px] font-mono"
                                />
                              </div>

                              <div className="flex items-center gap-3 mt-2 pt-2 border-t border-slate-100">
                                <div className="w-12 h-12 bg-slate-100 rounded-full border border-slate-300 overflow-hidden shrink-0 flex items-center justify-center">
                                  {newOwnPhoto ? (
                                    <img 
                                      src={newOwnPhoto} 
                                      alt="Preview" 
                                      className="w-full h-full object-cover"
                                      onError={() => {
                                        setOwnerUploadError("PREVIEW_ERROR: IMAGE RECON LOSS");
                                      }}
                                    />
                                  ) : (
                                    <span className="text-[10px] font-mono text-slate-400">NULL</span>
                                  )}
                                </div>
                                <div className="text-left">
                                  <span className="block text-[10px] font-bold text-slate-700 uppercase">Live Preview</span>
                                  <span className="block text-[9px] text-[#00f0ff] bg-slate-900 px-1.5 py-0.5 rounded font-mono uppercase">
                                    {newOwnPhoto ? "NODE_RESOLVED" : "EMPTY_STREAM"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block font-bold mb-1 text-xs text-slate-700">BIO / MOTTO:</label>
                          <textarea 
                            value={newOwnBio}
                            onChange={e => setNewOwnBio(e.target.value)}
                            placeholder="Motto for the 2026 auction draft pools..." 
                            rows={3}
                            className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                          />
                        </div>

                        <div>
                          <label className="block font-bold mb-1 text-xs text-slate-700">FRANCHISE TEAM LOGO URL:</label>
                          <input 
                            type="text" 
                            value={newOwnLogo}
                            onChange={e => setNewOwnLogo(e.target.value)}
                            placeholder="https://images.unsplash.com/... (Logo URL)" 
                            className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs font-mono"
                          />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center bg-slate-200/50 p-4 rounded-xl border border-slate-200 gap-3 mt-4">
                          <div className="text-[11px] text-slate-600 font-mono">
                            * Inputting values stores directly to virtual sandbox state representation.
                          </div>
                          <button 
                            type="submit" 
                            className="bg-slate-900 text-white hover:bg-blue-600 rounded-xl px-6 py-2.5 font-bold uppercase text-xs transition-colors tracking-wider shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
                          >
                            Insert Franchise Owner Profile
                          </button>
                        </div>
                      </form>
                    </>
                  ) : (
                    <div className="border border-red-500/30 bg-red-50/10 rounded-2xl p-6 text-center space-y-4">
                      <div className="text-red-500 font-bold uppercase tracking-wider flex items-center justify-center space-x-2">
                        <span>🔒 WEBSITE OWNER AUTHENTICATION MANDATORY</span>
                      </div>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Modifying the team franchise directory requires verified website owner credentials.
                      </p>
                      <div className="max-w-xs mx-auto flex gap-2">
                        <input 
                           type="password"
                          placeholder="ENTER PASSWORD TO EDIT OWNERS..."
                          value={adminPassword}
                          onChange={e => setAdminPassword(e.target.value)}
                          className="flex-1 border border-slate-300 rounded-lg p-2 bg-white text-slate-950 focus:ring-2 focus:ring-blue-500 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (adminPassword === ADMIN_PASS) {
                              setIsAdminAuthenticated(true);
                              logSystemMsg("AUTHENTICATED: Admin terminal active.");
                            } else {
                              alert("ACCESS EXPIRED OR INVALID PORTAL SIGNATURE.");
                              logSystemMsg("SECURITY_BREACH: Authentication rejected.");
                            }
                          }}
                          className="bg-slate-900 border border-slate-800 text-white hover:bg-blue-600 font-bold px-4 py-2 rounded-lg text-xs cursor-pointer select-none"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}            {/* VIEW: TEAMS ROSTERS */}
            {activeTab === 'teams' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-6">
                  <div className="space-y-1">
                    <h2 className="font-display font-black text-2xl uppercase tracking-tight text-slate-900 flex items-center gap-2">
                      <span>🛡️ Team Squads // ಫ್ರ್ಯಾಂಚೈಸ್ ತಂಡಗಳು</span>
                    </h2>
                    <p className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
                      Database Streamed Franchise Rosters for Bandhavya Trophy 2026
                    </p>
                  </div>
                  <span className="font-mono text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded font-bold">PAGE_TEAM</span>
                </div>

                {!selectedTeamName ? (
                  /* 1. GRID LIST OF ALL 12 TEAMS */
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between items-center bg-slate-900 border border-slate-800 p-4 rounded-xl gap-3">
                      <span className="text-xs font-mono text-[#00f0ff] uppercase tracking-wider font-black">
                        ● TEAM_FRANCHISE_MATRIX
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={handleDownloadRostersCSV}
                          className="bg-slate-950 hover:bg-[#ff007f] hover:text-white text-[#00f0ff] border border-[#00f0ff] hover:border-[#ff007f] font-mono font-bold text-[10px] px-3 py-1.5 rounded-md transition-all cursor-pointer uppercase"
                        >
                          <span>DOWNLOAD_TEAMS_DATA.csv</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
                      {teamsData.map(team => {
                        // Find matching owner in the owners array
                        const teamOwner = owners.find(o => 
                          o.team_name.toLowerCase().trim() === team.name.toLowerCase().trim() ||
                          team.name.toLowerCase().trim().includes(o.team_name.toLowerCase().trim()) ||
                          o.team_name.toLowerCase().trim().includes(team.name.toLowerCase().trim())
                        );

                        // Calculate synced players count
                        const teamPlayers = players.filter(p => {
                          const codeNum = parseInt(p.player_code, 10);
                          const isAssignedByCode = !isNaN(codeNum) && team.roster.includes(codeNum);
                          const isAssignedById = team.roster.includes(-p.id);
                          return p.payment_status === 'paid' && (isAssignedByCode || isAssignedById);
                        });

                        const isUserOwned = canEditTeam(team.name);

                        return (
                          <div 
                            key={team.name}
                            onClick={() => {
                              setSelectedTeamName(team.name);
                              setIsEditingRoster(false); // Default to read mode first
                            }}
                            className={`group bg-white border rounded-2xl p-5 hover:shadow-xl hover:border-blue-500 transition-all cursor-pointer flex flex-col justify-between hover:-translate-y-1 relative overflow-hidden ${
                              isUserOwned ? 'border-blue-500 shadow-md' : 'border-slate-200'
                            }`}
                          >
                            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-blue-600 via-pink-500 to-[#00f0ff] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            
                            {isUserOwned && (
                              <div className="absolute right-0 top-0 bg-[#00f0ff] text-slate-950 font-mono text-[8px] font-black tracking-widest px-2.5 py-1 uppercase rounded-bl-xl border-l border-b border-[#00f0ff] shadow-sm z-20">
                                ⚡ ADMIN ACCESS
                              </div>
                            )}

                            <div>
                              <div className="flex items-start gap-4 mb-4">
                                {getTeamLogoSVG(
                                 team.name, 
                                 teamOwner ? getOwnerPhotos(teamOwner.photo_url).logo || team.logoUrl : team.logoUrl, 
                                 team.customInitials, 
                                 team.customColorPrimary, 
                                 team.customColorSecondary
                               )}
                                <div className="space-y-1">
                                  <h4 className="font-display font-black text-slate-900 text-sm group-hover:text-blue-600 transition-colors uppercase leading-tight pr-12">
                                    {team.name}
                                  </h4>
                                  <span className="inline-block bg-slate-900 text-[#00f0ff] font-mono text-[9px] px-2 py-0.5 rounded uppercase font-bold tracking-widest">
                                    {team.roster.length} SLOTS APPROVED
                                  </span>
                                </div>
                              </div>

                              <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-400 font-semibold uppercase text-[10px]">Franchise Owner:</span>
                                  <span className="text-slate-800 font-bold truncate max-w-[150px]">
                                    {teamOwner ? teamOwner.name : "TBA // Not Assigned"}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-400 font-semibold uppercase text-[10px]">Active Verified:</span>
                                  <span className="font-mono text-blue-600 font-black bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                                    {teamPlayers.length} / {team.roster.length} Synced
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button className="w-full mt-4 bg-slate-900 hover:bg-blue-600 text-white font-bold text-[10px] uppercase py-2 rounded-xl transition-colors tracking-widest font-mono cursor-pointer">
                              {isUserOwned ? "ADMIN PROTOCOLS UNLOCKED ⚡" : "View 🔍"}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* WEBSITE ADMINISTRATOR SQUAD ACCESS CONTROL TERMINAL - BOTTOM OF TEAMS VIEW */}
                    {isAdminAuthenticated ? (
                      <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-2xl p-6 relative overflow-hidden text-slate-100 shadow-md mt-6">
                        <div className="absolute top-0 right-0 p-3 opacity-5">
                          <Cpu size={140} className="text-emerald-400" />
                        </div>
                        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                          <div>
                            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-black block mb-1">
                              ● SECURITY PROTOCOLS: ACTIVE
                            </span>
                            <h3 className="text-lg font-display font-black uppercase tracking-tight text-white">
                              Website Admin Session // ನಿರ್ವಾಹಕ ಲಾಗಿನ್ ಆಗಿದೆ
                            </h3>
                            <p className="text-xs text-slate-400 max-w-xl leading-relaxed mt-1">
                              Authenticated as Website Administrator. Team alterations, open draft slot allocations, and direct player-to-squad binding permissions are unlocked globally across all 12 franchises.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setIsAdminAuthenticated(false);
                              setIsEditingRoster(false);
                              logSystemMsg("[🛰️] DE-AUTHORIZED: Administrative session closed.");
                            }}
                            className="bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-200 hover:text-white font-mono font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer select-none self-start sm:self-center uppercase"
                          >
                            LOCK TERMINAL
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden text-slate-100 shadow-md mt-6">
                        <div className="absolute top-0 right-0 p-3 opacity-5">
                          <Cpu size={140} className="text-[#00f0ff]" />
                        </div>
                        
                        <div className="relative z-10 space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div>
                              <span className="text-[10px] font-mono text-[#00f0ff] uppercase tracking-widest font-black block mb-1">
                                ● WEBSITE ADMINISTRATOR ACCESS TERMINAL
                              </span>
                              <h3 className="text-lg font-display font-black uppercase tracking-tight text-white">
                                Franchise Squad Editor Gateway // ವೆಬ್‌ಸೈಟ್ ನಿರ್ವಾಹಕ ದೃಢೀಕರಣ
                              </h3>
                              <p className="text-xs text-slate-400 max-w-xl leading-relaxed mt-1">
                                Unlock team squads to add slots, re-assign players, and modify draft configs. Provide the website administrator password to establish editing session privileges.
                              </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-2 self-start md:self-center">
                              <input 
                                type="password"
                                placeholder="ENTER ADMIN PASSWORD..."
                                value={adminPassword}
                                onChange={e => setAdminPassword(e.target.value)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') {
                                    if (adminPassword === ADMIN_PASS) {
                                      setIsAdminAuthenticated(true);
                                      logSystemMsg("AUTHENTICATED: Admin session verified on Squad tab.");
                                    } else {
                                      alert("INVALID MASTER SECURITY CODE.");
                                      logSystemMsg("SECURITY_BREACH: Failed admin credentials on Squad tab.");
                                    }
                                  }
                                }}
                                className="border border-slate-700 bg-slate-900 text-white rounded-xl p-2.5 focus:ring-2 focus:ring-[#00f0ff] focus:border-transparent text-xs font-mono w-56 placeholder-slate-500"
                              />
                              <button
                                onClick={() => {
                                  if (adminPassword === ADMIN_PASS) {
                                    setIsAdminAuthenticated(true);
                                    logSystemMsg("AUTHENTICATED: Admin session verified on Squad tab.");
                                  } else {
                                    alert("INVALID MASTER SECURITY CODE.");
                                    logSystemMsg("SECURITY_BREACH: Failed admin credentials on Squad tab.");
                                  }
                                }}
                                className="bg-[#00f0ff] text-slate-950 font-mono font-extrabold hover:bg-white text-xs px-4 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                              >
                                DECRYPT PRIVILEGES
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* 2. SPECIFIC SQUAD HUB VIEW */
                  (() => {
                    const team = teamsData.find(t => t.name === selectedTeamName)!;
                    
                    // Find owner
                    const teamOwner = owners.find(o => 
                      o.team_name.toLowerCase().trim() === team.name.toLowerCase().trim() ||
                      team.name.toLowerCase().trim().includes(o.team_name.toLowerCase().trim()) ||
                      o.team_name.toLowerCase().trim().includes(team.name.toLowerCase().trim())
                    );

                    // Find players
                    const matchedPlayers = players.filter(p => {
                      const codeNum = parseInt(p.player_code, 10);
                      const isAssignedByCode = !isNaN(codeNum) && team.roster.includes(codeNum);
                      const isAssignedById = team.roster.includes(-p.id);
                      return isAssignedByCode || isAssignedById;
                    });

                    const isEditableByCurrentUser = canEditTeam(team.name);

                    return (
                      <div className="space-y-6">
                        {/* Squad Navigation & Permission Header */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white border border-slate-200 p-5 rounded-2xl shadow-xs">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
                            <button 
                              onClick={() => setSelectedTeamName(null)}
                              className="bg-slate-900 hover:bg-blue-600 text-white font-mono font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-800 transition-colors flex items-center gap-2 cursor-pointer select-none"
                            >
                              <span>◀</span>
                              <span>BACK</span>
                            </button>
                            <div className="flex items-center gap-3">
                              {getTeamLogoSVG(
                                team.name, 
                                teamOwner ? getOwnerPhotos(teamOwner.photo_url).logo || team.logoUrl : team.logoUrl, 
                                team.customInitials, 
                                team.customColorPrimary, 
                                team.customColorSecondary
                              )}
                              <div>
                                <h3 className="font-display font-black text-slate-900 text-lg md:text-xl uppercase tracking-tight">
                                  {team.name}
                                </h3>
                                <p className="text-xs text-slate-500 font-semibold font-sans uppercase">
                                  Squad Team Status: {matchedPlayers.filter(p => p.payment_status === 'paid').length} / {team.roster.length} Verified
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0">
                            <button
                              onClick={() => handleDownloadRosterImage(team.name)}
                              className="bg-slate-950 hover:bg-[#00f0ff] hover:text-slate-950 text-[#00f0ff] border-2 border-[#00f0ff] hover:border-transparent font-mono font-black text-[11px] px-3.5 py-2.5 rounded-xl transition-all shadow-[2px_2px_0px_#00f0ff] hover:shadow-[2px_2px_0px_#ffffff] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer select-none uppercase tracking-wider flex items-center justify-center gap-1.5"
                            >
                              <span>📥</span>
                              <span>DOWNLOAD SQUAD IMAGE</span>
                            </button>

                            {/* Editable Squad Actions */}
                            {isEditableByCurrentUser && (
                              <div className="flex flex-wrap items-center gap-2">
                                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-xs text-emerald-800 font-sans flex items-center gap-2 animate-pulse">
                                  <span className="text-emerald-500">●</span>
                                  <strong>ADMIN ACCESS ENABLED</strong>
                                </div>
                                <button
                                  onClick={() => setIsEditingRoster(!isEditingRoster)}
                                  className={`font-mono font-bold text-xs px-4 py-2.5 rounded-xl border transition-all flex items-center gap-2 cursor-pointer select-none ${
                                    isEditingRoster 
                                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-500 shadow-md'
                                      : 'bg-blue-600 text-white hover:bg-blue-700 border-blue-500 shadow-md'
                                  }`}
                                >
                                  {isEditingRoster ? (
                                  <>
                                    <Check size={14} />
                                    <span>LOCK & SEAL TEAM</span>
                                  </>
                                ) : (
                                  <>
                                    <Edit3 size={14} />
                                    <span>EDIT SQUAD TEAM</span>
                                  </>
                                )}
                              </button>
                              {/* Slots locked to 10 players maximum */}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                          {/* Left Column: Owner Card */}
                          <div className="lg:col-span-1 space-y-6">
                            <div className="bg-white border border-slate-200 rounded-2xl p-5 text-slate-800 shadow-sm flex flex-col justify-between">
                              <div>
                                <span className="block text-[9px] font-mono text-blue-600 uppercase tracking-widest font-black mb-3">
                                  👑 SQUAD FRANCHISE OWNER // ಮಾಲೀಕರು
                                </span>

                                {teamOwner ? (
                                  <div className="space-y-4 font-sans text-xs">
                                    {(() => {
                                      const { portrait, logo } = getOwnerPhotos(teamOwner.photo_url);
                                      return (
                                        <div className="relative w-24 h-24 mx-auto">
                                          <img 
                                            src={portrait} 
                                            alt={teamOwner.name}
                                            className="w-24 h-24 object-cover border-4 border-slate-200 shadow-lg rounded-full"
                                          />
                                          {logo && (
                                            <img 
                                              src={logo} 
                                              alt="Team Logo" 
                                              className="w-8 h-8 object-cover border-2 border-slate-200 rounded-full absolute -bottom-1 -right-1 shadow-lg bg-white"
                                              title="Team Franchise Logo"
                                            />
                                          )}
                                        </div>
                                      );
                                    })()}
                                    <h4 className="font-display font-extrabold text-slate-900 text-center text-sm uppercase">
                                      {teamOwner.name}
                                    </h4>
                                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                                      <div>
                                        <span className="text-slate-500 font-bold block uppercase text-[9px]">BIO / TEAM MISSION:</span>
                                        <p className="text-slate-600 text-[10.5px] leading-relaxed italic">
                                          "{teamOwner.bio || 'Representing the proud MCC tournament structure with honour.'}"
                                        </p>
                                      </div>
                                      <div>
                                        <span className="text-slate-500 font-bold block uppercase text-[9px]">CONTACT INFO:</span>
                                        <span className="text-blue-600 font-mono text-[10px] select-all font-bold">
                                          {teamOwner.contact_info || '+91 99999 99999'}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="border border-dashed border-slate-300 bg-slate-50/50 rounded-xl p-6 text-center space-y-3 font-sans">
                                    <span className="block text-2xl">🤝</span>
                                    <h4 className="font-display font-extrabold text-slate-800 text-xs uppercase">
                                      Owner TBA
                                    </h4>
                                    <p className="text-[10px] text-slate-500 leading-relaxed">
                                      No franchise owner registered with team name <strong className="text-blue-600">"{team.name}"</strong> in database.
                                    </p>
                                    <button 
                                      onClick={() => setActiveTab('owners')}
                                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[9px] uppercase px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                    >
                                      Register Owner Now
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* TEAM IDENTITY & LOGO EXTRACTED DYNAMICALLY FROM OWNER REGISTRY */}
                          </div>

                          {/* Right Column: Player Roster Grid */}
                          <div className="lg:col-span-3 space-y-4">
                            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                              <h4 className="font-display font-black text-sm uppercase tracking-wide text-slate-800">
                                🏏 Roster Playbook ({team.roster.length} Core Slots)
                              </h4>
                              <span className="font-mono text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold uppercase">
                                {isEditingRoster ? "🔒 ACTIVE EDIT MODE" : "SYNCED_LEDBY_DB"}
                              </span>
                            </div>

                            {/* 1. READ ONLY GRID VIEW */}
                            {!isEditingRoster && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 font-sans">
                                {team.roster.map((rosterCode, idx) => {
                                  // Try to find player in matchedPlayers list (matching parsed p.player_code)
                                  const player = matchedPlayers.find(p => {
                                    if (rosterCode < 0) {
                                      return p.id === -rosterCode;
                                    }
                                    const codeNum = parseInt(p.player_code, 10);
                                    return !isNaN(codeNum) && codeNum === rosterCode;
                                  });

                                  const isPaid = player?.payment_status === 'paid';

                                  if (player && isPaid) {
                                    return (
                                      <div 
                                        key={`${rosterCode}-${idx}`}
                                        className="bg-slate-50 border-2 border-blue-500 rounded-2xl p-4 shadow-sm relative flex flex-col justify-between hover:shadow-md transition-all"
                                      >
                                        <div className="absolute right-2 top-2 font-mono text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-black uppercase border border-emerald-200">
                                          VERIFIED
                                        </div>
                                        
                                        <div>
                                          <div className="flex justify-center mb-3">
                                            <img 
                                              src={player.photo_url} 
                                              alt={player.name}
                                              className="w-16 h-16 object-cover border-2 border-blue-500 shadow-md rounded-xl bg-white"
                                            />
                                          </div>
                                          <div className="text-[9px] font-mono bg-slate-900 text-[#00f0ff] py-0.5 rounded text-center font-bold tracking-widest uppercase mb-1.5">
                                            ROSTER CODE: #{player && isNaN(parseInt(player.player_code, 10)) ? player.player_code : (rosterCode < 0 ? 'PENDING' : String(rosterCode).padStart(3, '0'))}
                                          </div>
                                          <h5 className="font-display font-extrabold text-xs text-center text-slate-900 uppercase">
                                            {player.name}
                                          </h5>
                                          {player.role && (
                                            <div className="text-center mt-1">
                                              <span className="inline-block bg-blue-50 text-blue-700 text-[9px] font-bold tracking-wider px-2 py-0.5 rounded border border-blue-100 uppercase">
                                                {player.role === "Wicket Keeper" ? "🧤 Wicket Keeper" :
                                                 player.role === "Batsman" ? "🏏 Batsman" :
                                                 player.role === "Bowler" ? "⚡ Bowler" :
                                                 player.role === "Allrounder" ? "🔥 Allrounder" : player.role}
                                              </span>
                                            </div>
                                          )}
                                        </div>

                                        <div className="border-t border-slate-200 mt-2.5 pt-2 text-[10px] space-y-0.5 text-slate-600">
                                          <div className="flex justify-between">
                                            <span className="text-slate-400 font-semibold uppercase text-[8px]">Village:</span>
                                            <span className="font-bold text-slate-800">{player.village}</span>
                                          </div>
                                          <div className="flex justify-between">
                                            <span className="text-slate-400 font-semibold uppercase text-[8px]">Phone:</span>
                                            <span className="font-mono font-bold text-blue-600 select-all">{player.phone}</span>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  } else if (player) {
                                    // Player exists but not paid
                                    return (
                                      <div 
                                        key={`${rosterCode}-${idx}`}
                                        className="bg-slate-50 border border-amber-300 rounded-2xl p-4 shadow-sm relative flex flex-col justify-between opacity-85 hover:opacity-100 transition-opacity"
                                      >
                                        <div className="absolute right-2 top-2 font-mono text-[8px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-black uppercase border border-amber-200 animate-pulse">
                                          UNPAID_SIG
                                        </div>
                                        
                                        <div>
                                          <div className="flex justify-center mb-3">
                                            <img 
                                              src={player.photo_url} 
                                              alt={player.name}
                                              className="w-16 h-16 object-cover border-2 border-amber-300 shadow-md rounded-xl bg-white grayscale"
                                            />
                                          </div>
                                          <div className="text-[9px] font-mono bg-amber-950 text-amber-400 py-0.5 rounded text-center font-bold tracking-widest uppercase mb-1.5">
                                            DRAFT SLOT: #{player && isNaN(parseInt(player.player_code, 10)) ? player.player_code : (rosterCode < 0 ? 'PENDING' : String(rosterCode).padStart(3, '0'))}
                                          </div>
                                          <h5 className="font-display font-extrabold text-xs text-center text-slate-900 uppercase">
                                            {player.name}
                                          </h5>
                                          <div className="text-center mt-1 text-[9px] text-amber-600 font-bold uppercase tracking-wider">
                                            Awaiting Verification
                                          </div>
                                        </div>

                                        <div className="border-t border-slate-200 mt-2.5 pt-2 text-[10px] space-y-0.5 text-slate-600">
                                          <div className="flex justify-between">
                                            <span className="text-slate-400 font-semibold uppercase text-[8px]">Village:</span>
                                            <span className="font-bold text-slate-800">{player.village}</span>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  } else {
                                    // No player registered with this code
                                    return (
                                      <div 
                                        key={`${rosterCode}-${idx}`}
                                        className="border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-2xl p-4 relative flex flex-col justify-between opacity-60 hover:opacity-100 transition-opacity"
                                      >
                                        <div className="absolute right-2 top-2 font-mono text-[7.5px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-semibold uppercase">
                                          OPEN_SLOT
                                        </div>

                                        <div>
                                          <div className="flex justify-center mb-3">
                                            <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                                              👤
                                            </div>
                                          </div>
                                          <div className="text-[9px] font-mono bg-slate-200 text-slate-600 py-0.5 rounded text-center font-bold tracking-widest uppercase mb-1.5">
                                            SLOT CODE: #{String(rosterCode).padStart(3, '0')}
                                          </div>
                                          <h5 className="font-display font-extrabold text-xs text-center text-slate-400 uppercase italic">
                                            Awaiting Draft
                                          </h5>
                                          <p className="text-[9.5px] text-slate-500 text-center mt-1 leading-tight">
                                            Not yet synced from db registry.
                                          </p>
                                        </div>
                                      </div>
                                    );
                                  }
                                })}
                              </div>
                            )}

                            {/* 2. INTERACTIVE SQUAD SQUEEZE ROSTER EDITOR */}
                            {isEditingRoster && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 font-mono">
                                {team.roster.map((rosterCode, idx) => {
                                  // Find current player in matchedPlayers list
                                  const player = matchedPlayers.find(p => {
                                    if (rosterCode < 0) {
                                      return p.id === -rosterCode;
                                    }
                                    const codeNum = parseInt(p.player_code, 10);
                                    return !isNaN(codeNum) && codeNum === rosterCode;
                                  });

                                  return (
                                    <div 
                                      key={`edit-${rosterCode}-${idx}`}
                                      className="bg-white border-2 border-slate-950 p-4 relative flex flex-col justify-between shadow-[3px_3px_0px_#ff007f] hover:shadow-[5px_5px_0px_#ff007f] transition-all duration-150 rounded-none"
                                    >
                                      {/* Slots are fixed to exactly 10 players */}
                                      
                                      <div className="space-y-3">
                                        <div className="text-[9px] font-mono bg-[#ff007f] text-black py-1 px-2 font-black tracking-widest flex justify-between items-center">
                                          <span>SLOT_SYS_#{idx + 1}</span>
                                          <span>ADDR: {rosterCode || "EMPTY_NODE"}</span>
                                        </div>
 
                                        {/* Player Display Preview */}
                                        <div className="flex items-center gap-3 bg-slate-50 p-2.5 border border-slate-200 min-h-[64px]">
                                          {player ? (
                                            <>
                                              <img 
                                                src={player.photo_url} 
                                                alt={player.name}
                                                className="w-10 h-10 object-cover border border-[#00f0ff] shadow-[1px_1px_0px_#ff007f] rounded-none"
                                              />
                                              <div className="text-left leading-tight">
                                                <h5 className="font-black text-[11px] text-slate-950 uppercase line-clamp-1">
                                                  {player.name}
                                                </h5>
                                                <span className="text-[9px] text-slate-600 font-mono block">
                                                  {player.role || "NO_ROLE"} • {player.village.toUpperCase()}
                                                </span>
                                                <span className={`text-[8px] font-black uppercase font-mono tracking-widest ${player.payment_status === 'paid' ? 'text-blue-600' : 'text-[#ff007f]'}`}>
                                                  {player.payment_status === 'paid' ? "● VERIFIED_SYS" : "● UNPAID_SEC"}
                                                </span>
                                              </div>
                                            </>
                                          ) : (
                                            <>
                                              <div className="w-10 h-10 bg-white border border-[#ff007f] flex items-center justify-center text-[#ff007f] text-sm font-bold font-mono">
                                                [?]
                                              </div>
                                              <div className="text-left leading-tight">
                                                <h5 className="font-black text-[11px] text-slate-500 uppercase italic">
                                                  SYS_EMPTY_SLOT
                                                </h5>
                                                <span className="text-[9px] text-slate-500 font-mono block">
                                                  AWAITING_DRAFT_ALLOCATION
                                                </span>
                                              </div>
                                            </>
                                          )}
                                        </div>
 
                                        {/* Dropdown Player Select */}
                                        <div className="space-y-1">
                                          <label className="text-[8.5px] font-black text-blue-600 uppercase font-mono tracking-widest">DRAFT_ASSIGNMENT_PROTOCOL:</label>
                                          <select
                                            value={player ? player.id : ""}
                                            onChange={e => {
                                              const val = e.target.value;
                                              handleUpdateSlot(team.name, idx, val ? Number(val) : null);
                                            }}
                                            className="w-full bg-white text-slate-950 border border-slate-300 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 font-mono text-xs rounded-none p-2 cursor-pointer uppercase tracking-tight"
                                          >
                                            <option value="" className="bg-white text-slate-500">🚫 DISCONNECT SLOT (RELEASE_SYSTEM)</option>
                                            
                                            {/* Unassigned Paid Players */}
                                            <optgroup label="✨ UNASSIGNED_ACTIVE_NODES" className="bg-white text-emerald-600 font-bold">
                                              {players
                                                .filter(p => p.payment_status === 'paid')
                                                .filter(p => {
                                                  // Must not be assigned to this index currently
                                                  if (player && p.id === player.id) return false;
                                                  // Find if assigned to any team roster
                                                  const isAssigned = teamsData.some(t => {
                                                    const codeNum = parseInt(p.player_code, 10);
                                                    const isAssignedByCode = !isNaN(codeNum) && t.roster.includes(codeNum);
                                                    const isAssignedById = t.roster.includes(-p.id);
                                                    return isAssignedByCode || isAssignedById;
                                                  });
                                                  return !isAssigned;
                                                })
                                                .map(p => (
                                                  <option key={p.id} value={p.id} className="bg-white text-slate-900">
                                                    SYS_{p.player_code} // {p.name.toUpperCase()} [{p.role?.toUpperCase() || "N/A"}] - {p.village.toUpperCase()}
                                                  </option>
                                                ))
                                              }
                                            </optgroup>
 
                                            {/* All Other Registered Players */}
                                            <optgroup label="👥 DIRECTORY::ALL_DRAFT_NODES" className="bg-white text-blue-600 font-bold">
                                              {players
                                                .filter(p => {
                                                  // Exclude already selected
                                                  if (player && p.id === player.id) return false;
                                                  return true;
                                                })
                                                .map(p => {
                                                  const codeNum = parseInt(p.player_code, 10);
                                                  const alreadyAssignedTeam = teamsData.find(t => {
                                                    const isAssignedByCode = !isNaN(codeNum) && t.roster.includes(codeNum);
                                                    const isAssignedById = t.roster.includes(-p.id);
                                                    return isAssignedByCode || isAssignedById;
                                                  });
                                                  const labelPrefix = alreadyAssignedTeam ? `[${alreadyAssignedTeam.name.toUpperCase()}] ` : "";
                                                  return (
                                                    <option key={p.id} value={p.id} className="bg-white text-slate-900">
                                                      {labelPrefix}{p.name.toUpperCase()} // STATUS:{p.payment_status.toUpperCase()}
                                                    </option>
                                                  );
                                                })
                                              }
                                            </optgroup>
                                          </select>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            {/* ABSOLUTE OFF-SCREEN RENDER SYSTEM FOR IMAGE GENERATION */}
                            <div 
                              id={`poster-container-${team.name.replace(/\s+/g, '-')}`}
                              style={{ 
                                width: "900px", 
                                position: "fixed", 
                                left: "-9999px", 
                                top: "-9999px", 
                                zIndex: -1000,
                                fontFamily: "'Inter', 'Noto Sans Kannada', 'Nirmala UI', 'Segoe UI', system-ui, sans-serif"
                              }}
                              className="bg-white text-slate-950 p-6 border-4 border-slate-950 relative overflow-hidden shadow-2xl"
                            >
                              {/* Glitch art scanlines & ambient effects */}
                              <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]"></div>
                              
                              {/* Cyan & Magenta corner accents */}
                              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#ff007f]"></div>
                              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#00f0ff]"></div>
                              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#00f0ff]"></div>
                              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#ff007f]"></div>

                              {/* Poster Header */}
                              <div className="text-center border-b-2 border-dashed border-slate-200 pb-4 mb-4">
                                <span className="text-[11px] text-blue-600 uppercase tracking-[0.3em] font-black block mb-1 font-mono">
                                  ⚡ MCC BANDHAVYA TROPHY 2026 ⚡
                                </span>
                                <h2 
                                  style={{ fontFamily: "'Noto Sans Kannada', 'Inter', 'Nirmala UI', 'Segoe UI', system-ui, sans-serif" }}
                                  className="text-3xl font-black text-slate-950 tracking-normal leading-relaxed py-1.5 mb-1"
                                >
                                  {team.name}
                                </h2>
                                <div className="h-[2px] w-48 bg-gradient-to-r from-transparent via-[#ff007f] to-transparent mx-auto mb-1"></div>
                                <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">
                                  OFFICIAL FRANCHISE TEAM BLUEPRINT
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-5">
                                {/* Left Column: Franchise details */}
                                <div className="col-span-1 bg-slate-50 border border-slate-200 p-4 rounded-none flex flex-col justify-start gap-4 relative">
                                  <div className="absolute top-0 right-0 text-[8px] bg-[#ff007f] text-black px-1.5 py-0.5 font-black uppercase tracking-wider">
                                    OWNER_CARD
                                  </div>
                                  <div className="space-y-3 text-center mt-2 w-full">
                                    <span className="block text-[9px] text-blue-600 uppercase tracking-widest font-black font-mono">
                                      👑 FRANCHISE OWNER // ಮಾಲೀಕರು
                                    </span>
                                    {teamOwner ? (
                                      <div className="space-y-4 font-sans text-xs">
                                        {(() => {
                                          const { portrait } = getOwnerPhotos(teamOwner.photo_url);
                                          return (
                                            <div className="relative w-28 h-28 mx-auto">
                                              <img 
                                                src={portrait} 
                                                alt={teamOwner.name}
                                                crossOrigin="anonymous"
                                                referrerPolicy="no-referrer"
                                                className="w-28 h-28 object-cover border-4 border-slate-200 shadow-lg rounded-full mx-auto"
                                              />
                                            </div>
                                          );
                                        })()}
                                        <h4 
                                          style={{ fontFamily: "'Noto Sans Kannada', 'Inter', 'Nirmala UI', 'Segoe UI', system-ui, sans-serif" }}
                                          className="font-sans font-extrabold text-slate-950 text-sm uppercase leading-tight"
                                        >
                                          {teamOwner.name}
                                        </h4>
                                        <div 
                                          style={{ fontFamily: "'Inter', 'Noto Sans Kannada', 'Nirmala UI', 'Segoe UI', system-ui, sans-serif" }}
                                          className="bg-white p-3 rounded-none border border-slate-200 space-y-2.5 text-left font-mono text-[10px]"
                                        >
                                          <div>
                                            <span className="text-slate-500 font-bold block uppercase text-[8px] tracking-wider">BIO / MISSION:</span>
                                            <p className="text-slate-600 leading-relaxed italic text-[11px]">
                                              "{teamOwner.bio || 'Representing the proud MCC structure with honour.'}"
                                            </p>
                                          </div>
                                          <div className="border-t border-slate-100 pt-2">
                                            <span className="text-slate-500 font-bold block uppercase text-[8px] tracking-wider">CONTACT:</span>
                                            <span className="text-blue-600 select-all font-bold text-[11px] font-mono">
                                              {teamOwner.contact_info || '+91 99999 99999'}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="border border-dashed border-slate-200 rounded-none p-5 text-center space-y-2 font-sans">
                                        <span className="block text-2xl">🤝</span>
                                        <h4 
                                          style={{ fontFamily: "'Noto Sans Kannada', 'Inter', 'Nirmala UI', 'Segoe UI', system-ui, sans-serif" }}
                                          className="font-sans font-extrabold text-slate-700 text-xs uppercase"
                                        >
                                          Owner TBA
                                        </h4>
                                        <p className="text-[10px] text-slate-500 leading-relaxed">
                                          No franchise owner registered with team name in database.
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                  <div className="border-t border-slate-200 pt-3 mt-auto text-center">
                                    <div className="text-[9px] text-blue-600 uppercase tracking-widest font-bold mb-1">
                                      TEAM METRICS:
                                    </div>
                                    <div className="text-xl font-black text-slate-950 font-mono">
                                      {matchedPlayers.length} / {team.roster.length}
                                    </div>
                                    <div className="text-[8px] text-slate-500 uppercase font-bold">
                                      Players Registered
                                    </div>
                                  </div>
                                </div>

                                {/* Right Column (spanning 2 cols): Player roster in order */}
                                <div className="col-span-2 space-y-3">
                                  <span className="block text-[9px] text-blue-600 uppercase tracking-widest font-black mb-1 font-mono">
                                    🏏 TEAM PLAYERS (IN ORDER_OF_DRAFT)
                                  </span>
                                  <div className="grid grid-cols-2 gap-2.5">
                                    {team.roster.map((rosterCode, idx) => {
                                      const player = matchedPlayers.find(p => {
                                        if (rosterCode < 0) {
                                          return p.id === -rosterCode;
                                        }
                                        const codeNum = parseInt(p.player_code, 10);
                                        return !isNaN(codeNum) && codeNum === rosterCode;
                                      });

                                      const slotNumStr = String(idx + 1).padStart(2, '0');

                                      if (player) {
                                        const isPaid = player.payment_status === 'paid';
                                        return (
                                          <div 
                                            key={`poster-player-${idx}`}
                                            style={{ fontFamily: "'Inter', 'Noto Sans Kannada', 'Nirmala UI', 'Segoe UI', system-ui, sans-serif" }}
                                            className="bg-slate-50 border border-slate-200 px-3 py-2.5 flex items-center gap-3 h-[82px] rounded-none"
                                          >
                                            <div className="text-[11px] font-black text-[#ff007f] font-mono w-5 shrink-0">
                                              #{slotNumStr}
                                            </div>
                                            <img 
                                              src={player.photo_url} 
                                              alt={player.name}
                                              crossOrigin="anonymous"
                                              referrerPolicy="no-referrer"
                                              className="w-11 h-11 object-cover border border-slate-200 bg-slate-100 shrink-0"
                                            />
                                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                              <h5 className="font-sans font-black text-xs text-slate-950 uppercase truncate leading-normal py-0.5">
                                                {player.name}
                                              </h5>
                                              <span className="text-[10px] text-slate-600 font-bold block truncate leading-normal py-0.5">
                                                {player.role || "Player"} • {player.village}
                                              </span>
                                              <span className={`text-[8.5px] font-black uppercase font-mono tracking-wider block leading-normal py-0.5 ${isPaid ? 'text-blue-600' : 'text-amber-600'}`}>
                                                {isPaid ? "● VERIFIED" : "● UNPAID_SEC"}
                                              </span>
                                            </div>
                                          </div>
                                        );
                                      } else {
                                        return (
                                          <div 
                                            key={`poster-empty-${idx}`}
                                            style={{ fontFamily: "'Inter', 'Noto Sans Kannada', 'Nirmala UI', 'Segoe UI', system-ui, sans-serif" }}
                                            className="bg-slate-100 border border-dashed border-slate-200 px-3 py-2.5 flex items-center gap-3 opacity-70 h-[82px] rounded-none"
                                          >
                                            <div className="text-[11px] font-black text-slate-400 font-mono w-5 shrink-0">
                                              #{slotNumStr}
                                            </div>
                                            <div className="w-11 h-11 bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-400 text-xs font-bold font-mono shrink-0">
                                              [-]
                                            </div>
                                            <div className="flex-1 min-w-0 flex flex-col justify-center">
                                              <h5 className="font-sans font-bold text-xs text-slate-400 uppercase italic leading-normal py-0.5">
                                                EMPTY_SLOT
                                              </h5>
                                              <span className="text-[10px] text-slate-400 block truncate uppercase leading-normal font-bold py-0.5">
                                                Awaiting Draft Sync
                                              </span>
                                            </div>
                                          </div>
                                        );
                                      }
                                    })}
                                  </div>
                                </div>
                              </div>

                              {/* Poster Footer */}
                              <div className="border-t border-slate-200 pt-3 mt-4 flex justify-between items-center text-[8.5px] text-slate-500 font-mono">
                                <span>SYSTEM_IDENTITY_VERIFIED::TRUE</span>
                                <span>OFFICIAL DIGITAL DOCUMENT</span>
                                <span>GENERATED_BY_MCC_SYS_2026</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            )}
            {/* VIEW 3: PLAYER REGISTRATION */}
            {activeTab === 'register' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-6">
                  <h2 className="font-display font-black text-2xl uppercase tracking-tight text-slate-900">
                    🏏 Candidate Signup & Payment Checkout
                  </h2>
                  <span className="font-mono text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded font-bold">PAGE_03</span>
                </div>

                {!isAdminAuthenticated ? (
                  /* SIMPLE & STANDARD CLOSED REGISTRATION CARD */
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 md:p-12 text-center max-w-xl mx-auto shadow-sm my-6 font-sans">
                    <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto text-2xl mb-5 border border-rose-100">
                      🔒
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">
                      Registration is Closed
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed mb-6">
                      The public athlete registration period has concluded. Standard slot reservation and public sign-ups are currently suspended.
                    </p>
                    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs max-w-sm mx-auto">
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black mb-1">
                        FURTHER ASSISTANCE
                      </p>
                      <p className="text-sm text-slate-800 font-semibold">
                        For more information contact <a href="https://www.instagram.com/_mcc_cricketers?utm_source=qr&igsh=MTMwNWp1ZzhyaWp1Ng==" target="_blank" rel="noopener noreferrer" className="text-blue-600 font-black underline hover:text-blue-800 transition-colors">MCC instagram page</a>
                      </p>
                    </div>
                  </div>
                ) : (
                  <>
                    {regError && (
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 font-sans text-xs font-bold leading-relaxed flex items-center space-x-2 shadow-sm">
                        <AlertTriangle size={16} />
                        <span>ERROR REDIRECT: {regError}</span>
                      </div>
                    )}

                    <form onSubmit={handleProceedToPayment} className="space-y-4 font-sans text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold mb-1 text-slate-700">CANDIDATE LEGAL NAME:</label>
                      <input 
                        type="text" 
                        value={regName}
                        onChange={e => setRegName(e.target.value)}
                        placeholder="e.g. Ravi" 
                        className="w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-slate-700">VILLAGE NAME:</label>
                      <input 
                        type="text" 
                        value={regVillage}
                        onChange={e => setRegVillage(e.target.value)}
                        placeholder="e.g. Managondanahalli" 
                        className="w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1 text-slate-700">ACTIVE PHONELINE (MUST BE UNIQUE):</label>
                      <input 
                        type="text" 
                        value={regPhone}
                        onChange={e => setRegPhone(e.target.value)}
                        placeholder="e.g. 9876543210 (10 Digits)" 
                        maxLength={10}
                        className="w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold mb-1 text-slate-700">AADHAAR BIOMETRIC CODE (EXACTLY 12 DIGITS):</label>
                      <input 
                        type="text" 
                        value={regAadhaar}
                        onChange={e => setRegAadhaar(e.target.value)}
                        placeholder="e.g. 112233445566 (12 Digits)" 
                        maxLength={12}
                        className="w-full border border-slate-200 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-bold mb-1 text-slate-700">AGE METRIC:</label>
                        <input 
                          type="number" 
                          value={regAge}
                          onChange={e => setRegAge(Number(e.target.value))}
                          className="w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs"
                          required
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1 text-slate-700">JERSEY SIZE:</label>
                        <select 
                          value={regJersey}
                          onChange={e => setRegJersey(e.target.value)}
                          className="w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs font-bold"
                        >
                          <option value="S">S</option>
                          <option value="M">M</option>
                          <option value="L">L</option>
                          <option value="XL">XL</option>
                          <option value="2XL">2XL</option>
                          <option value="3XL">3XL</option>
                          <option value="4XL">4XL</option>
                          <option value="5XL">5XL</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1 text-slate-700">CRICKET ROLE:</label>
                        <select 
                          value={regRole}
                          onChange={e => setRegRole(e.target.value)}
                          className="w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-xs font-bold"
                        >
                          <option value="Batsman">🏏 BATSMAN</option>
                          <option value="Bowler">⚡ BOWLER</option>
                          <option value="Allrounder">🔥 ALLROUNDER</option>
                          <option value="Wicket Keeper">🧤 WICKET KEEPER</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1 text-slate-700">HEADSHOT AVATAR PHOTO (FAST UPLOADER):</label>
                    
                    {uploadError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-lg p-2.5 mb-2 font-mono text-[10px] uppercase font-bold flex items-center space-x-2 animate-pulse">
                        <AlertTriangle size={12} />
                        <span>{uploadError}</span>
                      </div>
                    )}

                    <div 
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-xl p-5 text-center transition-all duration-200 select-none relative ${
                        isDragging 
                          ? 'border-pink-500 bg-pink-50/20 shadow-[0_0_15px_rgba(236,72,153,0.3)] animate-pulse' 
                          : regPhoto 
                            ? 'border-emerald-500 bg-emerald-50/20' 
                            : 'border-slate-300 hover:border-blue-500 bg-slate-50'
                      }`}
                    >
                      <input 
                        type="file" 
                        id="player-photo-upload" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange} 
                      />

                      {regPhoto ? (
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-2">
                          <div className="relative group">
                            <img 
                              src={regPhoto} 
                              alt="Upload preview" 
                              className="w-20 h-20 rounded-xl object-cover border-2 border-emerald-500 shadow-md transition-transform group-hover:scale-105"
                              onError={() => {
                                setUploadError("INVALID LINK FORMAT: Unable to render preview.");
                              }}
                            />
                            <div className="absolute top-0 right-0 transform translate-x-1 -translate-y-1 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                              <CheckCircle2 size={12} />
                            </div>
                          </div>
                          
                          <div className="text-left space-y-1.5 font-sans">
                            <div className="text-xs font-bold text-slate-800 uppercase tracking-tight">Active Image Registered</div>
                            <p className="text-[10px] text-slate-500 leading-tight max-w-xs">
                              Binary stream successfully loaded. This profile picture will be utilized on your certified draft player card.
                            </p>
                            
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setRegPhoto("");
                                  setUploadError("");
                                  logSystemMsg("UPLOAD_CLEAR: Removed athlete photo.");
                                }}
                                className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded px-2.5 py-1 text-[10px] font-bold uppercase transition-colors cursor-pointer"
                              >
                                Clear Image
                              </button>
                              <label
                                htmlFor="player-photo-upload"
                                className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 rounded px-2.5 py-1 text-[10px] font-bold uppercase transition-colors cursor-pointer"
                              >
                                Replace File
                              </label>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <label 
                          htmlFor="player-photo-upload" 
                          className="flex flex-col items-center justify-center py-4 cursor-pointer group"
                        >
                          <div className="w-12 h-12 rounded-full bg-slate-200/60 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                            <Upload size={20} className="text-slate-600 group-hover:text-blue-600 transition-colors" />
                          </div>
                          <span className="font-extrabold tracking-tight text-xs text-slate-800 uppercase group-hover:text-blue-600 transition-colors">
                            Drag & Drop Portrait Here
                          </span>
                          <span className="text-[10px] text-slate-500 mt-0.5">
                            or <strong className="text-blue-600 underline group-hover:text-blue-700">browse local files</strong>
                          </span>
                          <span className="text-[19px] text-slate-400 mt-2 font-mono">
                            JPG, PNG, WEBP Up to 5MB Max.
                          </span>
                        </label>
                      )}
                    </div>
                  </div>

                  {/* STEP 2: CYBERNETIC MANUAL UPI TRANSFER MODULE */}
                  <div className="border border-sky-300 bg-sky-50 rounded-2xl p-5 space-y-4 shadow-sm font-sans">
                    <div className="flex items-center space-x-2 text-sky-800 font-extrabold uppercase tracking-wide text-xs">
                      <Landmark size={15} className="text-sky-600" />
                      <span>💸 STEP 2: TRANSFER FEE (₹100) VIA MANUAL UPI LINK</span>
                    </div>

                    <p className="text-[10px] text-sky-700 leading-relaxed">
                      Please initiate a transfer of exactly <strong className="text-sky-900 text-xs bg-white px-1.5 py-0.5 rounded border border-sky-200">₹100.00</strong> INR using your favorite UPI utility app (PhonePe, Google Pay, BHIM, Paytm) to the designated protocol address below.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center bg-white border border-sky-200 p-4 rounded-xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]">
                      <div className="sm:col-span-2 space-y-2">
                        <div>
                          <div className="text-[10px] font-bold text-sky-600 uppercase tracking-tight font-mono">TARGET UPI ADDR:</div>
                          <div className="flex items-center space-x-2 mt-0.5">
                            <span className="font-mono text-xs font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-1 rounded select-all cursor-pointer">
                              8088810027@axl
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText("8088810027@axl");
                                alert("UPI ID Copied to clipboard!");
                              }}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded border border-slate-700 hover:text-white transition-colors cursor-pointer"
                              title="Copy UPI ID"
                            >
                              <Clipboard size={12} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold text-sky-600 uppercase tracking-tight font-mono">ACCOUNT ENTITY:</div>
                          <div className="text-xs font-black text-sky-900 uppercase">MCC Juniors Academy</div>
                        </div>

                        <div>
                          <div className="text-[10px] font-bold text-sky-600 uppercase tracking-tight font-mono">TRANSMISSION FEE:</div>
                          <div className="text-xs font-black text-blue-600 uppercase">₹100.00 INR (100% SECURE)</div>
                        </div>
                      </div>

                      {/* Micro-simulation QR graphic */}
                      <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-sky-200 shadow-[0_0_10px_rgba(14,165,233,0.1)] relative">
                        <div className="w-16 h-16 bg-white border border-sky-300 rounded p-1 flex flex-col justify-between items-center relative overflow-hidden">
                          {/* Pseudo QR code block representation */}
                          <div className="grid grid-cols-5 gap-1 w-full h-full opacity-90 p-0.5">
                            <div className="bg-sky-500 rounded-sm"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-sky-500 rounded-sm"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-sky-500 rounded-sm"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-sky-500 rounded-sm"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-sky-500 rounded-sm"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-sky-500 rounded-sm"></div>
                            <div className="bg-sky-500 rounded-sm"></div>
                            <div className="bg-sky-200"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-slate-400 rounded-sm"></div>
                            <div className="bg-sky-500 rounded-sm"></div>
                          </div>
                          <div className="absolute inset-0 bg-white/90 flex items-center justify-center text-[8px] font-mono font-black text-sky-700 uppercase tracking-widest text-center px-1 font-sans">
                            PAY ₹100
                          </div>
                        </div>
                        <span className="text-[7.5px] text-sky-800 font-bold mt-1 uppercase text-center font-mono">UPI FAST PAY</span>
                      </div>
                    </div>

                    {/* UTR reference input */}
                    <div className="space-y-1.5 focus-within:ring-1 focus-within:ring-sky-400 rounded-xl transition-all">
                      <label className="block font-bold text-sky-800 uppercase tracking-wider text-[10px] font-mono flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                        <span>12-Digit UPI Transaction Reference ID (UTR / Ref No):</span>
                      </label>
                      <input 
                        type="text" 
                        value={regUtr}
                        onChange={e => setRegUtr(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 12-digit UTR ref code" 
                        maxLength={12}
                        required
                        className="w-full border border-sky-300 rounded-lg p-2.5 bg-white text-blue-900 font-mono placeholder:text-slate-400 focus:ring-1 focus:ring-sky-500 focus:border-sky-500 outline-none text-xs text-center tracking-widest font-black shadow-sm"
                      />
                      <span className="block text-[8.5px] text-sky-600 leading-tight">
                        ⚠️ **SYSTEM NOTICE:** Copy the correct 12-digit sequence of your transaction. False submissions will lead to registration rejection.
                      </span>
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white border border-blue-500 rounded-xl py-4 font-bold select-none cursor-pointer tracking-widest shadow-lg shadow-blue-600/20 active:scale-95 transition-all uppercase text-xs text-center font-display"
                  >
                    🚀 SUBMIT REGISTRATION FOR OWNER VERIFICATION
                  </button>
                </form>
              </>
                )}
              </div>
            )}

            {/* VIEW 4: REGISTERED PLAYERS LIST */}
            {activeTab === 'players' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-6">
                  <h2 className="font-display font-black text-2xl uppercase tracking-tight text-slate-900">
                    🏆 Registered Players // ಪಟ್ಟಿಯಲ್ಲಿರುವ ಆಟಗಾರರು
                  </h2>
                  <span className="font-mono text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded font-bold">PAGE_04</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-sans text-xs">
                  <div className="relative">
                    <Search className="absolute left-3 top-3.5 text-slate-400" size={16} />
                    <input 
                      type="text" 
                      value={playerSearchQuery}
                      onChange={e => setPlayerSearchQuery(e.target.value)}
                      placeholder="SEARCH PLAYER NAME KEYWORDS..." 
                      className="w-full border border-slate-300 rounded-xl p-3 pl-10 bg-white text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <select 
                      value={playerRoleFilter}
                      onChange={e => setPlayerRoleFilter(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-3 bg-white text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    >
                      <option value="ALL">FILTER BY CATEGORY: ALL ROLES</option>
                      <option value="Batsman">🏏 BATSMEN</option>
                      <option value="Bowler">⚡ BOWLERS</option>
                      <option value="Allrounder">🔥 ALLROUNDERS</option>
                      <option value="Wicket Keeper">🧤 WICKET KEEPERS</option>
                    </select>
                  </div>
                </div>

                {/* Grid filtered */}
                {(() => {
                  const verifiedPlayers = players.filter(p => p.payment_status === 'paid' || p.payment_status === 'awaiting_approval' || p.payment_status === 'rejected');
                  const searchedPlayers = verifiedPlayers.filter(p => 
                    p.name.toLowerCase().includes(playerSearchQuery.toLowerCase()) && 
                    (playerRoleFilter === 'ALL' || p.role === playerRoleFilter)
                  );

                  if (searchedPlayers.length === 0) {
                    return (
                      <div className="border border-dashed border-slate-300 rounded-xl p-8 text-center font-sans text-slate-500">
                        NO CANDIDATES MATCHING CRITERIA.
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {searchedPlayers.map(p => (
                        <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col justify-between relative">
                          <div className={`absolute right-2 top-2 font-semibold text-[9px] px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                            p.payment_status === 'paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            p.payment_status === 'awaiting_approval' ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse' :
                            'bg-rose-50 text-rose-700 border-rose-200'
                          }`}>
                            {p.payment_status === 'awaiting_approval' ? 'Awaiting Approval' : p.payment_status === 'paid' ? 'Verified paid' : 'Rejected'}
                          </div>
                          <div>
                            <div className="flex justify-center mb-3">
                              <img 
                                src={p.photo_url} 
                                alt={p.name} 
                                className="w-20 h-20 object-cover border-4 border-white shadow-md rounded-xl"
                              />
                            </div>
                            <div className={`text-[10px] font-mono py-1 rounded text-center font-bold tracking-widest uppercase mb-2 ${
                              p.payment_status === 'paid' ? 'bg-slate-900 text-[#00f0ff]' :
                              p.payment_status === 'awaiting_approval' ? 'bg-amber-950 text-amber-400' :
                              'bg-rose-950 text-rose-450 line-through'
                            }`}>
                              {p.payment_status === 'paid' ? `ROSTER CODE: #${p.player_code}` : 
                               p.payment_status === 'awaiting_approval' ? 'CODE: #AWAITING_APPROVAL' : 'CODE: #REJECTED'}
                            </div>
                            <h4 className="font-display font-extrabold text-sm text-center text-slate-900 uppercase">
                              {p.name}
                            </h4>
                            {p.role && (
                              <div className="text-center mt-1">
                                <span className="inline-block bg-blue-50 text-blue-700 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded border border-blue-100 uppercase">
                                  {p.role === "Wicket Keeper" ? "🧤 Wicket Keeper" :
                                   p.role === "Batsman" ? "🏏 Batsman" :
                                   p.role === "Bowler" ? "⚡ Bowler" :
                                   p.role === "Allrounder" ? "🔥 Allrounder" : p.role}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="border-t border-slate-200 mt-2 pt-2 space-y-1 text-[11px] font-sans text-slate-600">
                            <div className="flex justify-between">
                              <span className="text-slate-400">VILLAGE:</span>
                              <span className="font-bold text-slate-800">{p.village}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">PHONE:</span>
                              <span className="font-mono font-bold text-blue-600 select-all">{p.phone}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-400">AGE / JERSEY:</span>
                              <span className="font-bold text-slate-800">{p.age} YRS / {p.jersey_size}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}

                <div className="border border-slate-200 bg-slate-50 rounded-xl p-4 text-xs text-slate-500 leading-relaxed mt-6 shadow-sm">
                  📢 <strong>Note on privacy constraints:</strong> Public views omit crucial biometric identifiers like Aadhaar numbers. Administrative operators can unlock all remaining fields under the Admin View panel for drafting safety checks.
                </div>
              </div>
            )}

            {/* VIEW 5: ADMIN ACCESS */}
            {activeTab === 'admin' && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex justify-between items-center border-b border-slate-200 pb-3 mb-6">
                  <h2 className="font-display font-black text-2xl uppercase tracking-tight text-slate-900">
                    ⚙️ Operator Override Vault // ಗೌಪ್ಯ ಆಡಳಿತ ವಿಭಾಗ
                  </h2>
                  <span className="font-mono text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded font-bold">PAGE_05</span>
                </div>

                {!isAdminAuthenticated ? (
                  <div className="max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-8 space-y-4 font-sans text-xs shadow-md">
                    <div className="text-center text-blue-600 font-bold mb-2">
                      🔒 AUTH SITE LOGIN REQUIRED
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed text-center">
                      Operator entry keys are monitored. Provide system secrets to authenticate connection.
                    </p>
                    <div>
                      <label className="block font-bold mb-1 text-slate-700">ENTER PORTAL ACCESS SECRETS:</label>
                      <input 
                        type="password" 
                        value={adminPassword}
                        onChange={e => setAdminPassword(e.target.value)}
                        placeholder="SYSTEM KEY PASSWORD..." 
                        className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none text-xs"
                      />
                    </div>
                    <button 
                      onClick={() => {
                        if (adminPassword === ADMIN_PASS) {
                          setIsAdminAuthenticated(true);
                          logSystemMsg("AUTHENTICATED: Admin terminal active.");
                        } else {
                          alert("ACCESS EXPIRED OR INVALID PORTAL SIGNATURE.");
                          logSystemMsg("SECURITY_BREACH: Authentication rejected.");
                        }
                      }}
                      className="w-full bg-slate-900 text-white hover:bg-blue-600 rounded-xl py-3 font-bold uppercase transition-colors tracking-wider shadow-md hover:shadow-lg select-none cursor-pointer text-xs"
                    >
                      Authenticate Verification
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6 font-sans text-xs">
                    <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-xl shadow-sm">
                      <div className="text-xs font-mono text-[#00f0ff] font-medium uppercase">
                        STATUS: DECRYPT_ACCESS_GRANTED
                      </div>
                      <button 
                        onClick={() => {
                          setIsAdminAuthenticated(false);
                          setAdminPassword("");
                          logSystemMsg("VAULT_SEAL: Locked administrator console.");
                        }}
                        className="text-slate-900 bg-white hover:bg-rose-500 hover:text-white font-semibold text-xs px-3 py-1.5 rounded-lg select-none cursor-pointer transition-colors border border-slate-300 hover:border-rose-500"
                      >
                        LOCK VAULT
                      </button>
                    </div>

                    {/* PENDING UPI PAYMENT VERIFICATION QUEUE */}
                    <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-4 shadow-sm">
                      <div className="flex items-center justify-between border-b border-amber-200 pb-2.5 font-sans">
                        <div className="flex items-center space-x-2 text-amber-600 font-extrabold uppercase text-xs tracking-wide">
                          <Landmark size={15} className="text-amber-600" />
                          <span>📥 PENDING REGISTERED ATHLETES UPI VERIFICATION QUEUE ({players.filter(p => p.payment_status === 'awaiting_approval').length})</span>
                        </div>
                        <span className="text-[9px] text-amber-500 font-mono">ACTION_VERIFICATION_DECRYPT</span>
                      </div>

                      {(() => {
                        const pendingApprovalPlayers = players.filter(p => p.payment_status === 'awaiting_approval');
                        if (pendingApprovalPlayers.length === 0) {
                          return (
                            <div className="bg-white border border-amber-100 rounded-xl p-6 text-center text-amber-600/70 text-xs font-mono shadow-sm">
                              ✓ ALL UPI TRANSACTIONS ARE SYNCHRONIZED. NO PENDING OUTSTANDING APPROVAL QUEUES FOUND.
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-4 font-sans">
                            {pendingApprovalPlayers.map(p => (
                              <div key={p.id} className="bg-white border border-amber-200 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors hover:border-amber-400 shadow-sm">
                                <div className="flex items-center space-x-3.5">
                                  <img 
                                    src={p.photo_url} 
                                    alt={p.name} 
                                    className="w-12 h-12 object-cover rounded-lg border border-amber-200 bg-amber-50"
                                  />
                                  <div className="space-y-0.5">
                                    <div className="flex items-center space-x-2">
                                      <span className="text-xs font-extrabold text-amber-900 uppercase">{p.name}</span>
                                      <span className="bg-amber-100 text-amber-700 border border-amber-200 text-[8px] font-mono px-1.5 py-0.5 rounded uppercase font-bold">
                                        {p.role}
                                      </span>
                                    </div>
                                    <div className="text-[10px] text-amber-700 font-mono space-x-2">
                                      <span>Age: <strong>{p.age}</strong></span>
                                      <span>|</span>
                                      <span>Village: <strong>{p.village}</strong></span>
                                      <span>|</span>
                                      <span>Phone: <strong className="text-amber-900 select-all">{p.phone}</strong></span>
                                      <span>|</span>
                                      <span>Aadhaar: <strong className="text-amber-900 select-all">{p.aadhaar}</strong></span>
                                      <span>|</span>
                                      <span>Jersey: <strong>{p.jersey_size}</strong></span>
                                    </div>
                                    <div className="text-[10px] text-amber-500 font-mono py-0.5">
                                      Registered At: {new Date(p.created_at).toLocaleString()}
                                    </div>
                                  </div>
                                </div>

                                <div className="bg-amber-50 border border-amber-200 p-2.5 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 min-w-[280px]">
                                  <div>
                                    <span className="block text-[8px] text-amber-600 font-bold uppercase tracking-wider">SUBMITTED UPI UTR:</span>
                                    <span className="font-mono text-amber-900 font-black text-xs select-all bg-amber-200/50 px-2 py-0.5 rounded border border-amber-300 tracking-wider">
                                      {p.razorpay_payment_id || "NOT_PROVIDED"}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(p.razorpay_payment_id || "");
                                      alert("UTR Copied!");
                                    }}
                                    className="text-[9px] bg-white hover:bg-amber-100 text-amber-700 font-bold py-1 px-2 rounded border border-amber-300 cursor-pointer select-none transition-colors"
                                  >
                                    Copy Ref
                                  </button>
                                </div>

                                <div className="flex items-center gap-2 w-full md:w-auto">
                                  <button
                                    onClick={() => handleApprovePlayer(p.id)}
                                    className="flex-1 md:flex-none uppercase text-[10px] font-black bg-emerald-600 hover:bg-emerald-500 text-white font-mono rounded-lg px-4 py-2 transition-all shadow-[0_0_10px_rgba(16,185,129,0.1)] cursor-pointer tracking-wider select-none active:scale-95 text-center"
                                  >
                                    ✓ Approve
                                  </button>
                                  <button
                                    onClick={() => handleRejectPlayer(p.id)}
                                    className="flex-1 md:flex-none uppercase text-[10px] font-black bg-rose-600 hover:bg-rose-500 text-white font-mono rounded-lg px-4 py-2 transition-all shadow-[0_0_10px_rgba(244,63,94,0.1)] cursor-pointer tracking-wider select-none active:scale-95 text-center"
                                  >
                                    ✗ Reject
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>

                    {/* COLLAPSIBLE MASTER CANDIDATES DIRECTORY */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden transition-all">
                      <div 
                        onClick={() => setIsCandidatesDirectoryOpen(!isCandidatesDirectoryOpen)}
                        className="w-full bg-slate-900 text-white p-4 flex items-center justify-between cursor-pointer select-none hover:bg-slate-800 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="bg-slate-800 p-2 rounded-lg text-[#00f0ff] border border-slate-700">
                            {isCandidatesDirectoryOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                          </div>
                          <div>
                            <h3 className="font-display font-extrabold text-white text-base md:text-lg uppercase tracking-tight flex items-center gap-2">
                              <span>📊 COMPLETE MASTER CANDIDATES DIRECTORY</span>
                              <span className="text-xs font-mono font-bold bg-[#00f0ff] text-slate-950 px-2 py-0.5 rounded-full">
                                {players.length} ATHLETES
                              </span>
                            </h3>
                            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                              {isCandidatesDirectoryOpen ? 'Click to collapse directory' : 'Click arrow to expand athlete table & payment override tool'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button 
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              exportToCSVMock();
                            }}
                            className="bg-[#00f0ff] text-slate-950 hover:bg-white text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5 select-none cursor-pointer shadow-xs"
                          >
                            <Download size={13} />
                            <span className="hidden sm:inline">CSV EXPORT</span>
                          </button>
                        </div>
                      </div>

                      {isCandidatesDirectoryOpen && (
                        <div className="p-4 space-y-4 border-t border-slate-200 bg-slate-50/50">
                          {/* Complete tabular logs */}
                          <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-xs">
                            <table className="w-full text-left bg-white text-[11px]">
                              <thead>
                                <tr className="bg-slate-900 text-white uppercase font-bold border-b border-slate-200">
                                  <th className="p-3">AVATAR</th>
                                  <th className="p-3">CODE</th>
                                  <th className="p-3">NAME</th>
                                  <th className="p-3">CONTACT (PHONE)</th>
                                  <th className="p-3 tracking-wider text-xs">AADHAAR SECURE</th>
                                  <th className="p-3">SIZE</th>
                                  <th className="p-3">ROLE</th>
                                  <th className="p-3">ORDER REF</th>
                                  <th className="p-3">TRANS STATUS</th>
                                  <th className="p-3 text-center">DESTRUCT ACTIONS</th>
                                </tr>
                              </thead>
                              <tbody>
                                {players.map(p => (
                                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/70 font-sans transition-colors text-slate-700">
                                    <td className="p-3 text-center">
                                      <img src={p.photo_url} alt={p.name} className="w-8 h-8 object-cover mx-auto border border-slate-200 rounded-full"/>
                                    </td>
                                    <td className="p-3 font-mono font-bold text-indigo-700">
                                      #{p.player_code}
                                    </td>
                                    <td className="p-3 font-bold text-slate-900">{p.name}</td>
                                    <td className="p-3 text-slate-600">{p.phone}</td>
                                    <td className="p-3 tracking-wider font-mono bg-slate-50 text-slate-600 text-[10px]">{p.aadhaar}</td>
                                    <td className="p-3 text-center font-bold text-slate-800">{p.jersey_size}</td>
                                    <td className="p-3 font-semibold text-slate-700 bg-blue-50/20">{p.role || "N/A"}</td>
                                    <td className="p-3 text-slate-400 font-mono text-[9px]">{p.razorpay_order_id}</td>
                                    <td className="p-3">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                        p.payment_status === 'paid' ? 'bg-emerald-55 text-emerald-700 border-emerald-300' :
                                        p.payment_status === 'awaiting_approval' ? 'bg-amber-100 text-amber-800 border-amber-300 animate-pulse' :
                                        p.payment_status === 'rejected' ? 'bg-rose-100 text-rose-700 border-rose-300' :
                                        p.payment_status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-250':
                                        'bg-rose-55 text-rose-700 border-rose-300'
                                      }`}>
                                        {p.payment_status === 'awaiting_approval' ? 'AWAITING APPROVAL' : p.payment_status.toUpperCase()}
                                      </span>
                                    </td>
                                    <td className="p-3 text-center flex items-center justify-center gap-1.5">
                                      <button 
                                        onClick={() => setEditingPlayer(p)}
                                        className="bg-slate-100 hover:bg-cyan-500 hover:text-white p-2 rounded-lg text-slate-600 select-none cursor-pointer transition-colors duration-150"
                                        title="Correct Athlete errors"
                                      >
                                        <Edit3 size={12} />
                                      </button>
                                      <button 
                                        onClick={() => handleDeletePlayer(p.id)}
                                        className="bg-slate-100 hover:bg-rose-500 hover:text-white p-2 rounded-lg text-slate-600 select-none cursor-pointer transition-colors duration-150"
                                      >
                                        <Trash size={12} />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* MANUAL TRANSACTION STATUS OVERRIDE MODULE */}
                          <div className="border border-slate-200 p-5 bg-white rounded-xl shadow-2xs space-y-3">
                            <h4 className="font-display font-black text-xs uppercase mb-1 flex items-center space-x-2 text-slate-800">
                              <Cpu size={16} />
                              <span>🛠️ MANUAL OPERATOR REWRITE OVERRIDE INTERVENE</span>
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <label className="block font-bold mb-1 text-slate-700">SELECT ATHLETE:</label>
                                <select 
                                  onChange={e => setSelectedOverrideId(Number(e.target.value))}
                                  defaultValue=""
                                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                >
                                  <option value="" disabled>--- Select Candidate Target ---</option>
                                  {players.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} (Code: {p.player_code})</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block font-bold mb-1 text-slate-700">PROMOTE PAYMENT STATUS:</label>
                                <select 
                                  value={overrideStatus}
                                  onChange={e => setOverrideStatus(e.target.value as any)}
                                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-bold"
                                >
                                  <option value="paid">PAID (Clear credentials & Issue Code)</option>
                                  <option value="pending">PENDING (Hold transit status)</option>
                                  <option value="failed">FAILED (Reject transaction block)</option>
                                </select>
                              </div>
                              <div className="flex items-end">
                                <button 
                                  onClick={handleApplyOverride}
                                  disabled={selectedOverrideId === null}
                                  className="w-full bg-[#0050ff] hover:bg-slate-900 text-white font-bold p-3 rounded-lg uppercase cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none transition-colors text-xs shadow-md shadow-blue-500/10"
                                >
                                  SAVE DECISION OVERRIDE
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 📅 MATCH SCHEDULE EDITOR (ಪಂದ್ಯದ ವೇಳಾಪಟ್ಟಿ ಸಂಪಾದಕ) */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm mt-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-3 gap-2">
                        <div>
                          <h3 className="font-display font-extrabold text-slate-900 text-base uppercase tracking-tight flex items-center gap-2">
                            <Calendar size={18} className="text-blue-600" />
                            <span>📅 TOURNAMENT MATCH SCHEDULE EDITOR // ಪಂದ್ಯದ ವೇಳಾಪಟ್ಟಿ ನಿರ್ವಹಣೆ</span>
                          </h3>
                          <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                            Select teams from registered rosters, default bracket placeholders, or "To Be Announced" options.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const nextNum = matchSchedule.length + 1;
                              const newFixture: MatchScheduleItem = {
                                matchNumber: nextNum,
                                day: 'day1',
                                date: '8/8/2026',
                                stage: 'league1',
                                stageNameEn: 'LEAGUE STAGE 1',
                                stageNameKn: 'ಲೀಗ್ ಹಂತ ೧',
                                timeSlot: '01:00 PM - 01:45 PM',
                                team1: 'TO BE ANNOUNCED',
                                team2: 'TO BE ANNOUNCED',
                                notes: 'New Fixture'
                              };
                              handleUpdateSchedule([...matchSchedule, newFixture]);
                            }}
                            className="text-[10px] font-mono font-bold bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 uppercase"
                          >
                            + Add Fixture
                          </button>
                          <button
                            type="button"
                            onClick={handleResetSchedule}
                            className="text-[10px] font-mono font-bold bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 uppercase"
                          >
                            <RotateCcw size={12} />
                            Reset Defaults
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              alert("✓ Match Schedule successfully saved to system!");
                              logSystemMsg("SCHEDULE_SAVE: Persisted updated match schedule to storage.");
                            }}
                            className="text-[10px] font-mono font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 uppercase shadow-xs"
                          >
                            <Save size={12} />
                            Save Schedule
                          </button>
                        </div>
                      </div>

                      <div className="space-y-4 max-h-[650px] overflow-y-auto pr-1">
                        {matchSchedule.map((match) => (
                          <div 
                            key={`admin-match-${match.matchNumber}`}
                            className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 hover:border-blue-300 transition-all shadow-2xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                              <div className="flex items-center gap-2">
                                <span className="bg-slate-900 text-white font-mono font-black text-[11px] px-2.5 py-0.5 rounded">
                                  MATCH #{match.matchNumber}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 uppercase">
                                  {match.stageNameEn}
                                </span>
                                <span className="text-[10px] font-mono text-slate-500 font-bold">
                                  Day {match.day === 'day1' ? '1 (8/8/26)' : '2 (9/8/26)'}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Delete Match #${match.matchNumber}?`)) {
                                    const updated = matchSchedule.filter(m => m.matchNumber !== match.matchNumber);
                                    handleUpdateSchedule(updated);
                                  }
                                }}
                                className="text-[10px] font-mono font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded transition-colors cursor-pointer"
                              >
                                Delete Match
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                              {/* STAGE SELECTOR */}
                              <div>
                                <label className="block text-[9px] font-mono font-bold text-slate-500 uppercase mb-0.5">
                                  STAGE CATEGORY / ಹಂತ
                                </label>
                                <select
                                  value={match.stage}
                                  onChange={e => {
                                    const newStage = e.target.value as 'league1' | 'league2' | 'league3' | 'playoffs';
                                    let day: 'day1' | 'day2' = 'day1';
                                    let date = '8/8/2026';
                                    let stageNameEn = 'LEAGUE STAGE 1';
                                    let stageNameKn = 'ಲೀಗ್ ಹಂತ ೧';

                                    if (newStage === 'league1') {
                                      day = 'day1'; date = '8/8/2026'; stageNameEn = 'LEAGUE STAGE 1'; stageNameKn = 'ಲೀಗ್ ಹಂತ ೧';
                                    } else if (newStage === 'league2') {
                                      day = 'day1'; date = '8/8/2026'; stageNameEn = 'LEAGUE STAGE 2'; stageNameKn = 'ಲೀಗ್ ಹಂತ ೨';
                                    } else if (newStage === 'league3') {
                                      day = 'day2'; date = '9/8/2026'; stageNameEn = 'LEAGUE STAGE 3'; stageNameKn = 'ಲೀಗ್ ಹಂತ ೩';
                                    } else if (newStage === 'playoffs') {
                                      day = 'day2'; date = '9/8/2026'; stageNameEn = 'PLAYOFFS & FINALS'; stageNameKn = 'ಪ್ಲೇಆಫ್ಸ್ ಮತ್ತು ಫೈನಲ್ಸ್';
                                    }

                                    handleUpdateSchedule(match.matchNumber, {
                                      stage: newStage,
                                      day,
                                      date,
                                      stageNameEn,
                                      stageNameKn
                                    });
                                  }}
                                  className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                                >
                                  <option value="league1">Day 1 - League Stage 1 (8/8/26)</option>
                                  <option value="league2">Day 1 - League Stage 2 (8/8/26)</option>
                                  <option value="league3">Day 2 - League Stage 3 (9/8/26)</option>
                                  <option value="playoffs">Day 2 - Playoffs &amp; Finals (9/8/26)</option>
                                </select>
                              </div>

                              {/* TIME SLOT */}
                              <div>
                                <label className="block text-[9px] font-mono font-bold text-slate-500 uppercase mb-0.5">
                                  TIME SLOT / ಸಮಯ
                                </label>
                                <input
                                  type="text"
                                  value={match.timeSlot}
                                  onChange={e => handleUpdateSchedule(match.matchNumber, { timeSlot: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs font-mono font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                                />
                              </div>

                              {/* TEAM 1 DROPDOWN / SELECT */}
                              <TeamSelectInput
                                label="TEAM 1 / ತಂಡ ೧"
                                value={match.team1}
                                onChange={(newVal) => handleUpdateSchedule(match.matchNumber, { team1: newVal })}
                              />

                              {/* TEAM 2 DROPDOWN / SELECT */}
                              <TeamSelectInput
                                label="TEAM 2 / ತಂಡ ೨"
                                value={match.team2}
                                onChange={(newVal) => handleUpdateSchedule(match.matchNumber, { team2: newVal })}
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1 border-t border-slate-200/60">
                              <div>
                                <label className="block text-[9px] font-mono font-bold text-slate-500 uppercase mb-0.5">
                                  WINNER (IF DECIDED) / ವಿಜೇತ ತಂಡ
                                </label>
                                <select
                                  value={match.winner || ""}
                                  onChange={e => handleUpdateSchedule(match.matchNumber, { winner: e.target.value })}
                                  className={`w-full rounded p-1.5 text-xs font-bold transition-all focus:ring-2 focus:ring-emerald-500 ${
                                    match.winner && match.winner.trim() !== ''
                                      ? 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950 font-black shadow-xs ring-1 ring-emerald-300'
                                      : 'bg-white border border-slate-300 text-slate-900'
                                  }`}
                                >
                                  <option value="">-- Match Scheduled / Pending --</option>
                                  {match.team1 && <option value={match.team1}>🏆 WINNER: {match.team1}</option>}
                                  {match.team2 && <option value={match.team2}>🏆 WINNER: {match.team2}</option>}
                                </select>
                              </div>

                              <div>
                                <label className="block text-[9px] font-mono font-bold text-slate-500 uppercase mb-0.5">
                                  MATCH NOTES / ಸೂಚನೆ
                                </label>
                                <input
                                  type="text"
                                  value={match.notes || ""}
                                  placeholder="e.g. League Stage fixture / 8 Overs"
                                  onChange={e => handleUpdateSchedule(match.matchNumber, { notes: e.target.value })}
                                  className="w-full bg-white border border-slate-300 rounded p-1.5 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </main>
        </div>
      </div>

      {/* ==============================================================================
          REAL TRANSACTION STATUS STREAM POLLING OVERLAY (GLITCH ART PROTOCOLS)
         ============================================================================== */}
      {pollingStatus !== 'idle' && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[999] p-4 flex items-center justify-center font-mono text-xs text-white">
          <div className="border-2 border-cyan-500/80 bg-[#080d1a] rounded-3xl max-w-md w-full p-6 shadow-[0_0_50px_rgba(6,182,212,0.3)] relative overflow-hidden">
            <div className="crt-scroller opacity-30"></div>

            <div className="flex justify-between items-center border-b border-cyan-950 pb-3 mb-4">
              <span className="font-extrabold tracking-widest text-cyan-400 uppercase text-[11px] flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
                <span>[🛰️ DATABASE SYNCHRONIZER STATUS]</span>
              </span>
              <button
                onClick={() => setPollingStatus('idle')}
                className="hover:bg-slate-800 p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>

            <div className="space-y-6 py-4 text-center">
              {pollingStatus === 'checking' && (
                <div className="space-y-4">
                  <div className="w-16 h-16 border-4 border-cyan-500 border-t-pink-500 rounded-full animate-spin mx-auto"></div>
                  <div className="text-cyan-300 font-bold tracking-widest uppercase text-sm animate-pulse">
                    RECEIVING TRANSACTION HANDSHAKE...
                  </div>
                  <div className="text-slate-400 text-[10px] space-y-1">
                    <p>ORDER KEY: {pollingOrderId}</p>
                    <p>CHECKING LEDGER MEMPOOL INTERVALS...</p>
                  </div>
                </div>
              )}

              {pollingStatus === 'confirmed' && (
                <div className="space-y-4 animate-bounce">
                  <div className="w-16 h-16 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto text-3xl shadow-[0_0_20px_rgba(16,185,129,0.5)]">
                    ✔
                  </div>
                  <div className="text-emerald-400 font-black tracking-widest uppercase text-sm">
                    PAYMENT DECREE SECURED!
                  </div>
                  <div className="bg-slate-900 border border-emerald-800 p-3 rounded-xl max-w-xs mx-auto">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">SEQUENTIAL ATHLETE ACCESS KEY</div>
                    <div className="text-xl font-black text-cyan-400 mt-1">MCC - #{assignedCode}</div>
                  </div>
                  <button
                    onClick={() => setPollingStatus('idle')}
                    className="mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-6 rounded-xl text-[10px] uppercase cursor-pointer"
                  >
                    RETURN TO ROSTER
                  </button>
                </div>
              )}

              {pollingStatus === 'timeout' && (
                <div className="space-y-4">
                  <div className="text-yellow-500 text-4xl">⏳</div>
                  <div className="text-yellow-400 font-bold uppercase tracking-wider text-xs">
                    SYNCHRONIZATION PROTRACTED
                  </div>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-relaxed">
                    Razorpay flow approved client-side but ledger confirmations are taking longer than normal. Your slot remains intact. Roster will update once we ingest webhook.
                  </p>
                  <button
                    onClick={() => setPollingStatus('idle')}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-2 px-6 rounded-xl text-[10px] uppercase cursor-pointer"
                  >
                    CONTINUE
                  </button>
                </div>
              )}

              {pollingStatus === 'error' && (
                <div className="space-y-4 font-sans text-center">
                  <div className="text-red-500 text-4xl">❌</div>
                  <div className="text-red-400 font-bold uppercase text-xs">TRANSACTION FAILED IN GATES</div>
                  <p className="text-[11px] text-slate-400">{paymentError}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==============================================================================
          REAL ADMINISTRATIVE ATHLETE EDIT MODAL (CORRECT TYPOS IN LEDGER)
         ============================================================================== */}
      {editingPlayer && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
          <div className="bg-white border-2 border-cyan-500 rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-fade-in font-sans text-slate-900">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-3 mb-4">
              ✏️ Correct Player Certificate [CODE: {editingPlayer.player_code}]
            </h3>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              handleUpdatePlayerAttributes(editingPlayer);
            }} className="space-y-4 text-xs text-left text-slate-900">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Legal Candidate Name</label>
                  <input
                    type="text"
                    required
                    value={editingPlayer.name}
                    onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, name: e.target.value } : null)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium focus:ring-2 focus:ring-cyan-500 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Village Name</label>
                  <input
                    type="text"
                    required
                    value={editingPlayer.village}
                    onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, village: e.target.value } : null)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium focus:ring-2 focus:ring-cyan-500 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-slate-950">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Age Year</label>
                  <input
                    type="number"
                    required
                    value={editingPlayer.age}
                    onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, age: Number(e.target.value) } : null)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Active Contact Phone</label>
                  <input
                    type="text"
                    required
                    value={editingPlayer.phone}
                    onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, phone: e.target.value } : null)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Jersey size</label>
                  <select
                    value={editingPlayer.jersey_size}
                    onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, jersey_size: e.target.value } : null)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                  >
                    <option value="S">S (Small)</option>
                    <option value="M">M (Medium)</option>
                    <option value="L">L (Large)</option>
                    <option value="XL">XL (Extra Large)</option>
                    <option value="XXL">XXL (Double Extra Large)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Tactical Role</label>
                  <select
                    value={editingPlayer.role || "Batsman"}
                    onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, role: e.target.value } : null)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                  >
                    <option value="Batsman">Batsman</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-Rounder">All-Rounder</option>
                    <option value="Wicket-Keeper">Wicketkeeper</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">License Plate (Aadhaar footprint)</label>
                <input
                  type="text"
                  required
                  maxLength={12}
                  value={editingPlayer.aadhaar}
                  onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, aadhaar: e.target.value } : null)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Photo Node URL (Base64/Unsplash)</label>
                <input
                  type="text"
                  value={editingPlayer.photo_url || ""}
                  onChange={(e) => setEditingPlayer(prev => prev ? { ...prev, photo_url: e.target.value } : null)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingPlayer(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl font-medium uppercase cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2.5 rounded-xl font-medium uppercase cursor-pointer text-xs"
                >
                  Save Corrections
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==============================================================================
          REAL ADMINISTRATIVE FRANCHISE OWNER EDIT MODAL
         ============================================================================== */}
      {editingOwner && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
          <div className="bg-white border-2 border-pink-500 rounded-3xl max-w-md w-full p-6 shadow-2xl relative animate-fade-in font-sans text-slate-900">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b border-indigo-100 pb-3 mb-4">
              ✏️ Correct Franchise Owner Directory
            </h3>

            <form onSubmit={(e) => {
              e.preventDefault();
              handleUpdateOwnerAttributes(editingOwner);
            }} className="space-y-4 text-xs font-sans text-left text-slate-900">
              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Owner Name</label>
                <input
                  type="text"
                  required
                  value={editingOwner.name}
                  onChange={(e) => setEditingOwner(prev => prev ? { ...prev, name: e.target.value } : null)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Franchise team title</label>
                <input
                  type="text"
                  required
                  value={editingOwner.team_name}
                  onChange={(e) => setEditingOwner(prev => prev ? { ...prev, team_name: e.target.value } : null)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Franchise narrative bios</label>
                <textarea
                  value={editingOwner.bio || ""}
                  onChange={(e) => setEditingOwner(prev => prev ? { ...prev, bio: e.target.value } : null)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium h-20 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Narrative Contact info</label>
                <input
                  type="text"
                  value={editingOwner.contact_info || ""}
                  onChange={(e) => setEditingOwner(prev => prev ? { ...prev, contact_info: e.target.value } : null)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                />
              </div>

              {(() => {
                const { portrait, logo } = getOwnerPhotos(editingOwner.photo_url);
                return (
                  <>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Franchise Owner Portrait Photo URL</label>
                      <input
                        type="text"
                        value={portrait}
                        onChange={(e) => {
                          const newPortrait = e.target.value;
                          setEditingOwner(prev => prev ? { ...prev, photo_url: `${newPortrait}||${logo}` } : null);
                        }}
                        className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1">Franchise Team Logo URL</label>
                      <input
                        type="text"
                        value={logo}
                        onChange={(e) => {
                          const newLogo = e.target.value;
                          setEditingOwner(prev => prev ? { ...prev, photo_url: `${portrait}||${newLogo}` } : null);
                        }}
                        className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl font-medium text-slate-900"
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>
                  </>
                );
              })()}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingOwner(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl uppercase font-medium cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-bold py-2.5 rounded-xl uppercase font-medium cursor-pointer text-xs"
                >
                  Save Franchise Corrections
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* High-Fidelity Active Mock PayU Webcheckout Interface Simulator */}
      {showPaymentModal && pendingPaymentOrder && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[999] p-4 flex items-center justify-center font-mono text-xs text-white overflow-y-auto">
          <div className="border border-pink-500/80 bg-[#080d1a] rounded-3xl max-w-5xl w-full p-5 lg:p-7 shadow-[0_0_40px_rgba(244,63,94,0.25)] relative overflow-hidden screen-tear min-h-[620px]">
            <div className="crt-scroller opacity-30"></div>

            {/* Glowing Retro-Futurist Glitch Header */}
            <div className="flex justify-between items-center border-b border-pink-950/80 pb-4 mb-5">
              <div className="flex items-center space-x-3">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping"></span>
                <span className="font-extrabold tracking-widest text-[#ff007f] uppercase font-display text-[11px] md:text-sm flex items-center gap-1.5">
                  <span>[⚡ SYSTEM PAYU GATEWAY INTERCEPT]</span>
                  <span className="bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded font-mono text-[9px] lowercase border border-cyan-800">active: checkout_v2.bin</span>
                </span>
              </div>
              <button 
                onClick={handleDismissPaymentSimulation}
                className="hover:bg-rose-950/80 p-2 text-slate-400 hover:text-pink-400 select-none cursor-pointer rounded-xl transition-colors border border-pink-900/40 hover:border-pink-500"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* LEFT COLUMN: CYBERNETIC SANDBOX INTERCEPT LOGS & WEBHOOK INTEGRITY */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-4 border-r border-slate-800/80 pr-0 lg:pr-6">
                <div className="space-y-3">
                  <div className="bg-[#040813] border border-cyan-950 rounded-xl p-3.5 space-y-2">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-[#00f0ff] uppercase tracking-wider font-extrabold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
                        METADATA TRANSMISSION
                      </span>
                      <span className="font-mono text-slate-500">status: OK</span>
                    </div>
                    
                    <div className="space-y-1 text-slate-300 text-[10px] font-sans">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Merchant Code:</span>
                        <span className="font-mono text-cyan-400">mccjuniors.in</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Target Athlete:</span>
                        <span className="font-bold text-white uppercase">{pendingPaymentOrder.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Jersey Metric:</span>
                        <span className="font-mono text-white bg-slate-800 px-1.5 py-0.5 rounded text-[9px]">{pendingPaymentOrder.jersey_size}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Order Token:</span>
                        <span className="font-mono text-[#ff007f] text-[9px]">{pendingPaymentOrder.razorpay_order_id}</span>
                      </div>
                    </div>
                  </div>

                  {/* ACTIVE VERIFICATION LOG */}
                  <div className="bg-black/80 border border-slate-900 rounded-2xl p-3.5 text-[9px] leading-relaxed">
                    <span className="text-slate-500 block font-bold uppercase tracking-widest text-[8px] mb-1.5">WEBHOOK INGRESS STACK LOGGER:</span>
                    {simulationStep === 'checkout' && (
                      <div className="space-y-2 text-slate-400 font-mono">
                        <div className="text-yellow-500 animate-pulse font-bold">[!] STANDBY: AWAITING INTERACTIVE USER INTENT DECISION IN PAYU SCREEN...</div>
                        <p className="text-[10px] text-slate-400 leading-normal font-sans">
                          A direct handshake vector (Google Pay or PhonePe) must be initiated to verify intent tokens. Deprecated manual inputs have been securely neutralized.
                        </p>
                      </div>
                    )}

                    {simulationStep === 'webhook' && (
                      <div className="space-y-3 font-mono">
                        <div className="flex justify-between items-center text-[10px] border-b border-indigo-950 pb-1.5">
                          <span className="text-yellow-400 font-bold uppercase animate-pulse">● TRANSIENT HMAC PROCESSING</span>
                          <span className="text-cyan-400 bg-slate-950 px-1 rounded text-[8px]">PORT 3000 HTTPS</span>
                        </div>
                        <pre className="text-[10px] text-emerald-400 overflow-x-auto whitespace-pre-wrap leading-tight max-h-56 select-text scrollbar-thin">
                          {webhookSignatureLog}
                        </pre>
                      </div>
                    )}

                    {simulationStep === 'success' && (
                      <div className="space-y-2 text-emerald-400 font-mono">
                        <div className="text-emerald-500 font-bold">[✓] DRAFT PROTOCOL ACQUIRED</div>
                        <p className="text-[10px] text-slate-400 leading-normal font-sans">
                          Database verification completed cleanly. Order <code className="bg-slate-900 px-1 py-0.5 border border-slate-800 text-[#00f0ff]">{pendingPaymentOrder.razorpay_order_id}</code> is officially certified as PAID.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Left panel CTA button if in webhook state */}
                <div>
                  {simulationStep === 'webhook' && (
                    <div className="space-y-2 pt-2">
                      <button
                        onClick={handleFinalizeWebhookIngress}
                        disabled={isProcessingTransaction || !webhookSignatureLog.includes("[SIGNATURE MATCH SUCCESS]")}
                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-display font-extrabold py-3.5 rounded-xl tracking-widest cursor-pointer uppercase text-xxs transition-all shadow-[0_4px_15px_rgba(16,185,129,0.3)] hover:shadow-[0_4px_25px_rgba(16,185,129,0.55)] active:scale-98 disabled:opacity-30 disabled:pointer-events-none select-none"
                      >
                        {isProcessingTransaction ? "ACQUIRING REGISTRY LOCKS..." : "CONFIRM & RESOLVE ROSTER DRAFT"}
                      </button>
                      <button
                        onClick={() => {
                          setSimulationStep('checkout');
                          setPayuScreen('methods');
                          setWebhookSignatureLog("");
                        }}
                        className="w-full border border-slate-800 hover:bg-slate-950 hover:border-slate-700 text-slate-400 py-2.5 rounded-xl font-display font-bold uppercase text-[9px] tracking-wider cursor-pointer transition-colors"
                      >
                        RESET & GO BACK TO CHOOSE SCREEN
                      </button>
                    </div>
                  )}
                  
                  <div className="text-slate-500 text-[8px] font-mono leading-relaxed mt-3 uppercase tracking-wider">
                    DEVICES: SECURED WITH MULTI-FACTOR TOKEN AUTHENTICATION. SECURE WEBHOOK PROTOCOLS VERIFY ALL COMPLETED CAPTURES.
                  </div>
                </div>
              </div>


              {/* RIGHT COLUMN: REPLICATED DEVICE WITH HIGH-FIDELITY PAYU WEBCHECKOUT */}
              <div className="lg:col-span-7 flex flex-col items-center justify-center py-2 lg:py-4">
                
                {/* Smartphone Device Wrapper Frame */}
                <div className="w-full max-w-[340px] bg-slate-900 border-[8px] border-slate-800 rounded-[36px] shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(244,63,94,0.1)] overflow-hidden relative aspect-[9/19] flex flex-col justify-between">
                  
                  {/* Notch / Speaker Indicator */}
                  <div className="absolute top-0 inset-x-0 h-5 bg-slate-900 z-40 flex justify-center items-center">
                    <div className="w-18 h-3.5 bg-black rounded-b-xl relative flex items-center justify-center">
                      <div className="w-8 h-1 bg-slate-800 rounded-full"></div>
                    </div>
                  </div>

                  {/* Device Status Bar */}
                  <div className="bg-[#fcfbf8] text-slate-800 px-5 pt-5 pb-1 text-[9px] font-sans font-semibold flex justify-between items-center z-30 select-none">
                    <div className="flex items-center space-x-1">
                      <span>3:44</span>
                      <span className="bg-blue-105 text-[#0066ff] px-1 rounded-sm text-[8px] scale-90 border border-blue-200">1 device</span>
                    </div>
                    <div className="flex items-center space-x-1.5 scale-95">
                      {/* Bluetooth Icon */}
                      <span className="opacity-80 text-[10px]">⚙</span>
                      {/* KB/s Speed */}
                      <span className="text-[7px] font-mono">471 KB/s</span>
                      {/* WiFi Signal bar */}
                      <span className="text-[10px]">📶</span>
                      {/* Battery indicator */}
                      <span className="flex items-center text-[8px] font-semibold">🔋 31%</span>
                    </div>
                  </div>

                  {/* Browser / Iframe Container */}
                  <div className="flex-1 bg-white overflow-y-auto font-sans flex flex-col text-slate-800 relative scrollbar-thin">
                    
                    {/* PayU Merchant Brand Header Section */}
                    {simulationStep === 'checkout' && payuScreen !== 'processing' && (
                      <div className="bg-[#fcfbf8] px-4 pb-3 border-b border-orange-50/50 flex flex-col">
                        <div className="flex justify-between items-center py-1.5 text-slate-800">
                          <div className="flex items-center space-x-2 bg-white px-2.5 py-1 rounded-full shadow-sm border border-slate-100">
                            {/* Circular Seal logo icon */}
                            <div className="w-5 h-5 rounded-full bg-blue-700 flex items-center justify-center p-0.5 shadow-inner">
                              <span className="text-[7px] text-white font-extrabold uppercase scale-95">MCC</span>
                            </div>
                            <span className="text-xs font-extrabold text-slate-900 tracking-tight font-sans">mccjuniors.in</span>
                          </div>
                          
                          {/* Round Golden User Avatar */}
                          <div className="w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center shadow-sm text-amber-900 text-[10px] font-bold border border-amber-300">
                            👤
                          </div>
                        </div>

                        {/* Order Summary Selector Bar */}
                        <div 
                          onClick={() => setIsOrderSummaryOpen(!isOrderSummaryOpen)}
                          className="bg-white border border-slate-200 rounded-xl p-3 mt-1.5 flex justify-between items-center shadow-sm cursor-pointer select-none hover:bg-slate-50/50 transition-colors text-slate-800"
                        >
                          <div className="flex items-center space-x-1">
                            <span className="text-xs font-bold text-slate-800 font-sans">Order Summary</span>
                            <span className="text-[10px] text-slate-400 transition-transform duration-200 font-sans" style={{ transform: isOrderSummaryOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                              ▼
                            </span>
                          </div>
                          
                          {/* Amount */}
                          <div className="text-right flex items-center">
                            <span className="text-base font-black text-slate-900 font-sans tracking-tight">₹ 100</span>
                          </div>
                        </div>

                        {/* Collapsible Order items */}
                        {isOrderSummaryOpen && (
                          <div className="bg-slate-50 border-x border-b border-slate-200 rounded-b-xl -mt-1 p-3 text-[10px] font-sans text-slate-600 space-y-1 animate-fade-in shadow-inner">
                            <div className="flex justify-between font-bold text-slate-700">
                              <span>MCC Tournament Fee</span>
                              <span>₹ 90.00</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                              <span>Convenience Charges</span>
                              <span>₹ 8.47</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                              <span>GST 18.00%</span>
                              <span>₹ 1.53</span>
                            </div>
                            <div className="border-t border-dashed border-slate-200 my-1 pt-1 flex justify-between font-extrabold text-slate-900 text-[11px]">
                              <span>Final Captured Bill</span>
                              <span>₹ 100.00</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* DYNAMIC SCREEN CONTENT CONDITIONAL VIEWPORTS */}
                    {simulationStep === 'checkout' && (
                      <>
                        {payuScreen === 'methods' && (
                          <div className="flex-1 bg-white text-slate-800 flex flex-col justify-between">
                            
                            {/* Recommended For You Section */}
                            <div className="border-b border-slate-100">
                              <button className="w-full px-4 py-3 flex justify-between items-center bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-default">
                                <span className="text-[10.5px] font-black text-slate-700 tracking-tight uppercase">Recommended for you</span>
                                <span className="text-slate-400 text-[10px]">▲</span>
                              </button>
                              
                              {/* PhonePe Row */}
                              <div 
                                onClick={() => handleStartUPIIntentPayment('phonepe')}
                                className="px-5 py-4 flex items-center space-x-3.5 hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer select-none border-b border-slate-100"
                              >
                                <div className="w-7 h-7 rounded-full bg-[#5f259f] text-white flex items-center justify-center font-bold text-xs shadow-md shadow-[#5f259f]/20">
                                  पे
                                </div>
                                <div className="text-left">
                                  <span className="text-[11.5px] font-bold text-slate-900 block leading-tight">PhonePe</span>
                                  <span className="text-[8px] text-[#5f259f] font-black block mt-0.5 animate-pulse">TAP FOR SECURE UPI PAYMENT</span>
                                </div>
                              </div>
                            </div>
                            
                            {/* Heading */}
                            <div className="px-4 pt-4 pb-2 text-left">
                              <h3 className="text-[11px] font-extrabold tracking-wider text-slate-400 uppercase select-none">Direct UPI Applications</h3>
                            </div>

                            {/* Credit / Debit Card Option (COLLAPSED HEADER AND BODY) */}
                            <div className="border-b border-slate-100 text-left">
                              <div className="px-4 py-2.5 bg-slate-50 border-y border-slate-100 flex justify-between items-center text-slate-500">
                                <span className="text-[9px] font-black uppercase tracking-wider">Debit / Credit Cards</span>
                                <span className="text-[9px]">▼</span>
                              </div>
                              <div className="p-3 bg-slate-50/20 space-y-2">
                                <input 
                                  type="text" 
                                  placeholder="Enter Card Number (Disabled in Sandbox mode)" 
                                  disabled 
                                  className="w-full text-[11px] p-2 bg-white border border-slate-200 text-slate-400 rounded-lg focus:outline-none placeholder-slate-350 select-none pointer-events-none" 
                                />
                              </div>
                            </div>

                            {/* Pay by any UPI App section with 4-Column direct intents layout */}
                            <div className="border-t border-slate-100 text-left bg-white">
                              <div className="px-4 py-2.5 bg-slate-50/40 border-b border-slate-100 flex justify-between items-center text-slate-500">
                                <span className="text-[9px] font-black uppercase tracking-wider">Pay by any UPI App</span>
                                <span className="text-[9px] text-[#5f259f] font-bold">Recommended</span>
                              </div>
                              
                              <div className="p-4 grid grid-cols-4 gap-3">
                                {/* PhonePe Choice */}
                                <button 
                                  onClick={() => handleStartUPIIntentPayment('phonepe')}
                                  className="flex flex-col items-center space-y-1 mt-1 cursor-pointer focus:outline-none select-none group active:scale-95 transition-transform"
                                >
                                  <div className="w-9 h-9 rounded-full bg-[#5f259f] text-white flex items-center justify-center font-bold text-xs shadow shadow-[#5f259f]/20">
                                    पे
                                  </div>
                                  <span className="text-[9px] font-extrabold text-slate-700 leading-none">PhonePe</span>
                                  <span className="text-[6.5px] text-purple-600 font-extrabold font-sans mt-0.5 uppercase">Off</span>
                                </button>

                                {/* GPay Choice */}
                                <button 
                                  onClick={() => handleStartUPIIntentPayment('google_pay')}
                                  className="flex flex-col items-center space-y-1 mt-1 cursor-pointer focus:outline-none select-none group active:scale-95 transition-transform"
                                >
                                  <div className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center font-black text-[9.5px] text-blue-600 shadow shadow-inner">
                                    GPay
                                  </div>
                                  <span className="text-[9px] font-extrabold text-slate-700 leading-none">Google Pay</span>
                                  <span className="text-[6.5px] text-blue-600 font-normal font-sans mt-0.5">Direct</span>
                                </button>

                                {/* Paytm Choice */}
                                <button 
                                  onClick={() => handleStartUPIIntentPayment('phonepe')}
                                  className="flex flex-col items-center space-y-1 mt-1 cursor-pointer focus:outline-none opacity-80 select-none active:scale-95 transition-transform"
                                >
                                  <div className="w-9 h-9 rounded-full bg-slate-900 text-[#00b9f5] flex items-center justify-center font-black text-[8px] border border-slate-700 shadow">
                                    Paytm
                                  </div>
                                  <span className="text-[9px] font-extrabold text-slate-700 leading-none">Paytm UPI</span>
                                  <span className="text-[6.5px] text-slate-400 font-normal font-sans mt-0.5">UPI</span>
                                </button>

                                {/* View All Choice */}
                                <button 
                                  onClick={() => handleStartUPIIntentPayment('phonepe')}
                                  className="flex flex-col items-center space-y-1 mt-1 cursor-pointer focus:outline-none opacity-70 select-none active:scale-95 transition-transform"
                                >
                                  <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200 shadow text-xs font-black">
                                    ⋯
                                  </div>
                                  <span className="text-[9px] font-extrabold text-slate-700 leading-none">Others</span>
                                  <span className="text-[6.5px] text-slate-405 font-sans mt-0.5">More</span>
                                </button>
                              </div>
                            </div>

                            {/* Guarding Badges Footer strip within mock screen */}
                            <div className="p-4 bg-slate-50 border-t border-slate-100 mt-auto flex flex-col items-center space-y-3 font-sans">
                              <div className="flex items-center space-x-1 bg-emerald-50 text-emerald-800 border border-emerald-150 px-2.5 py-0.5 rounded-full text-[8.5px] font-extrabold tracking-tight uppercase shadow-inner">
                                <span className="text-xs">🛡️</span>
                                <span>Secured by PayU Gateway</span>
                              </div>
                              <p className="text-[8px] text-slate-400 text-center leading-normal max-w-[245px]">
                                By completing payment you certify your athlete profile registration. Retain your transaction receipt; administrative rosters are locked upon verification.
                              </p>
                            </div>

                          </div>
                        )}

                        {/* Selected direct UPI option leads straight to deep-link handoff */}
                      </>
                    )}

                    {/* INTENT TRANSITION LAUNCH LOADING SYSTEM VIEW */}
                    {simulationStep === 'checkout' && payuScreen === 'processing' && (
                      <div className="flex-1 bg-black flex flex-col justify-center items-center text-center p-5 select-none relative font-sans animate-fade-in text-white">
                        
                        {/* Loading Circle Group with spinning layout  */}
                        <div className="flex flex-col items-center justify-center space-y-8">
                          
                          {/* Centered Glowing Multi-color Gradient Spinner */}
                          <div className="relative flex items-center justify-center">
                            {/* Inner spinner circle */}
                            <div className="w-18 h-18 rounded-full border-4 border-slate-800 border-t-blue-500 border-r-blue-500 animate-spin"></div>
                            
                            {/* Absolute center logo */}
                            <div className="absolute w-12 h-12 rounded-full bg-slate-950 flex items-center justify-center text-white font-extrabold text-sm shadow-inner drop-shadow-[0_0_10px_rgba(168,85,247,0.4)]">
                              {selectedUpiApp === 'phonepe' ? "पे" : "G"}
                            </div>
                          </div>

                          {/* Opening your UPI App Text */}
                          <div className="space-y-3">
                            <h3 className="text-xs font-black tracking-widest text-white uppercase animate-pulse">
                              Opening your UPI app
                            </h3>
                            <p className="text-[9.5px] text-slate-450 font-medium max-w-[240px] leading-relaxed mx-auto">
                              Launching secured payment handler. If you are on an Android or iOS device, you will be redirected to complete validation instantly.
                            </p>
                          </div>

                          {/* Physical redirection link for actual device users to trigger real UPI apps */}
                          <div className="w-full max-w-[240px] pt-4 space-y-2">
                            <a 
                              href={`upi://pay?pa=karthiknaradas@okaxis&pn=MCC%20Juniors&am=100&cu=INR&tn=MCC%20Tournament%20Fee`}
                              className={`w-full block text-center py-3 px-4 rounded-xl text-xs font-black text-white hover:opacity-90 select-none shadow hover:-translate-y-0.5 transition-all cursor-pointer ${selectedUpiApp === 'phonepe' ? 'bg-[#5f259f]' : 'bg-blue-600'}`}
                            >
                              🚀 OPEN {selectedUpiApp === 'phonepe' ? 'PHONEPE' : 'GOOGLE PAY'} LIVE
                            </a>
                            <span className="text-[7.5px] text-slate-500 font-bold block uppercase tracking-wider mt-1">
                              * Pre-fills ₹100.00 payment amount *
                            </span>
                          </div>
                        </div>

                        {/* Handshake logger monitor */}
                        <div className="absolute bottom-5 inset-x-5 py-2 bg-slate-950 border border-slate-850 text-slate-550 font-mono text-[8px] rounded-lg text-center uppercase tracking-wide">
                          Handshake: secure-telemetry-connect // REDIRECTING
                        </div>

                      </div>
                    )}


                    {/* WAITING FOR WEBHOOK TO BE APPROVED SCREEN (DASHBOARD REDIRECTOR) */}
                    {simulationStep === 'webhook' && (
                      <div className="px-5 py-8 flex-1 flex flex-col justify-center items-center text-center space-y-5 bg-[#fefefe]">
                        <div className="p-3 bg-indigo-50 border border-indigo-150 rounded-full animate-bounce">
                          <RefreshCw className="text-indigo-600 w-6 h-6 animate-spin" />
                        </div>

                        <div className="space-y-1.5 font-sans">
                          <h4 className="text-xs font-black text-slate-800 tracking-tight uppercase">HANDSHAKE CAPTURE SECURED</h4>
                          <p className="text-[10px] text-slate-500 max-w-xs font-medium leading-relaxed">
                            The client completed the secure PayU validation loop. Authenticating merchant notification webhook on standard background threads.
                          </p>
                        </div>

                        {/* Interactive local bypass button inside phone to continue flow if side panel is too wide */}
                        <div className="w-full pt-4 space-y-2.5 font-sans">
                          <p className="text-[9px] text-slate-400 italic">Developers / Admin: Replicated PostgreSQL write waits in transaction pool</p>
                          <button
                            onClick={handleFinalizeWebhookIngress}
                            className="w-full bg-gradient-to-r from-emerald-600 to-teal-500 text-white font-extrabold text-[10px] p-3 rounded-xl tracking-wider shadow uppercase hover:opacity-90 select-none cursor-pointer"
                          >
                            Bypass: Authorized Signature Commit
                          </button>
                        </div>
                      </div>
                    )}


                    {/* SUCCESS RECEIPT / TRANSID CONFIRMED WRAPPER VIEW (MATCHING SCREENSHOT 3 EXACTLY!) */}
                    {simulationStep === 'success' && (
                      <div className="bg-slate-100/50 flex-1 flex flex-col font-sans relative overflow-hidden">
                        
                        {/* Upper soft gray overlay to simulate blur */}
                        <div className="bg-slate-300/30 absolute inset-0 backdrop-blur-xs z-10 pointer-events-none"></div>

                        {/* White Floating Success Dialog Panel Overlapping Screen center */}
                        <div className="bg-white rounded-3xl mx-4 mt-16 mb-4 p-5 shadow-2xl relative z-20 flex flex-col items-center text-center space-y-4.5 border border-slate-150">
                          
                          {/* Centered PhonePe logo circular badge */}
                          <div className="-mt-12 bg-white rounded-full p-2.5 shadow-md border border-slate-100 relative">
                            <div className="w-11 h-11 rounded-full bg-[#5f259f] text-white flex items-center justify-center font-extrabold text-lg shadow-inner select-none">
                              {selectedUpiApp === 'phonepe' ? "पे" : "G"}
                            </div>
                          </div>

                          {/* "Congratulations!!" */}
                          <div className="space-y-1 mt-1">
                            <h3 className="text-base font-black text-slate-900 font-sans tracking-tight leading-none uppercase">Congratulations!!</h3>
                            {assignedCode && (
                              <div className="text-[11px] font-mono font-extrabold text-slate-500 mt-2 uppercase tracking-tight">
                                MCC ATHLETE CODE: <span className="text-pink-600 bg-pink-50 border border-pink-100 rounded px-1.5 py-0.5 text-xs font-black">#{assignedCode}</span>
                              </div>
                            )}
                            
                            {/* "Cashback Claimed with PhonePe!" Soft-green rounded component */}
                            <div className="bg-emerald-50 border border-emerald-150/80 rounded-full px-4 py-1.5 mt-2 inline-flex items-center space-x-1 shadow-sm font-semibold text-emerald-800 text-[10.5px]">
                              <span className="text-emerald-500">✔</span>
                              <span>Cashback Claimed with {selectedUpiApp === 'phonepe' ? "PhonePe" : "GPay"}!</span>
                            </div>
                          </div>

                          {/* Billings transaction receipt */}
                          <div className="w-full border-t border-dashed border-slate-200 pt-4 space-y-2.5 text-left font-sans">
                            
                            {/* Merchant name and amount */}
                            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                              <span className="text-xs font-extrabold text-slate-800">mccjuniors.in</span>
                              <span className="text-base font-black text-slate-900">₹100</span>
                            </div>

                            {/* Transaction ID row with Copy action */}
                            <div className="flex justify-between items-center text-[10px]">
                              <div className="text-slate-450 font-sans font-medium">TXN ID:</div>
                              <div className="flex items-center space-x-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-150">
                                <span className="font-mono text-slate-650 font-bold text-[9px]">8939B6D5DFC395B44</span>
                                <button 
                                  onClick={() => {
                                    navigator.clipboard.writeText("8939B6D5DFC395B44");
                                    logSystemMsg("CLIPBOARD: Copied transaction reference.");
                                  }}
                                  className="text-indigo-600 hover:text-indigo-800 font-black cursor-pointer scale-75 leading-none px-0.5"
                                  title="Copy TXN ID"
                                >
                                  📋
                                </button>
                              </div>
                            </div>

                            {/* Mode row */}
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-slate-450 font-sans font-medium">MODE:</span>
                              <span className="font-black text-slate-800 bg-[#5f259f]/10 text-[#5f259f] px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-sans">
                                {selectedUpiApp === 'phonepe' ? "PhonePe" : "Google Pay"}
                              </span>
                            </div>

                            {/* Offer Availed */}
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="text-slate-450 font-sans font-medium">OFFER AVAILED:</span>
                              <span className="bg-emerald-100 text-emerald-800 text-[9px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-0.5 leading-none">
                                🏷️ cashback
                              </span>
                            </div>
                          </div>

                          {/* Secondary Back links */}
                          <div className="w-full pt-2 flex flex-col items-center space-y-2">
                            <button
                              onClick={() => {
                                setSimulationStep('checkout');
                                setPayuScreen('methods');
                                setWebhookSignatureLog("");
                                logSystemMsg("RESET_TRANSACTION: Retained order block. Initializing payback retry standard.");
                              }}
                              className="text-slate-400 hover:text-amber-600 text-[10px] font-bold underline transition-colors cursor-pointer select-none"
                            >
                              Choose Another Payment Method
                            </button>
                            
                            {/* Primary Button to return back and close modal */}
                            <button
                              onClick={() => {
                                handleDismissPaymentSimulation();
                                setActiveTab('players');
                              }}
                              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[11px] p-3 rounded-2xl tracking-wider shadow-lg uppercase transition-all select-none cursor-pointer mt-2"
                            >
                              FINALIZE & VIEW ROSTER
                            </button>
                          </div>

                        </div>
                      </div>
                    )}

                  </div>

                  {/* Secured by PayU Brand Footer inside mockup */}
                  <div className="bg-white py-1.5 border-t border-slate-100 flex flex-col items-center justify-center select-none z-35 font-sans">
                    <div className="flex items-center space-x-1.5 opacity-80">
                      <span className="text-[7.5px] font-sans font-medium text-slate-400">Secured by</span>
                      <div className="flex items-center text-[10px] font-black text-slate-700 font-sans tracking-tighter">
                        <span>pay</span>
                        <span className="text-emerald-500">u</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
              
            </div>

            {/* Simulated Desktop / Config Switch */}
            <div className="border-t border-slate-800/80 pt-4 mt-5 text-[9px] flex flex-col md:flex-row justify-between items-center text-slate-500 uppercase tracking-widest gap-2 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>SECURED SECURE_STENCIL CHANNEL: v1.html override activated</span>
              </span>
              <span>[ SIMULATING PAYU PAYMENT SUCCESSFUL INSTANT_INTENT INTERACTION ]</span>
            </div>

          </div>
        </div>
      )}

      {/* Complete UPI Registration Submission Success Modal */}
      {showRegSuccess && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[1001] flex items-center justify-center p-4">
          <div className="border border-amber-300 bg-amber-50 rounded-3xl max-w-md w-full p-6 shadow-[0_0_35px_rgba(251,191,36,0.15)] relative overflow-hidden font-sans">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 border justify-center items-center border-amber-300 rounded-full flex mx-auto text-3xl font-extrabold animate-pulse">
                ⏳
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-black text-amber-900 uppercase tracking-wider font-display">
                  ✨ REGISTRATION PENDING APPROVAL // ಆಡಳಿತಾತ್ಮಕ ಅನುಮೋದನೆ ಬಾಕಿ ಇದೆ
                </h3>
                <p className="text-xs text-amber-900/70 leading-relaxed font-sans mt-2 font-medium">
                  Your registration request has been successfully transmitted. Since payments are certified manually, the league administrator must confirm your submitted UTR reference before activating your draft slot.
                </p>
              </div>

              <div className="bg-white border border-amber-200 rounded-2xl p-4 text-left space-y-3 font-sans shadow-sm">
                <div>
                  <span className="block text-[9px] text-amber-600 font-bold uppercase tracking-tight mb-0.5">REGISTRATION TRACKING ID:</span>
                  <span className="font-mono text-xs font-black text-amber-900 select-all tracking-wider bg-amber-100 px-2 py-1 rounded border border-amber-200 block">
                    {recentRegOrder || "PENDING"}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] text-amber-600 font-bold uppercase tracking-tight mb-0.5">STATUS ENCRYPTED:</span>
                  <span className="inline-flex items-center gap-1.5 bg-amber-100/80 text-amber-700 border border-amber-300 text-[10px] uppercase font-black px-2.5 py-1 rounded">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                    APPROVE AWAITING (UPI UNCONFIRMED)
                  </span>
                </div>
              </div>

              <div className="text-[10px] text-amber-800 font-bold leading-normal font-sans bg-amber-200/40 border border-amber-300 p-4 rounded-xl text-left">
                📢 **KEEPSAKE NOTICE:** You will appear on the dynamic player roster list labeled with an <span className="text-white bg-amber-600 px-1.5 py-0.5 rounded shadow-sm text-[8px] whitespace-nowrap leading-none align-middle mx-1">Awaiting Approval</span> badge. Once approved, your unique Draft sequence code will be activated!
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowRegSuccess(false);
                  setActiveTab('players');
                }}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-extrabold rounded-xl py-3.5 text-xs uppercase tracking-widest transition-all select-none cursor-pointer shadow-md hover:shadow-lg active:scale-95 text-center"
              >
                PROCEED TO PLAYER ROSTER WINDOW
              </button>
            </div>
            
            {/* Minimal accent line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-300 via-amber-500 to-orange-400 absolute bottom-0 left-0"></div>
          </div>
        </div>
      )}

      {/* ==============================================================================
          PORTAL CONFIRMATION DIALOG MODALS (NO INTERRUPTING BROWSER ALERTS)
          ============================================================================== */}
      
      {/* Player Delete Confirmation Modal */}
      {playerToDeleteId !== null && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white border-2 border-red-500 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative animate-fade-in font-sans">
            <div className="text-center space-y-4">
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold animate-pulse">
                ⚠️
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                  Permanent Delete Player
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Are you absolutely sure you want to permanently delete this athlete's record? This action cannot be undone.
                </p>
              </div>
              
              {/* Target Player Info card if found */}
              {(() => {
                const targetP = players.find(p => p.id === playerToDeleteId);
                if (!targetP) return null;
                return (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-left space-y-1">
                    <div className="font-bold text-slate-800 text-xs">Name: {targetP.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">CODE: #{targetP.player_code}</div>
                  </div>
                );
              })()}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPlayerToDeleteId(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (playerToDeleteId !== null) {
                      executeDeletePlayer(playerToDeleteId);
                    }
                  }}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs uppercase cursor-pointer shadow-lg shadow-red-600/20"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Owner Delete Confirmation Modal */}
      {ownerToDeleteId !== null && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[1000] flex items-center justify-center p-4">
          <div className="bg-white border-2 border-red-500 rounded-3xl max-w-sm w-full p-6 shadow-2xl relative animate-fade-in font-sans">
            <div className="text-center space-y-4">
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold animate-pulse">
                ⚠️
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                  Sever Franchise
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Are you sure you want to permanently strip this owner franchise node? This will sever slot association.
                </p>
              </div>

              {/* Target Owner Info card if found */}
              {(() => {
                const targetO = owners.find(o => o.id === ownerToDeleteId);
                if (!targetO) return null;
                return (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-left space-y-1">
                    <div className="font-bold text-slate-800 text-xs">Owner: {targetO.name}</div>
                    <div className="text-[10px] text-slate-500 font-mono">Team: {targetO.team_name}</div>
                  </div>
                );
              })()}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOwnerToDeleteId(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (ownerToDeleteId !== null) {
                      executeDeleteOwner(ownerToDeleteId);
                    }
                  }}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 rounded-xl text-xs uppercase cursor-pointer shadow-lg shadow-red-600/20"
                >
                  Confirm Sever
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GLITCH ART SYSTEM DIAGNOSTICS MODAL */}
      {showDiagModal && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[1100] flex items-center justify-center p-4 overflow-y-auto font-mono text-xs select-text">
          <div className="bg-slate-900 border-2 border-cyan-400 text-cyan-300 rounded-3xl max-w-2xl w-full p-6 shadow-[0_0_30px_rgba(34,211,238,0.2)] relative max-h-[90vh] overflow-y-auto flex flex-col space-y-4">
            
            {/* Cyan vs Magenta Glitch Header */}
            <div className="flex justify-between items-center border-b border-cyan-800 pb-4">
              <div className="space-y-1">
                <h3 className="text-sm md:text-base font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-cyan-400 animate-ping rounded-full inline-block"></span>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-pink-500 font-extrabold">DEFENSE SYSTEM TELEMETRY</span>
                </h3>
                <p className="text-[9px] md:text-[10px] text-pink-400 uppercase tracking-widest font-bold">
                  CRYPTO-DECRYPT ENGINE // RELATIONAL DB PROBES ACTIVE
                </p>
              </div>
              <button
                onClick={() => setShowDiagModal(false)}
                className="bg-pink-600 hover:bg-pink-700 text-white font-extrabold px-3 py-1.5 rounded-xl border border-pink-400 uppercase tracking-tight cursor-pointer active:scale-95 transition-all text-[9px] md:text-[10px]"
              >
                [X] CLOSE SYSTEM
              </button>
            </div>

            {/* Quick Refresh Banner */}
            <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-cyan-900">
              <span className="text-[10px] text-slate-400">TELEMETRY_REFRESH_CLOCK:</span>
              <button
                onClick={fetchDbDiagnostics}
                disabled={isDiagRefreshing}
                className="text-[10px] font-bold text-cyan-400 hover:text-white uppercase transition-all"
              >
                {isDiagRefreshing ? "⚡ RUNNING PROBE..." : "[ RE-RE-RUN PROBE ]"}
              </button>
            </div>

            {/* If no diagnostics are loaded yet */}
            {!dbDiag ? (
              <div className="p-8 text-center text-pink-400 animate-pulse text-xs">
                ⚠️ FETCHING DIAGNOSTIC STREAM FROM CONTAINER INSTANCE...
              </div>
            ) : (
              <div className="space-y-4 leading-relaxed">
                {/* Supabase Core Status Box */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-white text-[11px] font-bold border-b border-slate-800 pb-1 mb-2 uppercase text-cyan-400">
                    📡 CONTAINER ENVIRONMENT VARIABLE BINDINGS
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">SUPABASE_URL:</span>
                    <span className={dbDiag.supabaseUrl ? "text-emerald-400 font-bold" : "text-pink-500 font-bold"}>
                      {dbDiag.supabaseUrl || "❌ NOT DETECTED"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">SUPABASE_SERVICE_KEY:</span>
                    <span className={dbDiag.supabaseKey ? "text-emerald-400 font-bold" : "text-pink-500 font-bold"}>
                      {dbDiag.supabaseKey || "❌ NOT DETECTED"}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-500 leading-snug mt-2 italic">
                    Note: If SUPABASE_SERVICE_KEY was pasted as the Anon key instead of the Service Role Secret Key, Supabase Row-Level Security (RLS) is applied on public queries and might block rows.
                  </div>
                </div>

                {/* Table Check grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Players table container */}
                  <div className={`p-4 rounded-2xl border ${dbDiag.playersTable?.success ? 'border-cyan-800 bg-slate-950/40' : 'border-pink-600 bg-pink-950/10'} space-y-2`}>
                    <div className="flex justify-between items-center border-b border-cyan-900 pb-1.5 mb-2">
                      <span className="font-bold text-white uppercase text-[11px]">📋 "players" Table</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${dbDiag.playersTable?.success ? 'bg-emerald-950 text-emerald-400' : 'bg-pink-950 text-pink-500'}`}>
                        {dbDiag.playersTable?.success ? 'CONNECT_OK' : 'FAIL'}
                      </span>
                    </div>
                    {dbDiag.playersTable?.success ? (
                      <div className="space-y-1 text-[11px]">
                        <div className="flex justify-between text-slate-400">
                          <span>Row Count:</span>
                          <span className="text-white font-bold">{dbDiag.playersTable.rowCount}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Latest ID Sample:</span>
                          <span className="text-cyan-400">
                            {dbDiag.playersTable.sample && dbDiag.playersTable.sample.length > 0 
                              ? `ID [${dbDiag.playersTable.sample[0].id}]`
                              : "No rows found"
                            }
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-pink-400 space-y-1 text-[11px]">
                        <div className="font-bold">QUERY EXPORT FAILURE:</div>
                        <div className="bg-slate-950 p-2 rounded-lg text-[10px] text-pink-500 whitespace-pre-wrap font-bold font-mono">
                          {dbDiag.playersTable?.error || "Unknown Error"}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 leading-snug">
                          Hint Code: {dbDiag.playersTable?.code || "N/A"}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Owners table container */}
                  <div className={`p-4 rounded-2xl border ${dbDiag.ownersTable?.success ? 'border-cyan-800 bg-slate-950/40' : 'border-pink-600 bg-pink-950/10'} space-y-2`}>
                    <div className="flex justify-between items-center border-b border-cyan-900 pb-1.5 mb-2">
                      <span className="font-bold text-white uppercase text-[11px]">📋 "owners" Table</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${dbDiag.ownersTable?.success ? 'bg-emerald-950 text-emerald-400' : 'bg-pink-950 text-pink-500'}`}>
                        {dbDiag.ownersTable?.success ? 'CONNECT_OK' : 'FAIL'}
                      </span>
                    </div>
                    {dbDiag.ownersTable?.success ? (
                      <div className="space-y-1 text-[11px]">
                        <div className="flex justify-between text-slate-400">
                          <span>Row Count:</span>
                          <span className="text-white font-bold">{dbDiag.ownersTable.rowCount}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Latest ID Sample:</span>
                          <span className="text-cyan-400">
                            {dbDiag.ownersTable.sample && dbDiag.ownersTable.sample.length > 0 
                              ? `ID [${dbDiag.ownersTable.sample[0].id}]`
                              : "No rows found"
                            }
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-pink-400 space-y-1 text-[11px]">
                        <div className="font-bold">QUERY EXPORT FAILURE:</div>
                        <div className="bg-slate-950 p-2 rounded-lg text-[10px] text-pink-500 whitespace-pre-wrap font-bold font-mono">
                          {dbDiag.ownersTable?.error || "Unknown Error"}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* CRITICAL STEP-BY-STEP ERROR HANDSHAKE RESOLUTIONS */}
                <div className="bg-slate-950 p-4 rounded-xl border-l-4 border-l-pink-500 space-y-3">
                  <div className="text-white font-black text-[11px] uppercase tracking-wide flex items-center gap-1.5 text-pink-400">
                    <span>⚙️ GLITCH RESOLUTION MATRIX // RESOLVING DB ISSUES</span>
                  </div>

                  {/* Diagnosis 1: Relation error (meaning schema tables missing) */}
                  {((dbDiag.playersTable?.error?.includes("relation") && dbDiag.playersTable?.error?.includes("does not exist")) ||
                    (dbDiag.ownersTable?.error?.includes("relation") && dbDiag.ownersTable?.error?.includes("does not exist"))) ? (
                    <div className="space-y-1 text-[11px] text-slate-300">
                      <div className="text-white font-extrabold uppercase">🚨 TABLE SCHEMA MISSING ERROR DETECTED</div>
                      <p className="leading-relaxed">
                        Your Supabase project database contains owners but doesn't have the <code className="text-cyan-400 bg-slate-900 px-1 rounded">players</code> or <code className="text-cyan-400 bg-slate-900 px-1 rounded">owners</code> tables created correctly.
                      </p>
                      <div className="font-bold text-white mt-1 pt-1 mb-1">TO FIX THIS IMMEDIATELY:</div>
                      <ol className="list-decimal pl-4 space-y-1.5 text-[10px] text-slate-400 leading-snug">
                        <li>Open your <strong className="text-cyan-400">Supabase Dashboard</strong>.</li>
                        <li>Click on the <strong className="text-white">SQL Editor</strong> on the left-hand navigation panel.</li>
                        <li>Create a <strong className="text-white">New Query</strong>.</li>
                        <li>Go to the file explorer or codebase, open and select all text in <strong className="text-cyan-400">supabase-schema.sql</strong>.</li>
                        <li>Paste that SQL block into the Supabase editor and click <strong className="text-emerald-400 font-bold bg-slate-900 px-1.5 rounded">RUN (Ctrl + Enter)</strong>.</li>
                        <li>Once compiled, tap the refresh button above to synchronize telemetry.</li>
                      </ol>
                    </div>
                  ) : null}

                  {/* Diagnosis 2: RLS blocking or empty players count but connected */}
                  {dbDiag.playersTable?.success && dbDiag.playersTable?.rowCount === 0 ? (
                    <div className="space-y-1.5 text-[11px] text-slate-300">
                      <div className="text-white font-extrabold uppercase text-cyan-400">📋 EMPTY PLAYERS TABLE // SEEDING ADVICE</div>
                      <p className="leading-relaxed">
                        The <code className="text-cyan-400 bg-slate-900 px-1">players</code> table connected successfully, but contains <strong className="text-white">zero records</strong>.
                      </p>
                      <div className="font-bold text-slate-150">REASONS AND IMMEDIATE ACTIONS:</div>
                      <ul className="list-disc pl-4 space-y-1.5 text-[10px] text-slate-400 leading-snug">
                        <li>
                          <strong className="text-slate-200">Supabase Row-Level Security (RLS) is Active:</strong> Go to your Supabase Table Editor, select <code className="text-cyan-400">players</code>, click on <strong className="text-white">RLS is Enabled</strong>, and <strong className="text-pink-400">DISABLE</strong> RLS, or configure a select policy allowing public select. If RLS is enabled without a corresponding select policy, Supabase silently returns 0 rows!
                        </li>
                        <li>
                          <strong className="text-slate-200">Incorrect Env Secret Key:</strong> Make sure the environment variable <code className="text-cyan-400">SUPABASE_SERVICE_KEY</code> is set to your project's master <strong className="text-white">service_role secret key</strong> (which bypasses RLS rules), NOT the Anon Public API Key.
                        </li>
                        <li>
                          <strong className="text-slate-200">Force Auto-Seeding:</strong> If the table is empty and you want to populate it with default mock candidates (Abhishek, Karthik, etc.), run the SQL INSERT statements inside <strong className="text-cyan-400">supabase-schema.sql</strong> in your Supabase SQL editor dashboard!
                        </li>
                      </ul>
                    </div>
                  ) : null}

                  {/* Diagnosis 3: DB connection failed because of keys */}
                  {(!dbDiag.playersTable?.success && !dbDiag.ownersTable?.success) && (
                    <div className="space-y-1 text-[11px] text-slate-300">
                      <div className="text-white font-extrabold uppercase">🚨 SUPABASE BACKING SERVER UNREACHABLE</div>
                      <p className="leading-relaxed">
                        The system was unable to communicate with your Supabase server instance.
                      </p>
                      <div className="font-bold text-white mt-1">CHECKS TO PERFORM:</div>
                      <ul className="list-decimal pl-4 mt-1 space-y-1 text-[10px] text-slate-400 leading-snug">
                        <li>Verify your <strong className="text-cyan-400">SUPABASE_URL</strong> is formatted correctly (e.g., <code className="text-slate-305 text-[9px] bg-slate-900 px-1">https://xxx.supabase.co</code>) with no trailing slashes.</li>
                        <li>Ensure <strong className="text-cyan-400">SUPABASE_SERVICE_KEY</strong> matches your project credentials exactly.</li>
                        <li>Check if your Supabase database project is currently paused or inactive.</li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* ADVANCED SEED ACTION MATRIX */}
                <div className="bg-slate-950 p-4 rounded-xl border border-dashed border-cyan-400 space-y-3">
                  <div className="text-white font-extrabold uppercase text-[11px] text-cyan-400">
                    ⚡ DIRECT ACTION: SYSTEM FORCE-SEED ENGINE
                  </div>
                  <p className="text-[10.5px] text-slate-400 leading-relaxed">
                    If your database has no players (due to a lazy handshake failure or database being set up after the container's cold start), click this button to force insert the 4 core reference players (Abhishek, Karthik, Shiva, Manjunath) and owners into the database.
                  </p>
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <button
                      onClick={triggerForceSeeding}
                      disabled={isForceSeeding}
                      className="w-full sm:w-auto bg-cyan-605 text-slate-950 hover:bg-cyan-400 active:scale-95 disabled:opacity-50 text-[11px] font-black px-4 py-2.5 rounded-xl uppercase tracking-wider cursor-pointer transition-all shrink-0"
                    >
                      {isForceSeeding ? "⚡ SEEDING ENGINE ACTIVE..." : "🚀 FORCE SYSTEM RE-SEED NOW"}
                    </button>
                    {forceSeedStatus && (
                      <span className="text-[10px] uppercase font-bold text-pink-400 animate-pulse tracking-wide font-mono">
                        {forceSeedStatus}
                      </span>
                    )}
                  </div>
                </div>

                {/* SQL Reference copy widget */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-white font-bold text-[11px] uppercase text-cyan-400 flex justify-between items-center">
                    <span>📜 DATABASE DDL TABLE BOOTSTRAP CODES</span>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Run this exact query block in your Supabase SQL editor to create matching structured schemas:
                  </p>
                  <pre className="text-[9px] text-slate-500 leading-snug p-3 bg-slate-900 border border-slate-800 max-h-[160px] overflow-y-auto whitespace-pre rounded overflow-x-auto select-all">
{`-- 1. PLAYERS TABLE
CREATE TABLE IF NOT EXISTS players (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  player_code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  age INTEGER NOT NULL,
  village VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL UNIQUE,
  aadhaar VARCHAR(50) NOT NULL UNIQUE,
  jersey_size VARCHAR(10) NOT NULL,
  photo_url TEXT NOT NULL,
  payment_status VARCHAR(20) DEFAULT 'pending'::VARCHAR,
  razorpay_order_id VARCHAR(255) NOT NULL UNIQUE,
  razorpay_payment_id VARCHAR(255) NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  role VARCHAR(100) NULL
);`}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER METRICS AND CREDIT CODES */}
      <footer className="mt-12 border-t border-slate-200 pt-6 flex flex-col md:flex-row justify-between items-center text-[10px] font-mono text-slate-400 uppercase tracking-wider select-none font-medium">
        <div>
          © 2026 MCC JUNIORS MANAGONDAHAWALI. ALL DIGITAL PROTOCOLS RESERVED.
        </div>
        <div className="mt-2 md:mt-0 flex space-x-6">
          <span>PORTAL_VERSION: v1.0.42_STABLE</span>
          <span>SYSTEM ACCELERATION: G-RUN SERVICE</span>
        </div>
      </footer>
    </div>
  );
}
