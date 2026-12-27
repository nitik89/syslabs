import {
  Activity,
  Bot,
  Boxes,
  Container,
  FlaskConical,
  GitBranch,
  Puzzle,
  Workflow,
  CloudLightning,
  Gauge,
  Cog,
  Database,
  Globe,
  HardDrive,
  KeyRound,
  Layers,
  Lock,
  LineChart,
  ListOrdered,
  Radio,
  MonitorSmartphone,
  Network,
  Search,
  Signpost,
  Server,
  ShieldCheck,
  ShieldEllipsis,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { CATALOG, NODE_KINDS, type BaseKind, type NodeKind, type NodeStatus } from "@/lib/sim";

const BASE_ICON: Record<BaseKind, LucideIcon> = {
  client: MonitorSmartphone,
  dns: Signpost,
  cdn: Globe,
  loadBalancer: Network,
  apiGateway: ShieldCheck,
  rateLimiter: Gauge,
  appGateway: ShieldEllipsis,
  websocketGateway: Radio,
  appServer: Server,
  serverless: CloudLightning,
  cache: Zap,
  sqlDb: Database,
  nosqlDb: Layers,
  timeseriesDb: LineChart,
  queue: ListOrdered,
  worker: Cog,
  objectStorage: HardDrive,
  search: Search,
  redisLock: Lock,
  zookeeper: KeyRound,
  monitoring: Activity,
  codeRepo: GitBranch,
  ciPipeline: Workflow,
  containerRegistry: Container,
  llm: Bot,
  fineTune: FlaskConical,
};

/**
 * Solid tile per component family, so a design can be read by colour from across the canvas.
 * Green, amber and red are left out on purpose: they mean health.
 */
const TRAFFIC = "text-on-accent bg-brand-blue";
const COMPUTE = "text-on-accent bg-brand-violet";
const DATA = "text-on-accent bg-brand-cyan";
const MESSAGING = "text-on-accent bg-brand-pink";
// The same slate in both themes; not text-white, which turns to dark ink in the light theme.
const NEUTRAL = "text-[oklch(0.98_0_0)] bg-[oklch(0.47_0.035_258)]";

const BASE_ACCENT: Record<BaseKind, string> = {
  client: NEUTRAL,
  dns: TRAFFIC,
  cdn: TRAFFIC,
  loadBalancer: TRAFFIC,
  apiGateway: TRAFFIC,
  rateLimiter: TRAFFIC,
  appGateway: TRAFFIC,
  websocketGateway: MESSAGING,
  appServer: COMPUTE,
  serverless: COMPUTE,
  cache: DATA,
  sqlDb: DATA,
  nosqlDb: DATA,
  timeseriesDb: DATA,
  queue: MESSAGING,
  worker: COMPUTE,
  objectStorage: DATA,
  search: DATA,
  redisLock: NEUTRAL,
  zookeeper: NEUTRAL,
  monitoring: NEUTRAL,
  codeRepo: NEUTRAL,
  ciPipeline: COMPUTE,
  containerRegistry: COMPUTE,
  llm: COMPUTE,
  fineTune: COMPUTE,
};

/** Named services reuse the icon and accent of the behavior they run as. */
const ICON_OVERRIDE: Partial<Record<NodeKind, LucideIcon>> = { custom: Puzzle, agentService: Bot, mcpServer: Puzzle, docker: Container, dockerBuild: Container };
const ACCENT_OVERRIDE: Partial<Record<NodeKind, string>> = {
  custom: NEUTRAL,
  agentService: COMPUTE,
  mcpServer: COMPUTE,
  playwright: COMPUTE,
};
export const KIND_ICON = Object.fromEntries(NODE_KINDS.map((k) => [k, ICON_OVERRIDE[k] ?? BASE_ICON[CATALOG[k].behavior]])) as Record<NodeKind, LucideIcon>;
export const KIND_ACCENT = Object.fromEntries(
  NODE_KINDS.map((k) => [k, ACCENT_OVERRIDE[k] ?? (CATALOG[k].group === "AI" ? COMPUTE : BASE_ACCENT[CATALOG[k].behavior])]),
) as Record<NodeKind, string>;

/** Palette sections by role. Each lists its generic blocks first, then named services that belong to it. */
const GROUP_BEHAVIORS: Array<{ title: string; icon: LucideIcon; behaviors: BaseKind[] }> = [
  { title: "Entry", icon: Globe, behaviors: ["client", "dns", "cdn", "loadBalancer", "appGateway", "apiGateway", "rateLimiter"] },
  { title: "Compute", icon: Server, behaviors: ["appServer", "serverless", "worker"] },
  { title: "Messaging", icon: ListOrdered, behaviors: ["queue", "websocketGateway"] },
  { title: "Databases", icon: Database, behaviors: ["sqlDb", "nosqlDb", "timeseriesDb"] },
  { title: "Storage", icon: HardDrive, behaviors: ["cache", "search", "objectStorage"] },
  { title: "AI", icon: Bot, behaviors: ["llm", "fineTune"] },
  { title: "Locks", icon: Lock, behaviors: ["redisLock", "zookeeper"] },
  { title: "Delivery", icon: GitBranch, behaviors: ["codeRepo", "ciPipeline", "containerRegistry"] },
  { title: "Ops", icon: Activity, behaviors: ["monitoring"] },
];

const groupOfBehavior = (b: BaseKind) => GROUP_BEHAVIORS.find((g) => g.behaviors.includes(b))!.title;

export interface PaletteGroup {
  title: string;
  icon: LucideIcon;
  /** Generic building blocks. */
  generic: NodeKind[];
  /** Named real-world services. */
  services: NodeKind[];
}

export const PALETTE_GROUPS: PaletteGroup[] = [
  ...GROUP_BEHAVIORS.map((g) => ({
    title: g.title,
    icon: g.icon,
    generic: g.behaviors as NodeKind[],
    services: NODE_KINDS.filter((k) => k !== "custom" && CATALOG[k].vendor && (CATALOG[k].group ?? groupOfBehavior(CATALOG[k].behavior)) === g.title),
  })),
  { title: "Custom", icon: Puzzle, generic: ["custom"], services: [] },
];



export const STATUS_RING: Record<NodeStatus, string> = {
  idle: "border-border",
  ok: "border-status-ok/70 shadow-[0_0_0_3px_color-mix(in_oklch,var(--status-ok)_18%,transparent)]",
  warn: "border-status-warn/80 shadow-[0_0_0_3px_color-mix(in_oklch,var(--status-warn)_20%,transparent)]",
  crit: "border-status-crit shadow-[0_0_0_3px_color-mix(in_oklch,var(--status-crit)_25%,transparent)]",
};

export const STATUS_TEXT: Record<NodeStatus, string> = {
  idle: "text-muted-foreground",
  ok: "text-status-ok",
  warn: "text-status-warn",
  crit: "text-status-crit",
};

export const STATUS_BAR: Record<NodeStatus, string> = {
  idle: "bg-muted-foreground/40",
  ok: "bg-status-ok",
  warn: "bg-status-warn",
  crit: "bg-status-crit",
};

export const STATUS_LABEL: Record<NodeStatus, string> = {
  idle: "No traffic",
  ok: "Healthy",
  warn: "Running hot",
  crit: "Overloaded / failing",
};

export { Boxes as EmptyCanvasIcon };
