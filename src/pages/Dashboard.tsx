import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BackIcon, EyeIcon, CommentIcon, UsersPlusIcon, FileIcon, ClockIcon,
  LightbulbIcon, HandshakeIcon, MegaphoneIcon, TaggedIcon, PlayIcon, StarIcon, HeartIcon,
  ShareIcon, BookmarkIcon, SendIcon, SettingsIcon, ReelsIcon,
} from "../components/common/icons";
import { useToast } from "../contexts/ToastContext";
import { useAuth } from "../contexts/AuthContext";
import { useEdits as useEditsCtx } from "../contexts/EditsContext";
import { Editable } from "../components/common/Editable";
import { LineChart } from "../components/common/LineChart";
import { formatCount } from "../utils/dateHelpers";

/** Instagram-style circular progress ring (Views / Interactions) */
function CircularRing({
  value,
  label,
  followersPct,
  size = 180,
  stroke = 10,
}: {
  value: React.ReactNode;
  label: string;
  followersPct: number;
  size?: number;
  stroke?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const followersLen = (Math.max(0, Math.min(100, followersPct)) / 100) * c;
  const nonLen = c - followersLen;
  return (
    <div className="relative mx-auto flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" className="text-secondary" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#8B5CF6"
          strokeWidth={stroke}
          strokeDasharray={`${nonLen} ${c}`}
          strokeDashoffset={0}
          strokeLinecap="round"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#E1306C"
          strokeWidth={stroke}
          strokeDasharray={`${followersLen} ${c}`}
          strokeDashoffset={-nonLen}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[13px] font-medium text-secondary-ink">{label}</p>
        <div className="mt-0.5 text-[28px] font-bold leading-none text-primary">{value}</div>
      </div>
    </div>
  );
}

/** Instagram-style repost / recycle arrows */
function RepostIcon({ size = 22, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M17 1l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 11V9a4 4 0 014-4h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7 23l-4-4 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 13v2a4 4 0 01-4 4H3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type Section =
  | "overview" | "views" | "interactions" | "followers" | "content" | "likes"
  | "reelInsights" | "editGraph"
  | "recap" | "bestpractices" | "inspiration" | "partnership" | "adtools" | "branded" | "trialreels";

interface InsightRow {
  id: Section;
  label: string;
  k: string;
  fallback: number;
  delta: string;
  icon: typeof EyeIcon;
}

const INSIGHTS: InsightRow[] = [
  { id: "views", label: "Views", k: "dash.views", fallback: 11600, delta: "up", icon: EyeIcon },
  { id: "interactions", label: "Interactions", k: "dash.interactions", fallback: 1400, delta: "up", icon: CommentIcon },
  { id: "followers", label: "New followers", k: "dash.followers", fallback: 54, delta: "up", icon: UsersPlusIcon },
  { id: "content", label: "Content you shared", k: "dash.content", fallback: 14, delta: "", icon: FileIcon },
];

interface ToolCard {
  id: Section;
  title: string;
  subtitle: string;
  icon: typeof ClockIcon;
  isNew?: boolean;
}

const TOOLS: ToolCard[] = [
  { id: "recap", title: "Monthly recap", subtitle: "See what you made happen last month", icon: ClockIcon, isNew: true },
  { id: "bestpractices", title: "Best practices", subtitle: "Tips to improve your content", icon: LightbulbIcon, isNew: true },
  { id: "inspiration", title: "Inspiration", subtitle: "Trending ideas for your next post", icon: StarIcon },
  { id: "partnership", title: "Partnership ads", subtitle: "Partner with a brand or creator for your next post", icon: HandshakeIcon },
  { id: "adtools", title: "Ad tools", subtitle: "Boost and promote your content", icon: MegaphoneIcon },
  { id: "branded", title: "Branded content", subtitle: "Manage brand partnerships", icon: TaggedIcon },
  { id: "trialreels", title: "Trial reels", subtitle: "Test content with a smaller audience first", icon: ReelsIcon, isNew: true },
];

function RangePills({ active, set, options }: { active: string; set: (v: string) => void; options: string[] }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => set(o)}
          className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            active === o ? "bg-primary text-bg" : "bg-secondary text-secondary-ink"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [section, setSection] = useState<Section>("overview");
  const [viewsTab, setViewsTab] = useState<"overview" | "audience">("overview");
  const [range, setRange] = useState("Last 30 days");
  const [graphRange, setGraphRange] = useState("Custom");
  const [reelTab, setReelTab] = useState<"overview" | "engagement" | "audience">("overview");
  const [reelAudienceTab, setReelAudienceTab] = useState<"country" | "age" | "gender">("country");
  const [showGraph, setShowGraph] = useState(true);
  const [drawMode, setDrawMode] = useState(false);
  const [graphCompare, setGraphCompare] = useState<"this" | "typical">("this");
  const [graphStart, setGraphStart] = useState("23 Jan");
  const [graphMid, setGraphMid] = useState("3 Feb");
  const [graphEnd, setGraphEnd] = useState("14 Feb");

  // ---------- VIEWS ----------
  if (section === "views") {
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-8">
        <Header title="Views" onBack={() => setSection("overview")} right={
          <button onClick={() => toast.show("Changing date range")} className="rounded-lg border border-border bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">
            {range} ▾
          </button>
        } />

        {/* tabs */}
        <div className="mx-4 mt-3 flex rounded-xl bg-secondary p-0.5">
          {(["overview", "audience"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setViewsTab(t)}
              className={`flex-1 rounded-lg py-1.5 text-[13px] font-semibold capitalize transition-colors ${
                viewsTab === t ? "bg-primary text-bg" : "text-secondary-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {viewsTab === "overview" ? (
          <div className="px-4 pt-4">
            {/* Instagram-style circular Views ring */}
            <div className="rounded-2xl border border-border bg-card px-4 pb-5 pt-6">
              <CircularRing
                label="Views"
                followersPct={useEditableNum("dash.followerspct", 7.9)}
                value={
                  <Editable
                    k="dash.views"
                    value={19652}
                    type="number"
                    label="Views"
                    format={(v) => Number(v).toLocaleString()}
                  />
                }
              />
              <div className="mt-5 flex items-center justify-center gap-6 text-[13px]">
                <span className="flex items-center gap-1.5 text-primary">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E1306C]" />
                  Followers{" "}
                  <b>
                    <Editable
                      k="dash.followerspct"
                      value={7.9}
                      type="number"
                      label="Followers %"
                      format={(v) => `${Number(v).toFixed(1)}%`}
                    />
                  </b>
                </span>
                <span className="flex items-center gap-1.5 text-primary">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
                  Non-followers{" "}
                  <b>
                    <Editable
                      k="dash.nonpct"
                      value={92.1}
                      type="number"
                      label="Non-followers %"
                      format={(v) => `${Number(v).toFixed(1)}%`}
                    />
                  </b>
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-[13px]">
                <span className="text-secondary-ink">Accounts reached</span>
                <span className="font-semibold text-primary">
                  <Editable
                    k="dash.reached"
                    value={1164}
                    type="number"
                    label="Accounts reached"
                    format={(v) => Number(v).toLocaleString()}
                  />
                  <span className="ml-1.5 text-[11px] font-semibold text-emerald-500">
                    +210,938,600%
                  </span>
                </span>
              </div>
            </div>

            {/* Top content grid — matches reference (994.6M, 182.3M…) */}
            <div className="mt-3">
              <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {[
                  { img: "/demo/post1.jpg", k: "views.post1", v: 994600000, date: "16 Mar" },
                  { img: "/demo/post2.jpg", k: "views.post2", v: 182300000, date: "12 Mar" },
                  { img: "/demo/post3.jpg", k: "views.post3", v: 141100000, date: "16 Mar" },
                  { img: "/demo/post4.jpg", k: "views.post4", v: 140500000, date: "3 Apr" },
                ].map((p) => (
                  <button
                    key={p.k}
                    onClick={() => setSection("reelInsights")}
                    className="relative h-[110px] w-[78px] shrink-0 overflow-hidden rounded-xl"
                  >
                    <img src={p.img} alt="" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-1.5 left-1.5 right-1.5">
                      <p className="flex items-center gap-0.5 text-[11px] font-bold text-white">
                        <PlayIcon size={10} className="text-white" />
                        <Editable
                          k={p.k}
                          value={p.v}
                          type="number"
                          label="Post views"
                          format={(v) => formatCount(Number(v))}
                          className="text-white"
                        />
                      </p>
                      <p className="text-[9px] text-white/80">{p.date}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* by content type */}
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-bold text-primary">By content type</p>
              <div className="mt-2 flex gap-1.5">
                {(["All", "Followers", "Non-followers"] as const).map((t) => (
                  <button
                    key={t}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      t === "All" ? "bg-primary text-bg" : "bg-secondary text-secondary-ink"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-3">
                {[
                  { label: "Reels", k: "dash.reelspct", pct: 99.9, icon: PlayIcon },
                  { label: "Stories", k: "dash.storiespct", pct: 0.1, icon: StarIcon },
                  { label: "Posts", k: "dash.postspct", pct: 0, icon: FileIcon },
                ].map((r) => (
                  <div key={r.label}>
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="flex items-center gap-2 font-medium text-primary">
                        <r.icon size={15} className="text-secondary-ink" /> {r.label}
                      </span>
                      <Editable k={r.k} value={r.pct} type="number" label={`${r.label} %`} format={(v) => `${Number(v).toFixed(1)}%`} className="font-bold text-primary" />
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${Math.max(useEditableNum(r.k, r.pct), 1)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* views over time — line chart like the reference */}
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-primary">Views over time</p>
                <button onClick={() => toast.show("Edit graph")} className="text-xs font-semibold text-accent">Edit graph</button>
              </div>
              <div className="mt-3">
                <LineChart baseK="dash.viewsbars" values={[820, 1150, 940, 1600, 1210, 1890, 1430, 1100, 1520, 1750, 990, 1280]} labels={Array.from({ length: 12 }, (_, i) => `D${i + 1}`)} axisLabels={["10 Feb", "24 Feb", "11 Mar"]} height={130} />
              </div>
            </div>

            {/* profile activity — matches reference */}
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1 text-sm font-bold text-primary">
                  Profile activity <span className="text-xs text-secondary-ink">ⓘ</span>
                </p>
                <span className="text-[13px] font-semibold text-primary">
                  <Editable k="dash.visits" value={9297} type="number" label="Profile activity" format={(v) => Number(v).toLocaleString()} />
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-secondary-ink">vs Mar 6 – Apr 4</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[13px] text-primary">Profile visits</span>
                <span className="flex items-center gap-2">
                  <Editable k="dash.visits" value={9297} type="number" label="Profile visits" format={(v) => Number(v).toLocaleString()} className="text-[13px] font-semibold text-primary" />
                  <span className="text-[12px] font-semibold text-emerald-500">
                    <Editable k="dash.visitsDelta" value={61880} type="number" label="Visits delta %" format={(v) => `+${Number(v).toLocaleString()}.0%`} />
                  </span>
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* ---------- AUDIENCE TAB ---------- */
          <div className="px-4 pt-4">
            {/* top towns/cities — editable names + bars */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-bold text-primary">Top towns/cities</p>
              <div className="mt-3 space-y-3">
                {[
                  { name: "Dhanbad", nameK: "aud.town1.name", k: "aud.town1", v: 1.7 },
                  { name: "Mumbai", nameK: "aud.town2.name", k: "aud.town2", v: 1.1 },
                  { name: "New York", nameK: "aud.town3.name", k: "aud.town3", v: 1.0 },
                  { name: "Hyderabad", nameK: "aud.town4.name", k: "aud.town4", v: 0.8 },
                ].map((c) => (
                  <div key={c.k}>
                    <div className="flex items-center justify-between text-[13px]">
                      <Editable k={c.nameK} value={c.name} type="text" label="Town/city" className="font-medium text-primary" />
                      <Editable k={c.k} value={c.v} type="number" label="Town %" format={(v) => `${Number(v).toFixed(1)}`} className="font-semibold text-primary" />
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${Math.max(useEditableNum(c.k, c.v) * 20, 4)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* top countries — editable names + bars */}
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-bold text-primary">Top countries</p>
              <div className="mt-3 space-y-3">
                {[
                  { name: "India", nameK: "aud.c1.name", k: "aud.c1", v: 43 },
                  { name: "United States", nameK: "aud.c2.name", k: "aud.c2", v: 9.2 },
                  { name: "Uzbekistan", nameK: "aud.c3.name", k: "aud.c3", v: 4.3 },
                  { name: "Syria", nameK: "aud.c4.name", k: "aud.c4", v: 4.0 },
                ].map((c) => (
                  <div key={c.k}>
                    <div className="flex items-center justify-between text-[13px]">
                      <Editable k={c.nameK} value={c.name} type="text" label="Country name" className="font-medium text-primary" />
                      <Editable k={c.k} value={c.v} type="number" label="Country %" format={(v) => `${Number(v)}`} className="font-semibold text-primary" />
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${Math.max(useEditableNum(c.k, c.v), 2)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* top age ranges */}
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-bold text-primary">Top age ranges</p>
              <div className="mt-2.5 space-y-3">
                {[
                  { label: "18-24", k: "aud.age1", v: 35.8 },
                  { label: "13-17", k: "aud.age2", v: 29.0 },
                  { label: "25-34", k: "aud.age3", v: 22.1 },
                  { label: "35-44", k: "aud.age4", v: 7.9 },
                ].map((a) => (
                  <div key={a.label}>
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-primary">{a.label}</span>
                      <span className="flex items-center gap-2">
                        <span className="text-[11px] text-secondary-ink">Men</span>
                        <Editable k={`${a.k}.men`} value={Math.round(a.v * 10) / 10} type="number" label={`${a.label} Men %`} format={(v) => `${Number(v).toFixed(1)}`} className="font-bold text-primary" />
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-[#0095f6]" style={{ width: `${Math.max(useEditableNum(`${a.k}.men`, a.v), 2)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <p className="mt-4 px-4 text-[11px] text-quaternary">Date range: {range} · based on public activity</p>
      </div>
    );
  }

  // ---------- INTERACTIONS ----------
  if (section === "interactions") {
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-8">
        <Header title="Interactions" onBack={() => setSection("overview")} right={
          <button onClick={() => toast.show("Changing date range")} className="rounded-lg border border-border bg-secondary px-2.5 py-1 text-xs font-semibold text-primary">{range} ▾</button>
        } />
        <div className="px-4 pt-4">
          {/* Instagram-style circular Interactions ring */}
          <div className="rounded-2xl border border-border bg-card px-4 pb-5 pt-6">
            <CircularRing
              label="Interactions"
              followersPct={useEditableNum("dash.intFpct", 0.8)}
              value={
                <Editable
                  k="dash.interactions"
                  value={40984}
                  type="number"
                  label="Interactions"
                  format={(v) => Number(v).toLocaleString()}
                />
              }
            />
            <div className="mt-5 flex items-center justify-center gap-6 text-[13px]">
              <span className="flex items-center gap-1.5 text-primary">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E1306C]" />
                Followers{" "}
                <b>
                  <Editable
                    k="dash.intFpct"
                    value={0.8}
                    type="number"
                    label="Followers %"
                    format={(v) => `${Number(v).toFixed(1)}%`}
                  />
                </b>
              </span>
              <span className="flex items-center gap-1.5 text-primary">
                <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" />
                Non-followers{" "}
                <b>
                  <Editable
                    k="dash.intNpct"
                    value={99.2}
                    type="number"
                    label="Non-followers %"
                    format={(v) => `${Number(v).toFixed(1)}%`}
                  />
                </b>
              </span>
            </div>
          </div>

          {/* By content type */}
          <div className="mt-3 rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-bold text-primary">By content type</p>
            <div className="mt-3 flex gap-1.5">
              {(["All", "Followers", "Non-followers"] as const).map((t) => (
                <button
                  key={t}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                    t === "All" ? "bg-primary text-bg" : "bg-secondary text-secondary-ink"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-primary">Reels</span>
                <Editable
                  k="dash.intReelspct"
                  value={99.9}
                  type="number"
                  label="Reels %"
                  format={(v) => `${Number(v).toFixed(1)}%`}
                  className="font-bold text-primary"
                />
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-[#8B5CF6]"
                  style={{ width: `${Math.max(useEditableNum("dash.intReelspct", 99.9), 1)}%` }}
                />
              </div>
            </div>
          </div>

          <button onClick={() => setSection("likes")} className="mt-3 flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3.5">
            <span className="flex items-center gap-3 text-sm font-medium text-primary">
              <HeartIcon size={18} className="text-secondary-ink" /> Likes
            </span>
            <span className="flex items-center gap-2">
              <Editable k="dash.likes" value={7182459} type="number" label="Likes" format={(v) => Number(v).toLocaleString()} className="text-sm font-bold text-primary" />
              <span className="text-quaternary">›</span>
            </span>
          </button>
          <button onClick={() => setSection("editGraph")} className="mt-2 flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3.5">
            <span className="flex items-center gap-3 text-sm font-medium text-primary">
              <FileIcon size={18} className="text-secondary-ink" /> Interactions over time
            </span>
            <span className="text-quaternary">›</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------- LIKES ----------
  if (section === "likes") {
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-8">
        <Header title="Likes" onBack={() => setSection("interactions")} />
        <div className="px-4 pt-4">
          <div className="rounded-2xl border border-border bg-card p-5 text-center">
            <p className="text-xs text-secondary-ink">Likes on your posts</p>
            <p className="mt-2 text-4xl font-bold text-primary">
              <Editable k="dash.likes" value={7182459} type="number" label="Likes" format={(v) => Number(v).toLocaleString()} />
            </p>
            <p className="mt-1 text-xs font-semibold text-emerald-500">↑ 12% vs previous period</p>
          </div>
          <div className="mt-3 rounded-2xl border border-border bg-card p-4">
            <p className="mb-2 text-sm font-bold text-primary">Likes over time</p>
            <LineChart baseK="dash.likesbars" values={[420000, 610000, 380000, 900000, 720000, 1180000, 640000, 810000]} labels={["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]} axisLabels={["10 Feb", "24 Feb", "11 Mar"]} />
          </div>
        </div>
      </div>
    );
  }

  // ---------- REEL INSIGHTS ----------
  if (section === "reelInsights") {
    // Matches reference: ❤️ 718,245 · 💬 75,223 · 🔄 346,400 · ✈️ 1,157,608 · 🔖 1,832,500
    const reelStats = [
      { label: "Likes", k: "reel.likes", v: 718245, Icon: HeartIcon },
      { label: "Comments", k: "reel.comments", v: 75223, Icon: CommentIcon },
      { label: "Reposts", k: "reel.reposts", v: 346400, Icon: RepostIcon },
      { label: "Shares", k: "reel.shares", v: 1157608, Icon: SendIcon },
      { label: "Saves", k: "reel.saves", v: 1832500, Icon: BookmarkIcon },
    ];
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-8">
        <Header title="Reel insights" onBack={() => setSection("overview")} right={
          <button onClick={() => toast.show("Done")} className="text-sm font-semibold text-accent">Done</button>
        } />

        {/* content preview */}
        <div className="px-4 pt-4">
          <div className="mx-auto h-16 w-16 overflow-hidden rounded-xl border border-border">
            <img src="/demo/post1.jpg" alt="" className="h-full w-full object-cover" />
          </div>

          {/* Instagram-style icon row: Heart · Comment · Repost · Share · Save */}
          <div className="mt-4 flex items-start justify-between px-1">
            {reelStats.map((s) => (
              <div key={s.label} className="flex flex-1 flex-col items-center gap-1">
                <s.Icon size={22} className="text-primary" />
                <Editable
                  k={s.k}
                  value={s.v}
                  type="number"
                  label={s.label}
                  format={(v) => Number(v).toLocaleString()}
                  className="text-[12px] font-semibold text-primary"
                />
              </div>
            ))}
          </div>
        </div>

        {/* tabs */}
        <div className="mx-4 mt-3 flex rounded-xl bg-secondary p-0.5">
          {(["overview", "engagement", "audience"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setReelTab(t)}
              className={`flex-1 rounded-lg py-1.5 text-[13px] font-semibold capitalize transition-colors ${
                reelTab === t ? "bg-primary text-bg" : "text-secondary-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {reelTab === "overview" && (
          <div className="px-4 pt-4">
            {/* Summary cards — matches reference */}
            <div className="mb-1 flex items-center gap-1">
              <p className="text-sm font-bold text-primary">Summary</p>
              <span className="text-xs text-secondary-ink">ⓘ</span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2.5">
              {[
                { label: "Views", k: "reel.views", v: 43094754 },
                { label: "Accounts reached", k: "reel.reached", v: 43094754 },
                { label: "Average watch time", k: "reel.watch", v: 0, fmt: (x: number) => `${x}s` },
                { label: "Follows", k: "reel.follows", v: 0 },
              ].map((c) => (
                <div key={c.label} className="rounded-2xl border border-border bg-card p-3.5">
                  <p className="text-[11px] text-secondary-ink">{c.label}</p>
                  <p className="mt-0.5 text-lg font-bold text-primary">
                    <Editable
                      k={c.k}
                      value={c.v}
                      type="number"
                      label={c.label}
                      format={(v) => (c.fmt ? c.fmt(Number(v)) : Number(v).toLocaleString())}
                    />
                  </p>
                </div>
              ))}
            </div>

            {/* Views over time */}
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1 text-sm font-bold text-primary">
                  Views over time <span className="text-xs text-secondary-ink">ⓘ</span>
                </p>
                <span className="text-[13px] font-semibold text-primary">
                  <Editable k="reel.views" value={43094754} type="number" label="Views" format={(v) => Number(v).toLocaleString()} />
                </span>
              </div>
              <div className="mt-2 flex gap-1.5">
                {(["All", "Followers", "Non-followers"] as const).map((t) => (
                  <button
                    key={t}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      t === "All" ? "bg-primary text-bg" : "bg-secondary text-secondary-ink"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="mt-3">
                <LineChart
                  baseK="reel.bars"
                  values={[3200000, 5800000, 4100000, 9200000, 6600000, 11000000, 8400000, 5100000, 6300000, 4500000, 7200000, 8800000]}
                  labels={Array.from({ length: 12 }, (_, i) => `D${i + 1}`)}
                  axisLabels={["23 Jan", "3 Feb", "14 Feb"]}
                />
              </div>
              <button
                onClick={() => setSection("editGraph")}
                className="mt-2 w-full rounded-xl bg-secondary py-2 text-center text-[13px] font-semibold text-accent"
              >
                Edit graph
              </button>
            </div>
          </div>
        )}

        {reelTab === "engagement" && (
          <div className="space-y-3 px-4 pt-4">
            {/* Rates — matches reference */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="space-y-3.5">
                {[
                  { label: "Save rate", k: "reel.saveRate", v: 4.3, Icon: BookmarkIcon },
                  { label: "Repost rate", k: "reel.repostRate", v: 0.8, Icon: RepostIcon },
                  { label: "Comment rate", k: "reel.commentRate", v: 0.2, Icon: CommentIcon },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between">
                    <span className="flex items-center gap-2.5 text-[14px] text-primary">
                      <r.Icon size={18} className="text-secondary-ink" />
                      {r.label}
                    </span>
                    <Editable
                      k={r.k}
                      value={r.v}
                      type="number"
                      label={r.label}
                      format={(v) => `${Number(v).toFixed(1)}%`}
                      className="text-[14px] font-semibold text-primary"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* How long people watched — retention curve */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="flex items-center gap-1 text-sm font-bold text-primary">
                How long people watched your reel
                <span className="text-xs text-secondary-ink">ⓘ</span>
              </p>
              <div className="mt-1 flex items-center justify-between text-[11px] text-secondary-ink">
                <span>0:00</span>
                <span>0:19</span>
              </div>
              <div className="mt-2">
                <LineChart
                  baseK="reel.retention"
                  values={[100, 88, 72, 58, 45, 38, 32, 28]}
                  labels={["0s", "3s", "6s", "9s", "12s", "15s", "17s", "19s"]}
                  axisLabels={["0:00", "0:10", "0:19"]}
                  height={140}
                  color="#C026A6"
                  showMax={false}
                />
              </div>
              <button
                onClick={() => setSection("editGraph")}
                className="mt-2 w-full rounded-xl bg-secondary py-2 text-center text-[13px] font-semibold text-accent"
              >
                Edit graph
              </button>
            </div>

            {/* When people liked your reel */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="flex items-center gap-1 text-sm font-bold text-primary">
                When people liked your reel
                <span className="text-xs text-secondary-ink">ⓘ</span>
              </p>
              <div className="mt-1 flex items-center justify-between text-[11px] text-secondary-ink">
                <span>0:00</span>
                <span>0:30</span>
              </div>
              <div className="mt-2">
                <LineChart
                  baseK="reel.likedAt"
                  values={[70, 48, 32, 22, 15, 12, 10, 9]}
                  labels={["0s", "4s", "8s", "12s", "16s", "20s", "25s", "30s"]}
                  axisLabels={["0:00", "0:15", "0:30"]}
                  height={140}
                  color="#C026A6"
                  showMax={false}
                />
              </div>
              <button
                onClick={() => setSection("editGraph")}
                className="mt-2 w-full rounded-xl bg-secondary py-2 text-center text-[13px] font-semibold text-accent"
              >
                Edit graph
              </button>
            </div>

            {/* Raw engagement counts */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-bold text-primary">Engagement counts</p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {reelStats.map((e) => (
                  <div key={e.label} className="rounded-xl bg-secondary px-3.5 py-2.5">
                    <Editable
                      k={e.k}
                      value={e.v}
                      type="number"
                      label={e.label}
                      format={(v) => Number(v).toLocaleString()}
                      className="text-base font-bold text-primary"
                    />
                    <p className="mt-0.5 text-[11px] text-secondary-ink">{e.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {reelTab === "audience" && (
          <div className="space-y-3 px-4 pt-4">
            {/* Who viewed your reel */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="flex items-center gap-1 text-sm font-bold text-primary">
                Who viewed your reel
                <span className="text-xs text-secondary-ink">ⓘ</span>
              </p>
              <div className="mt-3 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-1.5 text-primary">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#8B5CF6]" /> Followers
                    </span>
                    <b>
                      <Editable k="reel.fpct" value={42} type="number" label="Followers %" format={(v) => `${Number(v).toFixed(1)}%`} />
                    </b>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${useEditableNum("reel.fpct", 42)}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-1.5 text-primary">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0095f6]" /> Non-followers
                    </span>
                    <b>
                      <Editable k="reel.npct" value={58} type="number" label="Non-followers %" format={(v) => `${Number(v).toFixed(1)}%`} />
                    </b>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-[#0095f6]" style={{ width: `${useEditableNum("reel.npct", 58)}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Audience details */}
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="flex items-center gap-1 text-sm font-bold text-primary">
                Audience details
                <span className="text-xs text-secondary-ink">ⓘ</span>
              </p>
              <div className="mt-2 flex rounded-lg bg-secondary p-0.5">
                {(["country", "age", "gender"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setReelAudienceTab(t)}
                    className={`flex-1 rounded-md py-1.5 text-[12px] font-semibold capitalize transition-colors ${
                      reelAudienceTab === t ? "bg-primary text-bg" : "text-secondary-ink"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {reelAudienceTab === "country" && (
                <div className="mt-3 space-y-3">
                  {[
                    { name: "United States", nameK: "reel.ctry1.name", k: "reel.ctry1", v: 54.1 },
                    { name: "Iran", nameK: "reel.ctry2.name", k: "reel.ctry2", v: 19.9 },
                    { name: "India", nameK: "reel.ctry3.name", k: "reel.ctry3", v: 12.4 },
                    { name: "United Kingdom", nameK: "reel.ctry4.name", k: "reel.ctry4", v: 6.8 },
                  ].map((c) => (
                    <div key={c.k}>
                      <div className="flex items-center justify-between text-[13px]">
                        <Editable k={c.nameK} value={c.name} type="text" label="Country name" className="font-medium text-primary" />
                        <Editable k={c.k} value={c.v} type="number" label="Country %" format={(v) => `${Number(v).toFixed(1)}%`} className="font-semibold text-primary" />
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${Math.max(useEditableNum(c.k, c.v), 2)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {reelAudienceTab === "age" && (
                <div className="mt-3 space-y-3">
                  {[
                    { name: "18-24", k: "reel.age1", v: 38.2 },
                    { name: "25-34", k: "reel.age2", v: 29.7 },
                    { name: "13-17", k: "reel.age3", v: 18.4 },
                    { name: "35-44", k: "reel.age4", v: 8.1 },
                  ].map((c) => (
                    <div key={c.name}>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-primary">{c.name}</span>
                        <Editable k={c.k} value={c.v} type="number" label={`${c.name} %`} format={(v) => `${Number(v).toFixed(1)}%`} className="font-semibold text-primary" />
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${Math.max(useEditableNum(c.k, c.v), 2)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {reelAudienceTab === "gender" && (
                <div className="mt-3 space-y-3">
                  {[
                    { name: "Men", k: "reel.men", v: 61.4 },
                    { name: "Women", k: "reel.women", v: 38.6 },
                  ].map((c) => (
                    <div key={c.name}>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-primary">{c.name}</span>
                        <Editable k={c.k} value={c.v} type="number" label={`${c.name} %`} format={(v) => `${Number(v).toFixed(1)}%`} className="font-semibold text-primary" />
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                        <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${Math.max(useEditableNum(c.k, c.v), 2)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------- EDIT GRAPH (Instagram-style advanced) ----------
  if (section === "editGraph") {
    const timeRanges = ["Custom", "12h", "24h"];
    const graphValues = graphCompare === "this"
      ? [35, 52, 48, 78, 95, 72, 55, 42]
      : [40, 45, 50, 55, 58, 56, 52, 48];
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-8">
        <Header
          title="Reel insights"
          onBack={() => setSection("reelInsights")}
          right={
            <button
              onClick={() => {
                toast.show("Graph updated ✓", "success");
                setSection("reelInsights");
              }}
              className="text-sm font-semibold text-accent"
            >
              Done
            </button>
          }
        />

        <div className="px-4 pt-3">
          {/* Views over time header */}
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-1 text-sm font-bold text-primary">
              Views over time <span className="text-xs text-secondary-ink">ⓘ</span>
            </p>
            <span className="text-[13px] font-semibold text-primary">
              <Editable k="reel.views" value={43094754} type="number" label="Views" format={(v) => Number(v).toLocaleString()} />
            </span>
          </div>
          <div className="mt-2 flex gap-1.5">
            {(["All", "Followers", "Non-followers"] as const).map((t) => (
              <button
                key={t}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                  t === "All" ? "bg-primary text-bg" : "bg-secondary text-secondary-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Show Graph toggle */}
          <div className="mt-4 rounded-2xl border border-border bg-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[14px] font-semibold text-primary">Show Graph</p>
                <p className="text-[11px] text-secondary-ink">Toggle off only on this device</p>
              </div>
              <button
                onClick={() => setShowGraph((v) => !v)}
                className={`relative h-7 w-12 rounded-full transition-colors ${showGraph ? "bg-[#0095f6]" : "bg-secondary"}`}
                aria-label="Toggle graph"
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    showGraph ? "left-5" : "left-0.5"
                  }`}
                />
              </button>
            </div>

            {/* Time Range */}
            <div className="mt-4">
              <p className="mb-2 text-[13px] font-semibold text-primary">Time Range</p>
              <div className="flex gap-2">
                {timeRanges.map((t) => (
                  <button
                    key={t}
                    onClick={() => setGraphRange(t)}
                    className={`rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                      graphRange === t
                        ? "border-primary bg-transparent text-primary"
                        : "border-transparent bg-secondary text-secondary-ink"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Start / Mid / End dates */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                { label: "Start", value: graphStart, set: setGraphStart, k: "graph.start" },
                { label: "Mid", value: graphMid, set: setGraphMid, k: "graph.mid" },
                { label: "End", value: graphEnd, set: setGraphEnd, k: "graph.end" },
              ].map((d) => (
                <div key={d.label} className="rounded-xl bg-secondary px-3 py-2 text-center">
                  <p className="text-[10px] text-secondary-ink">{d.label}</p>
                  <Editable
                    k={d.k}
                    value={d.value}
                    type="text"
                    label={d.label}
                    className="mt-0.5 block text-[13px] font-semibold text-primary"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Edit Graph card */}
          {showGraph && (
            <div className="mt-3 rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary">
                    <path d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                  <p className="text-[14px] font-semibold text-primary">Edit Graph</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-secondary-ink">Draw</span>
                  <button
                    onClick={() => {
                      setDrawMode((v) => !v);
                      toast.show(drawMode ? "Draw mode off" : "Draw mode on — tap to edit points");
                    }}
                    className={`relative h-6 w-10 rounded-full transition-colors ${drawMode ? "bg-[#0095f6]" : "bg-secondary"}`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        drawMode ? "left-4" : "left-0.5"
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => setSection("reelInsights")}
                    className="ml-1 text-secondary-ink"
                    aria-label="Close"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <p className="mt-1 text-[11px] text-secondary-ink">
                {drawMode
                  ? "Tap to add · Drag to adjust · Double-tap to remove"
                  : "Auto-generated from views · Turn on Draw to edit manually"}
              </p>

              {/* Date pills under edit */}
              <div className="mt-3 flex gap-2">
                {[graphStart, graphMid, graphEnd].map((d) => (
                  <span key={d} className="rounded-full bg-secondary px-3 py-1 text-[12px] font-medium text-primary">
                    {d}
                  </span>
                ))}
              </div>

              {/* This reel vs Typical */}
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => setGraphCompare("this")}
                  className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold ${
                    graphCompare === "this"
                      ? "border-[#C026A6] text-[#C026A6]"
                      : "border-border text-secondary-ink"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-[#C026A6]" /> This reel
                </button>
                <button
                  onClick={() => setGraphCompare("typical")}
                  className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold ${
                    graphCompare === "typical"
                      ? "border-[#a8a8a8] text-primary"
                      : "border-border text-secondary-ink"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-[#a8a8a8]" /> Typical
                </button>
              </div>

              {/* Graph */}
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[10px] text-secondary-ink">
                  <span>100%</span>
                </div>
                <LineChart
                  baseK={graphCompare === "this" ? "graph.this" : "graph.typical"}
                  values={graphValues}
                  labels={graphValues.map((_, i) => `P${i + 1}`)}
                  axisLabels={[graphStart, graphMid, graphEnd]}
                  height={160}
                  color="#C026A6"
                  showMax={false}
                />
                <div className="mt-1 flex justify-between text-[10px] text-secondary-ink">
                  <span>50%</span>
                </div>
              </div>

              {drawMode && (
                <p className="mt-3 rounded-xl bg-secondary px-3 py-2 text-center text-[11px] text-secondary-ink">
                  Long-press any point on the graph to edit its value
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------- TOOLS ----------
  const tool = TOOLS.find((t) => t.id === section);
  if (tool) {
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-6">
        <Header title={tool.title} onBack={() => setSection("overview")} />
        <div className="px-4 pt-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary"><tool.icon size={20} /></span>
            <p className="mt-3 text-sm font-bold text-primary">{tool.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-secondary-ink">{tool.subtitle}</p>

            {section === "recap" && (
              <div className="mt-4 space-y-2.5">
                {[
                  { label: "Accounts reached", k: "recap.reached", v: 1164, delta: "+12%" },
                  { label: "Profile visits", k: "recap.visits", v: 9297, delta: "+8%" },
                  { label: "Total time watched", k: "recap.watch", v: 2530, delta: "+5%", min: true },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between rounded-xl bg-secondary px-3.5 py-2.5">
                    <span className="text-[13px] text-primary">{r.label}</span>
                    <span className="flex items-center gap-2 text-sm font-bold text-primary">
                      <Editable k={r.k} value={r.v} type="number" label={r.label} format={(v) => (r.min ? `${Math.round(Number(v) / 60)}h ${Number(v) % 60}m` : Number(v).toLocaleString())} />
                      <span className="text-xs font-semibold text-emerald-500">{r.delta}</span>
                    </span>
                  </div>
                ))}
                <button onClick={() => toast.show("Monthly recap shared ✓", "success")} className="w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-white">Share recap</button>
              </div>
            )}

            {section === "bestpractices" && (
              <div className="mt-4 space-y-2.5">
                {[
                  "Post Reels at peak hours (6–9 PM) for up to 3× reach",
                  "Use 3–5 hashtags that match your niche",
                  "Reply to comments in the first hour to boost ranking",
                  "Keep captions short — first 2 lines matter most",
                ].map((tip, i) => (
                  <button key={i} onClick={() => toast.show(`Practice ${i + 1} applied ✓`, "success")} className="flex w-full items-start gap-2.5 rounded-xl bg-secondary px-3.5 py-3 text-left">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-white">{i + 1}</span>
                    <span className="text-[13px] leading-snug text-primary">{tip}</span>
                  </button>
                ))}
              </div>
            )}

            {section === "inspiration" && (
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {[1, 2, 3, 4].map((i) => (
                  <button key={i} onClick={() => toast.show("Opening inspiration post")} className="overflow-hidden rounded-xl border border-border">
                    <img src={`/demo/post${i}.jpg`} alt="" className="aspect-square w-full object-cover" />
                    <p className="px-2 py-1.5 text-[11px] font-semibold text-primary">{i % 2 ? "Trending audio" : "Behind the scenes"}</p>
                  </button>
                ))}
              </div>
            )}

            {section === "partnership" && (
              <div className="mt-4 space-y-2.5">
                {[
                  { brand: "GlowSkin Co.", desc: "Skincare · 120K followers", amt: "₹8,000" },
                  { brand: "FitFuel", desc: "Fitness · 340K followers", amt: "₹15,000" },
                  { brand: "TravelNest", desc: "Travel · 89K followers", amt: "₹6,500" },
                ].map((b) => (
                  <button key={b.brand} onClick={() => toast.show(`Partnership with ${b.brand} requested ✓`, "success")} className="flex w-full items-center gap-3 rounded-xl border border-border px-3.5 py-3 text-left">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-bold text-primary">{b.brand[0]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-primary">{b.brand}</span>
                      <span className="block truncate text-[11px] text-secondary-ink">{b.desc}</span>
                    </span>
                    <span className="text-sm font-bold text-accent">{b.amt}</span>
                  </button>
                ))}
              </div>
            )}

            {section === "adtools" && (
              <div className="mt-4 space-y-2.5">
                {[
                  { label: "Boost a post", desc: "Reach more people with paid promotion" },
                  { label: "Create an ad", desc: "Build a campaign from scratch" },
                  { label: "Promote Reels", desc: "Get your Reels in front of new audiences" },
                ].map((a) => (
                  <button key={a.label} onClick={() => toast.show(`Launching: ${a.label} (demo)`, "success")} className="flex w-full items-center gap-3 rounded-xl border border-border px-3.5 py-3 text-left">
                    <span className="flex-1">
                      <span className="block text-[13px] font-bold text-primary">{a.label}</span>
                      <span className="block text-[11px] text-secondary-ink">{a.desc}</span>
                    </span>
                    <span className="text-quaternary">›</span>
                  </button>
                ))}
              </div>
            )}

            {section === "branded" && (
              <div className="mt-4 space-y-2.5">
                <div className="rounded-xl bg-secondary px-3.5 py-3">
                  <p className="text-[13px] font-bold text-primary">Branded content tools</p>
                  <p className="mt-0.5 text-[11px] text-secondary-ink">Approve brand tags, set content requirements and review tags from partners.</p>
                </div>
                {["Approve brand tags", "Set content requirements", "Review tags"].map((b) => (
                  <button key={b} onClick={() => toast.show(`${b} — demo`, "success")} className="flex w-full items-center justify-between rounded-xl border border-border px-3.5 py-3 text-left">
                    <span className="text-[13px] font-semibold text-primary">{b}</span>
                    <span className="text-quaternary">›</span>
                  </button>
                ))}
              </div>
            )}

            {section === "trialreels" && (
              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-secondary px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-bold text-primary">Trial reels</p>
                    <span className="rounded-full bg-[#0095f6] px-1.5 py-0.5 text-[10px] font-bold text-white">New</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-secondary-ink">
                    Share a reel with a small audience first. See how it performs before posting to everyone.
                  </p>
                </div>
                <div className="rounded-2xl border border-border p-4">
                  <p className="text-[13px] font-semibold text-primary">Audience size</p>
                  <p className="mt-1 text-2xl font-bold text-primary">
                    <Editable k="trial.audience" value={10} type="number" label="Audience %" format={(v) => `${Number(v)}%`} />
                  </p>
                  <p className="mt-0.5 text-[11px] text-secondary-ink">of your followers will see this trial</p>
                </div>
                <button
                  onClick={() => toast.show("Trial reel started ✓", "success")}
                  className="w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-white"
                >
                  Start trial reel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------- CONTENT (list) ----------
  if (section === "content") {
    const contentRows = [
      { label: "Reel · Golden hour in Goa", k: "content1", v: 43094754 },
      { label: "Reel · Monday mornings", k: "content2", v: 1823000 },
      { label: "Post · Leg day", k: "content3", v: 640000 },
    ];
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-8">
        <Header title="Content you shared" onBack={() => setSection("overview")} />
        <div className="px-4 pt-3">
          <div className="flex items-center justify-between px-1 pb-2">
            <span className="text-[11px] text-quaternary">10 Feb–11 Mar</span>
            <button onClick={() => toast.show("Filtering content")} className="text-xs font-semibold text-accent">Filter</button>
          </div>
          {contentRows.map((r, i) => (
            <button key={r.k} onClick={() => setSection("reelInsights")} className="mb-2.5 flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left">
              <img src={`/demo/post${i + 1}.jpg`} alt="" className="h-14 w-14 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-primary">{r.label}</span>
                <span className="block text-[11px] text-secondary-ink">Views</span>
              </span>
              <span className="flex items-center gap-1.5 text-sm font-bold text-primary">
                <Editable k={`dash.${r.k}`} value={r.v} type="number" label="Views" format={(v) => formatCount(Number(v))} />
                <span className="text-quaternary">›</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ---------- FOLLOWERS ----------
  if (section === "followers") {
    return (
      <div className="flex min-h-screen flex-col bg-bg pb-8">
        <Header title="New followers" onBack={() => setSection("overview")} />
        <div className="px-4 pt-4">
          <div className="rounded-2xl border border-border bg-card p-5 text-center">
            <p className="text-4xl font-bold text-primary">
              <Editable k="dash.followers" value={54} type="number" label="New followers" />
            </p>
            <p className="mt-1 text-xs font-semibold text-emerald-500">↑ vs previous period</p>
          </div>
          <div className="mt-3 rounded-2xl border border-border bg-card p-4">
            <p className="mb-2 text-sm font-bold text-primary">Followers over time</p>
            <LineChart baseK="dash.followbars" values={[4, 9, 6, 14, 8, 21, 12, 17, 10, 15, 19, 26]} labels={Array.from({ length: 12 }, (_, i) => `D${i + 1}`)} axisLabels={["10 Feb", "24 Feb", "11 Mar"]} />
          </div>
        </div>
      </div>
    );
  }

  // ---------- OVERVIEW ----------
  return (
    <div className="flex min-h-screen flex-col bg-bg pb-6">
      <Header title="Professional dashboard" onBack={() => navigate(-1)} right={
        <button onClick={() => toast.show("Dashboard settings")} className="text-primary" aria-label="Settings">
          <SettingsIcon size={22} />
        </button>
      } />

      {/* account card */}
      <div className="mx-4 mt-3 flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
        <img src={user?.profile.avatar} alt="" className="h-11 w-11 rounded-full object-cover" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-primary">
            <Editable k="dash.name" value={user?.profile.displayName ?? ""} label="Name" />
          </p>
          <p className="truncate text-xs text-secondary-ink">
            @<Editable k="dash.username" value={user?.profile.username ?? ""} label="Username" /> · <Editable k="dash.category" value={user?.profile.category ?? "Professional"} label="Category" />
          </p>
        </div>
        <button onClick={() => toast.show("Account switched (demo)")} className="ml-auto text-xs font-semibold text-accent">Switch</button>
      </div>

      {/* insights — matches Instagram Professional dashboard */}
      <div className="mx-4 mt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-primary">Insights</h2>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-ink">
            10 Feb–11 Mar
          </span>
        </div>

        <div className="mt-2 overflow-hidden rounded-2xl border border-border bg-card">
          {INSIGHTS.map((row, i) => (
            <button
              key={row.id}
              onClick={() => setSection(row.id)}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left active:bg-secondary ${
                i > 0 ? "border-t border-border/50" : ""
              }`}
            >
              <span className="flex-1 text-[15px] text-primary">{row.label}</span>
              {row.delta === "up" && (
                <span className="text-[13px] font-semibold text-emerald-500">↑</span>
              )}
              <Editable
                k={row.k}
                value={row.fallback}
                type="number"
                label={row.label}
                format={(v) => formatCount(Number(v))}
                className="text-[15px] font-semibold text-primary"
              />
              <span className="ml-0.5 text-quaternary">›</span>
            </button>
          ))}
        </div>
      </div>

      {/* your tools — Instagram list style with New badges */}
      <div className="mx-4 mt-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-bold text-primary">Your tools</h2>
          <button onClick={() => toast.show("See all tools")} className="text-xs font-semibold text-accent">See all</button>
        </div>

        <div className="mt-2 overflow-hidden rounded-2xl border border-border bg-card">
          {TOOLS.map((t, i) => (
            <button
              key={t.id}
              onClick={() => setSection(t.id)}
              className={`flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-secondary ${
                i > 0 ? "border-t border-border/60" : ""
              }`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <t.icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-[14px] font-semibold text-primary">{t.title}</span>
                  {t.isNew && (
                    <span className="rounded-full bg-[#0095f6] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      New
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[12px] text-secondary-ink">{t.subtitle}</span>
              </span>
              <span className="text-quaternary">›</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 px-4 text-[11px] text-quaternary">
        Professional dashboard · {user?.profile.category || "Business account"} · long-press any number to edit
      </p>
    </div>
  );
}

/* ---------- shared bits ---------- */

function Header({ title, onBack, right }: { title: string; onBack: () => void; right?: React.ReactNode }) {
  return (
    <header className="flex items-center gap-3 border-b border-border px-3 py-2.5">
      <button onClick={onBack} className="text-primary" aria-label="Back"><BackIcon size={24} /></button>
      <h1 className="flex-1 text-base font-bold text-primary">{title}</h1>
      {right}
    </header>
  );
}

/** read an edited numeric value from the edits store (for bars & widths) */
function useEditableNum(k: string, fallback: number): number {
  const { getValue } = useEditsCtx();
  const v = getValue(k, fallback);
  return Number(v) || fallback;
}
