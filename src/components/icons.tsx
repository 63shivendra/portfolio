import type { SVGProps } from "react";
import {
  Activity,
  ArrowLeftRight,
  Blocks,
  BookOpen,
  Box,
  BriefcaseBusiness,
  ChartLine,
  FileSearch,
  Film,
  Flag,
  GitBranch,
  GraduationCap,
  Hand,
  Hospital,
  KeyRound,
  Languages,
  Layers,
  LockKeyhole,
  MessageSquareLock,
  Route,
  Scissors,
  Search,
  Smile,
  Target,
  Terminal,
  TextQuote,
  TrendingUp,
  Trophy,
  UserRoundX,
  WashingMachine,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { techIcons } from "@/content/tech-icons";

const map: Record<string, LucideIcon> = {
  listen: MessageSquareLock,
  session: KeyRound,
  profile: UserRoundX,
  job: BriefcaseBusiness,
  vote: Blocks,
  film: Film,
  route: Route,
  layers: Layers,
  box: Box,
  chart: ChartLine,
  terminal: Terminal,
  branch: GitBranch,
  scissors: Scissors,
  flag: Flag,
  teach: GraduationCap,
  trophy: Trophy,
  rank: TrendingUp,
  wind: Wind,
  target: Target,
  smile: Smile,
  text: TextQuote,
  book: BookOpen,
  threads: WashingMachine,
  reverse: ArrowLeftRight,
  lock: LockKeyhole,
  pulse: Activity,
  document: FileSearch,
  palm: Hand,
  hospital: Hospital,
  search: Search,
  translate: Languages,
};

/** Line icon whose strokes redraw when its row is hovered or focused. */
export function LineIcon({ name, size = 22 }: { name: string; size?: number }) {
  const Icon = map[name];
  return (
    <span className="line-icon" aria-hidden>
      <Icon size={size} strokeWidth={1.5} />
    </span>
  );
}

export function TechIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden>
      <path d={techIcons[name]} />
    </svg>
  );
}

export function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    </svg>
  );
}

export function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" rx="0.5" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}
