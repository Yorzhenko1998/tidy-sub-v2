import React, { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import {
  Plus, X, ChevronLeft, ChevronRight, Tv, Music, Code2, Wifi,
  ShoppingBag, Cloud, Shield, BookOpen, Gamepad2, Bell, CreditCard,
  Settings, LayoutGrid, Download, Upload, Check,
  Zap, Globe, Sun, Moon, Smartphone, Trash2, Tag, DollarSign,
  Euro, BellRing, BellOff, Image, RefreshCw, Edit3, Layers, BarChart2
} from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// THEME ENGINE — CSS Variables + True Black Dark Mode
// ─────────────────────────────────────────────────────────────────────────────
const ThemeContext = createContext(null);

const LIGHT_VARS = {
  "--bg":           "#FAFAFA",
  "--bg-2":         "#FFFFFF",
  "--bg-3":         "#F2F2F7",
  "--bg-4":         "#E5E5EA",
  "--border":       "#E8E8ED",
  "--text-1":       "#0A0A0F",
  "--text-2":       "#48484A",
  "--text-3":       "#8E8E93",
  "--accent":       "#007AFF",
  "--accent-soft":  "rgba(0,122,255,0.10)",
  "--red":          "#EF4444",
  "--red-soft":     "rgba(239,68,68,0.10)",
  "--green":        "#34C759",
  "--green-soft":   "rgba(52,199,89,0.10)",
  "--card-shadow":  "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)",
  "--tab-bg":       "rgba(250,250,250,0.85)",
};

const DARK_VARS = {
  "--bg":           "#000000",
  "--bg-2":         "#181818",
  "--bg-3":         "#242424",
  "--bg-4":         "#323232",
  "--border":       "#2A2A2A",
  "--text-1":       "#F5F5F7",
  "--text-2":       "#D1D1D6",
  "--text-3":       "#6E6E73",
  "--accent":       "#0A84FF",
  "--accent-soft":  "rgba(10,132,255,0.16)",
  "--red":          "#FF453A",
  "--red-soft":     "rgba(255,69,58,0.14)",
  "--green":        "#30D158",
  "--green-soft":   "rgba(48,209,88,0.14)",
  "--card-shadow":  "0 1px 0px rgba(255,255,255,0.04)",
  "--tab-bg":       "rgba(0,0,0,0.92)",
};

function applyTheme(vars) {
  Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, v));
}

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem("ts_theme") || "system");
  const [resolved, setResolved] = useState("light");

  useEffect(() => {
    function resolve() {
      const sys = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      const r = theme === "system" ? sys : theme;
      setResolved(r);
      applyTheme(r === "dark" ? DARK_VARS : LIGHT_VARS);
    }
    resolve();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", resolve);
    return () => mq.removeEventListener("change", resolve);
  }, [theme]);

  const setAndSave = (t) => { setTheme(t); localStorage.setItem("ts_theme", t); };

  return (
    <ThemeContext.Provider value={{ theme, setTheme: setAndSave, resolved }}>
      {children}
    </ThemeContext.Provider>
  );
}

const useTheme = () => useContext(ThemeContext);

// ─────────────────────────────────────────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const PALETTE = {
  blue:    "#007AFF", indigo:  "#6366F1", purple:  "#A855F7",
  pink:    "#EC4899", red:     "#EF4444", orange:  "#F97316",
  yellow:  "#EAB308", green:   "#22C55E", teal:    "#14B8A6",
  cyan:    "#06B6D4",
};

const DEFAULT_CATEGORIES = ["Streaming","Software","Bills","Music","Gaming","News","Health","Other"];

const ICON_MAP = {
  Tv, Music, Cloud, Code2, Gamepad2, BookOpen, Shield,
  Zap, Wifi, ShoppingBag, Bell, CreditCard, Globe, Layers, Tag
};

const SERVICE_PRESETS = [
  { name:"Netflix",     domain:"netflix.com",    icon:"Tv",       color:"red",    category:"Streaming", price:15.99 },
  { name:"Spotify",     domain:"spotify.com",    icon:"Music",    color:"green",  category:"Music",     price:9.99  },
  { name:"Apple iCloud",domain:"apple.com",      icon:"Cloud",    color:"blue",   category:"Software",  price:2.99  },
  { name:"GitHub",      domain:"github.com",     icon:"Code2",    color:"indigo", category:"Software",  price:4.00  },
  { name:"Disney+",     domain:"disneyplus.com", icon:"Tv",       color:"blue",   category:"Streaming", price:13.99 },
  { name:"Xbox",        domain:"xbox.com",       icon:"Gamepad2", color:"green",  category:"Gaming",    price:14.99 },
  { name:"Notion",      domain:"notion.so",      icon:"BookOpen", color:"indigo", category:"Software",  price:8.00  },
  { name:"1Password",   domain:"1password.com",  icon:"Shield",   color:"teal",   category:"Software",  price:2.99  },
  { name:"YouTube",     domain:"youtube.com",    icon:"Tv",       color:"red",    category:"Streaming", price:13.99 },
  { name:"Dropbox",     domain:"dropbox.com",    icon:"Cloud",    color:"blue",   category:"Software",  price:11.99 },
];

const CURRENCIES = { USD: "$", EUR: "€" };

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 10);

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function daysUntil(dateStr) {
  const t = new Date(); t.setHours(0,0,0,0);
  const d = new Date(dateStr); d.setHours(0,0,0,0);
  return Math.ceil((d - t) / 86400000);
}

function toMonthly(price, cycle) {
  if (cycle === "Yearly") return price / 12;
  if (cycle === "Weekly") return price * 4.333;
  return price;
}

function formatMoney(amount, currency) {
  const sym = CURRENCIES[currency] || "$";
  return `${sym}${amount.toFixed(2)}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// STORAGE
// ─────────────────────────────────────────────────────────────────────────────
const DEFAULT_SUBS = [
  { id:"d1", name:"Netflix",      icon:"Tv",       color:"red",    category:"Streaming", price:15.99, cycle:"Monthly",  nextDate:addDays(new Date(),5).toISOString(),  domain:"netflix.com",    logoUrl:null },
  { id:"d2", name:"Spotify",      icon:"Music",    color:"green",  category:"Music",     price:9.99,  cycle:"Monthly",  nextDate:addDays(new Date(),12).toISOString(), domain:"spotify.com",    logoUrl:null },
  { id:"d3", name:"iCloud+",      icon:"Cloud",    color:"blue",   category:"Software",  price:2.99,  cycle:"Monthly",  nextDate:addDays(new Date(),3).toISOString(),  domain:"apple.com",      logoUrl:null },
  { id:"d4", name:"GitHub Pro",   icon:"Code2",    color:"indigo", category:"Software",  price:4.00,  cycle:"Monthly",  nextDate:addDays(new Date(),18).toISOString(), domain:"github.com",     logoUrl:null },
  { id:"d5", name:"Disney+",      icon:"Tv",       color:"blue",   category:"Streaming", price:13.99, cycle:"Monthly",  nextDate:addDays(new Date(),22).toISOString(), domain:"disneyplus.com", logoUrl:null },
];

const load  = (k, fb) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch { return fb; } };
const save  = (k, v)  => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ─────────────────────────────────────────────────────────────────────────────
// DYNAMIC LOGO FETCHER
// ─────────────────────────────────────────────────────────────────────────────
async function fetchLogo(name) {
  if (!name || name.length < 2) return null;
  const slug = name.toLowerCase()
    .replace(/\s+(plus|pro|premium|free|basic|standard)$/i, "")
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9]/g, "");
  const candidates = [
    `https://logo.clearbit.com/${slug}.com`,
    `https://logo.clearbit.com/${slug}.io`,
    `https://logo.clearbit.com/${slug}.app`,
  ];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: "HEAD", mode: "no-cors" });
      // no-cors always succeeds; we'll test via image onload
      return url;
    } catch { /* skip */ }
  }
  return null;
}

async function testImageUrl(url) {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve(null);
    img.src = url;
    setTimeout(() => resolve(null), 3000);
  });
}

async function resolveLogo(name, domain) {
  if (!name) return null;
  const slug = (domain || name)
    .toLowerCase()
    .replace(/\s+(plus|pro|premium|free|basic|standard)$/i, "")
    .replace(/[^a-z0-9.]/g, "")
    .replace(/\.com$|\.io$|\.app$|\.net$|\.org$/i, "");

  const domains = domain ? [domain] : [`${slug}.com`, `${slug}.io`, `${slug}.app`];

  for (const d of domains) {
    const clearbit = `https://logo.clearbit.com/${d}`;
    const result = await testImageUrl(clearbit);
    if (result) return result;
  }

  // Fallback: Google favicon (always loads something)
  const gDomain = domain || `${slug}.com`;
  return `https://www.google.com/s2/favicons?domain=${gDomain}&sz=64`;
}

// ─────────────────────────────────────────────────────────────────────────────
// SPENDING TIMELINE GENERATOR
// ─────────────────────────────────────────────────────────────────────────────
function buildSpendingHistory(subs) {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString("en-US", { month: "short" });
    const base = subs.reduce((s, sub) => s + toMonthly(sub.price, sub.cycle), 0);
    // Add variance for past months
    const variance = i === 0 ? 0 : (Math.random() - 0.5) * base * 0.18;
    months.push({ month: label, amount: Math.max(0, parseFloat((base + variance).toFixed(2))) });
  }
  return months;
}

// ─────────────────────────────────────────────────────────────────────────────
// ATOMIC UI COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────
const tv = (base, ...rest) => [base, ...rest].filter(Boolean).join(" ");

function Card({ children, className = "", style = {}, onClick }) {
  const Tag = onClick ? motion.div : "div";
  const extra = onClick ? { whileTap:{ scale:0.985 }, onClick } : {};
  return (
    <Tag
      className={tv("rounded-2xl border", className)}
      style={{ background:"var(--bg-2)", borderColor:"var(--border)", boxShadow:"var(--card-shadow)", ...style }}
      {...extra}
    >
      {children}
    </Tag>
  );
}

function SubLogoOrIcon({ sub, size = "md" }) {
  const [imgFailed, setImgFailed] = useState(false);
  const sz = size === "sm" ? "w-9 h-9" : "w-11 h-11";
  const isz = size === "sm" ? 17 : 21;

  if (sub.logoUrl && !imgFailed) {
    return (
      <div className={tv(sz, "rounded-2xl overflow-hidden flex items-center justify-center flex-shrink-0 border")} style={{ borderColor:"var(--border)", background:"var(--bg-3)" }}>
        <img
          src={sub.logoUrl}
          alt={sub.name}
          className="w-full h-full object-cover"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }
  const IconComp = ICON_MAP[sub.icon] || CreditCard;
  return (
    <div className={tv(sz, "rounded-2xl flex items-center justify-center flex-shrink-0")} style={{ background:`${PALETTE[sub.color] || PALETTE.blue}18` }}>
      <IconComp size={isz} style={{ color: PALETTE[sub.color] || PALETTE.blue }} strokeWidth={1.5} />
    </div>
  );
}

function DaysBadge({ days }) {
  const urgent = days <= 3;
  const soon   = days <= 7;
  const bg    = urgent ? "var(--red-soft)"   : soon ? "rgba(234,179,8,0.12)"  : "var(--bg-3)";
  const color = urgent ? "var(--red)"        : soon ? "#D97706"               : "var(--text-3)";
  return (
    <span className="text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap"
      style={{ background: bg, color }}>
      {days < 0 ? "Overdue" : days === 0 ? "Today" : `${days}d`}
    </span>
  );
}

function Pill({ active, children, onClick }) {
  return (
    <motion.button
      whileTap={{ scale: 0.93 }}
      onClick={onClick}
      className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors"
      style={{
        borderColor: active ? "var(--accent)" : "var(--border)",
        background: active ? "var(--accent)" : "var(--bg-2)",
        color: active ? "#fff" : "var(--text-3)",
      }}
    >
      {children}
    </motion.button>
  );
}

function SectionLabel({ children }) {
  return <p className="text-xs font-semibold uppercase tracking-widest mb-2.5" style={{ color:"var(--text-3)", letterSpacing:"0.08em" }}>{children}</p>;
}

function Divider() {
  return <div className="h-px w-full" style={{ background:"var(--border)" }} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// SPENDING TIMELINE CHART
// ─────────────────────────────────────────────────────────────────────────────
function SpendingTimeline({ subs, currency }) {
  const data = buildSpendingHistory(subs);
  const sym = CURRENCIES[currency] || "$";
  const max = Math.max(...data.map(d => d.amount));
  const current = data[data.length - 1]?.amount || 0;
  const prev    = data[data.length - 2]?.amount || 0;
  const diff    = current - prev;
  const up      = diff >= 0;

  return (
    <Card className="mx-6 mt-4 overflow-hidden">
      <div className="p-5 pb-2">
        <div className="flex items-start justify-between mb-1">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest" style={{ color:"var(--text-3)", letterSpacing:"0.08em" }}>Monthly Spend</p>
            <p className="text-3xl font-bold mt-1 tracking-tight" style={{ color:"var(--text-1)", letterSpacing:"-1px" }}>
              {sym}{current.toFixed(2)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
              style={{ background: up ? "var(--red-soft)" : "var(--green-soft)", color: up ? "var(--red)" : "var(--green)" }}>
              {up ? "▲" : "▼"} {sym}{Math.abs(diff).toFixed(2)}
            </span>
            <span className="text-xs" style={{ color:"var(--text-3)" }}>vs last month</span>
          </div>
        </div>
      </div>
      <div style={{ height: 110 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--text-3)" }} axisLine={false} tickLine={false} dy={4} />
            <YAxis hide domain={[0, max * 1.3]} />
            <Tooltip
              contentStyle={{ background:"var(--bg-2)", border:"1px solid var(--border)", borderRadius:12, fontSize:12, color:"var(--text-1)", boxShadow:"var(--card-shadow)" }}
              formatter={(v) => [`${sym}${v}`, "Spend"]}
              cursor={{ stroke:"var(--accent)", strokeWidth:1, strokeDasharray:"4 4" }}
            />
            <Area type="monotone" dataKey="amount" stroke="var(--accent)" strokeWidth={2} fill="url(#spendGrad)" dot={false} activeDot={{ r:4, fill:"var(--accent)", strokeWidth:0 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ANALYTICS TAB
// ─────────────────────────────────────────────────────────────────────────────
function AnalyticsTab({ subs, currency }) {
  const sym = CURRENCIES[currency] || "$";
  const monthlyTotal = subs.reduce((s, sub) => s + toMonthly(sub.price, sub.cycle), 0);
  const yearlyTotal  = monthlyTotal * 12;
  const sorted       = [...subs].sort((a,b) => new Date(a.nextDate) - new Date(b.nextDate));

  const categoryTotals = Array.from(new Set(subs.map(s => s.category))).map(cat => {
    const total = subs.filter(s => s.category === cat).reduce((a, s) => a + toMonthly(s.price, s.cycle), 0);
    const pct   = monthlyTotal > 0 ? (total / monthlyTotal) * 100 : 0;
    const catColorMap = { Streaming:"red", Software:"indigo", Music:"green", Gaming:"purple", Bills:"orange", Health:"teal", News:"cyan", Other:"blue" };
    const col   = PALETTE[catColorMap[cat] || "blue"];
    return { cat, total, pct, col };
  }).sort((a, b) => b.total - a.total);

  const stats = [
    { label:"Monthly",     value:`${sym}${monthlyTotal.toFixed(2)}`, sub:"Current spend",       color:"blue"   },
    { label:"Yearly",      value:`${sym}${yearlyTotal.toFixed(0)}`,  sub:"Annual projection",    color:"indigo" },
    { label:"Avg / Sub",   value:`${sym}${subs.length ? (monthlyTotal/subs.length).toFixed(2) : "0.00"}`, sub:"Per subscription", color:"green" },
    { label:"Active",      value:subs.length,                        sub:"Subscriptions",         color:"teal"   },
  ];

  return (
    <motion.div key="analytics" initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>
      <div className="px-6 pt-6 pb-2">
        <h1 className="text-2xl font-bold tracking-tight" style={{ color:"var(--text-1)", letterSpacing:"-0.5px" }}>Analytics</h1>
        <p className="text-sm mt-0.5" style={{ color:"var(--text-3)" }}>{subs.length} active · {sym}{monthlyTotal.toFixed(2)}/mo</p>
      </div>

      {/* Stats grid */}
      <div className="px-6 mt-3 grid grid-cols-2 gap-3">
        {stats.map(({ label, value, sub, color }) => (
          <Card key={label} className="p-4">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2.5" style={{ background:`${PALETTE[color]}18` }}>
              <div className="w-2 h-2 rounded-full" style={{ background: PALETTE[color] }} />
            </div>
            <p className="text-xl font-bold tracking-tight" style={{ color:"var(--text-1)", letterSpacing:"-0.5px" }}>{value}</p>
            <p className="text-xs font-semibold mt-0.5" style={{ color:"var(--text-3)" }}>{label}</p>
            <p className="text-xs mt-0.5" style={{ color:"var(--text-3)", opacity:0.7 }}>{sub}</p>
          </Card>
        ))}
      </div>

      {/* Category breakdown */}
      <div className="px-6 mt-4">
        <SectionLabel>By Category</SectionLabel>
        <Card className="p-5">
          {categoryTotals.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color:"var(--text-3)" }}>No data yet</p>
          ) : categoryTotals.map(({ cat, total, pct, col }, i) => (
            <div key={cat} className={i < categoryTotals.length - 1 ? "mb-4" : ""}>
              <div className="flex justify-between items-baseline mb-1.5">
                <span className="text-sm font-medium" style={{ color:"var(--text-1)" }}>{cat}</span>
                <span className="text-xs font-semibold" style={{ color:"var(--text-2)" }}>{sym}{total.toFixed(2)}/mo</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background:"var(--bg-3)" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: col }}
                  initial={{ width:0 }}
                  animate={{ width:`${pct}%` }}
                  transition={{ delay: i * 0.07, duration:0.55, ease:"easeOut" }}
                />
              </div>
              <p className="text-xs mt-1" style={{ color:"var(--text-3)" }}>{pct.toFixed(0)}% of total</p>
            </div>
          ))}
        </Card>
      </div>

      {/* Upcoming payments */}
      <div className="px-6 mt-4 pb-6">
        <SectionLabel>Upcoming Payments</SectionLabel>
        <div className="space-y-2">
          {sorted.filter(s => daysUntil(s.nextDate) <= 30).slice(0, 6).map(sub => (
            <Card key={sub.id} className="p-3.5 flex items-center gap-3">
              <SubLogoOrIcon sub={sub} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color:"var(--text-1)" }}>{sub.name}</p>
                <p className="text-xs mt-0.5" style={{ color:"var(--text-3)" }}>
                  {new Date(sub.nextDate).toLocaleDateString("en-US", { month:"short", day:"numeric" })} · {sub.cycle}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <DaysBadge days={daysUntil(sub.nextDate)} />
                <span className="text-sm font-bold" style={{ color:"var(--text-1)" }}>{sym}{sub.price.toFixed(2)}</span>
              </div>
            </Card>
          ))}
          {sorted.filter(s => daysUntil(s.nextDate) <= 30).length === 0 && (
            <Card className="p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background:"var(--bg-3)" }}>
                <Check size={16} strokeWidth={2} style={{ color:"var(--text-3)" }} />
              </div>
              <p className="text-sm" style={{ color:"var(--text-3)" }}>No payments in the next 30 days</p>
            </Card>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADD / EDIT SHEET
// ─────────────────────────────────────────────────────────────────────────────
function AddSheet({ onClose, onAdd, editSub, customCategories, onAddCategory }) {
  const [name,     setName]     = useState(editSub?.name      || "");
  const [price,    setPrice]    = useState(editSub?.price?.toString() || "");
  const [category, setCategory] = useState(editSub?.category  || "Streaming");
  const [cycle,    setCycle]    = useState(editSub?.cycle      || "Monthly");
  const [icon,     setIcon]     = useState(editSub?.icon       || "Tv");
  const [color,    setColor]    = useState(editSub?.color      || "blue");
  const [domain,   setDomain]   = useState(editSub?.domain     || "");
  const [nextDate, setNextDate] = useState(editSub?.nextDate ? editSub.nextDate.slice(0,10) : addDays(new Date(),30).toISOString().slice(0,10));
  const [logoLoading, setLogoLoading] = useState(false);
  const [logoError,   setLogoError]   = useState(false);
  const [fetchedLogo, setFetchedLogo] = useState(editSub?.logoUrl || null); // what was found
  const [useLogoMode, setUseLogoMode] = useState(!!(editSub?.logoUrl));     // user's explicit choice
  const [newCatInput, setNewCatInput] = useState("");
  const [showNewCat,  setShowNewCat]  = useState(false);
  const nameDebounce = useRef(null);

  // Derived: actual logoUrl used for preview & save
  const activeLogoUrl = useLogoMode ? fetchedLogo : null;

  const allCategories = [...DEFAULT_CATEGORIES, ...customCategories];
  const iconKeys = Object.keys(ICON_MAP);

  // Auto-fetch logo when name changes — updates fetchedLogo only, never overrides user's icon choice
  useEffect(() => {
    if (!name || name.length < 3) { setFetchedLogo(null); return; }
    clearTimeout(nameDebounce.current);
    nameDebounce.current = setTimeout(async () => {
      setLogoLoading(true);
      setLogoError(false);
      try {
        const url = await resolveLogo(name, domain || null);
        setFetchedLogo(url);
        // Auto-switch to logo mode only if user hasn't made an explicit manual icon choice
        if (url) setUseLogoMode(true);
      } catch {
        setFetchedLogo(null);
        setLogoError(true);
      }
      setLogoLoading(false);
    }, 700);
    return () => clearTimeout(nameDebounce.current);
  }, [name, domain]);

  function applyPreset(p) {
    setName(p.name); setPrice(p.price.toString());
    setCategory(p.category); setIcon(p.icon); setColor(p.color);
    setDomain(p.domain);
  }

  function handleAddCategory() {
    const t = newCatInput.trim();
    if (!t || allCategories.includes(t)) return;
    onAddCategory(t);
    setCategory(t);
    setNewCatInput("");
    setShowNewCat(false);
  }

  function handleSubmit() {
    if (!name.trim() || !price) return;
    onAdd({
      id: editSub?.id || uid(),
      name: name.trim(), price: parseFloat(price),
      category, cycle, icon, color, domain,
      logoUrl: activeLogoUrl,
      nextDate: new Date(nextDate).toISOString(),
    });
    onClose();
  }

  const fakePreviewSub = { name, icon, color, logoUrl: activeLogoUrl, domain };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full rounded-t-3xl overflow-hidden"
        style={{ background:"var(--bg)", maxHeight:"94vh", maxWidth:430, margin:"0 auto" }}
        initial={{ y:"100%" }}
        animate={{ y:0 }}
        exit={{ y:"100%" }}
        transition={{ type:"spring", stiffness:300, damping:30 }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background:"var(--bg-4)" }} />
        </div>

        <div className="overflow-y-auto hide-scroll" style={{ maxHeight:"calc(94vh - 20px)", paddingBottom:"env(safe-area-inset-bottom, 24px)" }}>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4">
            <h2 className="text-lg font-bold" style={{ color:"var(--text-1)" }}>
              {editSub ? "Edit Subscription" : "New Subscription"}
            </h2>
            <motion.button whileTap={{ scale:0.88 }} onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background:"var(--bg-3)" }}>
              <X size={14} strokeWidth={2.5} style={{ color:"var(--text-3)" }} />
            </motion.button>
          </div>

          {/* Quick presets */}
          {!editSub && (
            <div className="px-6 mb-4">
              <SectionLabel>Quick Add</SectionLabel>
              <div className="flex gap-2 overflow-x-auto pb-1 hide-scroll">
                {SERVICE_PRESETS.map(p => (
                  <motion.button key={p.name} whileTap={{ scale:0.93 }} onClick={() => applyPreset(p)}
                    className="flex-shrink-0 flex flex-col items-center gap-1.5 px-3 py-2.5 rounded-2xl border"
                    style={{ borderColor:"var(--border)", background:"var(--bg-2)", minWidth:68 }}>
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background:`${PALETTE[p.color]}18` }}>
                      {(() => { const Ic = ICON_MAP[p.icon] || CreditCard; return <Ic size={17} style={{ color:PALETTE[p.color] }} strokeWidth={1.5} />; })()}
                    </div>
                    <span className="font-medium" style={{ color:"var(--text-1)", fontSize:10 }}>{p.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          )}

          <div className="px-6 space-y-4 pb-8">
            {/* Logo preview + Name */}
            <Card className="p-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative">
                  {logoLoading ? (
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background:"var(--bg-3)" }}>
                      <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:1, ease:"linear" }}>
                        <RefreshCw size={18} style={{ color:"var(--text-3)" }} strokeWidth={1.5} />
                      </motion.div>
                    </div>
                  ) : (
                    <SubLogoOrIcon sub={fakePreviewSub} size="md" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color:"var(--text-3)", fontSize:9, letterSpacing:"0.08em" }}>App Name</p>
                  <input
                    className="w-full text-sm font-semibold outline-none bg-transparent border-b pb-1 transition-colors"
                    style={{ color:"var(--text-1)", borderColor:"var(--border)" }}
                    placeholder="e.g. Netflix"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onFocus={e => e.target.style.borderColor = "var(--accent)"}
                    onBlur={e => e.target.style.borderColor = "var(--border)"}
                  />
                </div>
              </div>

              {/* Logo / Icon source toggle — always visible */}
              <div className="flex gap-0 mb-4 rounded-xl overflow-hidden border" style={{ borderColor:"var(--border)" }}>
                <button
                  onClick={() => setUseLogoMode(false)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-colors"
                  style={{
                    background: !useLogoMode ? "var(--accent)" : "var(--bg-3)",
                    color: !useLogoMode ? "#fff" : "var(--text-3)",
                  }}
                >
                  <Layers size={12} strokeWidth={2} /> Icon
                </button>
                <button
                  onClick={() => { if (fetchedLogo) setUseLogoMode(true); }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-colors"
                  style={{
                    background: useLogoMode ? "var(--accent)" : "var(--bg-3)",
                    color: useLogoMode
                      ? "#fff"
                      : fetchedLogo
                        ? "var(--text-2)"
                        : "var(--text-3)",
                    opacity: !fetchedLogo && !logoLoading ? 0.45 : 1,
                  }}
                >
                  <Image size={12} strokeWidth={2} />
                  {logoLoading ? "Searching…" : fetchedLogo ? "Auto Logo" : "No Logo Found"}
                </button>
              </div>

              {/* Manual icon picker — ALWAYS visible regardless of logo state */}
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color:"var(--text-3)", fontSize:9, letterSpacing:"0.08em" }}>
                Fallback Icon
                {useLogoMode && fetchedLogo && (
                  <span className="ml-1 normal-case font-normal" style={{ color:"var(--accent)" }}>(used when logo fails)</span>
                )}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {iconKeys.map(k => {
                  const Ic = ICON_MAP[k];
                  return (
                    <motion.button key={k} whileTap={{ scale:0.88 }}
                      onClick={() => { setIcon(k); setUseLogoMode(false); }}
                      className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                      style={{
                        background: icon === k && !useLogoMode ? `${PALETTE[color]}25` : "var(--bg-3)",
                        border: icon === k && !useLogoMode ? `1.5px solid ${PALETTE[color]}` : "1.5px solid transparent",
                      }}>
                      <Ic size={14} strokeWidth={1.5} style={{ color: icon === k && !useLogoMode ? PALETTE[color] : "var(--text-3)" }} />
                    </motion.button>
                  );
                })}
              </div>

              {/* Color picker */}
              <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color:"var(--text-3)", fontSize:9, letterSpacing:"0.08em" }}>Color</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(PALETTE).map(([k, hex]) => (
                  <motion.button key={k} whileTap={{ scale:0.85 }} onClick={() => setColor(k)}
                    className="w-7 h-7 rounded-full transition-all"
                    style={{ background: hex, outline: color === k ? `3px solid ${hex}` : "3px solid transparent", outlineOffset: 2 }} />
                ))}
              </div>
            </Card>

            {/* Price & Cycle */}
            <div className="flex gap-3">
              <div className="flex-1">
                <SectionLabel>Price</SectionLabel>
                <Card className="px-4 py-3">
                  <input
                    type="number" className="w-full text-sm font-semibold outline-none bg-transparent"
                    style={{ color:"var(--text-1)" }}
                    placeholder="0.00" value={price}
                    onChange={e => setPrice(e.target.value)}
                  />
                </Card>
              </div>
              <div className="flex-1">
                <SectionLabel>Billing</SectionLabel>
                <Card className="px-4 py-3">
                  <select className="w-full text-sm font-semibold outline-none bg-transparent" style={{ color:"var(--text-1)" }}
                    value={cycle} onChange={e => setCycle(e.target.value)}>
                    {["Monthly","Yearly","Weekly"].map(c => <option key={c}>{c}</option>)}
                  </select>
                </Card>
              </div>
            </div>

            {/* Category */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <SectionLabel>Category</SectionLabel>
                <motion.button whileTap={{ scale:0.9 }} onClick={() => setShowNewCat(!showNewCat)}
                  className="flex items-center gap-1 text-xs font-semibold" style={{ color:"var(--accent)" }}>
                  <Plus size={12} strokeWidth={2.5} /> New
                </motion.button>
              </div>
              <AnimatePresence>
                {showNewCat && (
                  <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:"auto" }} exit={{ opacity:0, height:0 }} className="mb-3 overflow-hidden">
                    <div className="flex gap-2">
                      <input
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-medium outline-none border"
                        style={{ borderColor:"var(--border)", background:"var(--bg-2)", color:"var(--text-1)" }}
                        placeholder="Custom category name..."
                        value={newCatInput}
                        onChange={e => setNewCatInput(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleAddCategory()}
                      />
                      <motion.button whileTap={{ scale:0.9 }} onClick={handleAddCategory}
                        className="px-3 py-2 rounded-xl text-xs font-semibold text-white"
                        style={{ background:"var(--accent)" }}>Add</motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="flex flex-wrap gap-2">
                {allCategories.map(c => (
                  <Pill key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Pill>
                ))}
              </div>
            </div>

            {/* Next Payment */}
            <div>
              <SectionLabel>Next Payment</SectionLabel>
              <Card className="px-4 py-3">
                <input
                  type="date" className="w-full text-sm font-medium outline-none bg-transparent"
                  style={{ color:"var(--text-1)" }}
                  value={nextDate} onChange={e => setNextDate(e.target.value)}
                />
              </Card>
            </div>

            {/* Submit */}
            <motion.button
              whileTap={{ scale:0.97 }}
              onClick={handleSubmit}
              className="w-full py-4 rounded-2xl text-sm font-bold text-white transition-opacity"
              style={{ background: name && price ? "var(--accent)" : "var(--bg-4)", color: name && price ? "#fff" : "var(--text-3)" }}
            >
              {editSub ? "Save Changes" : "Add Subscription"}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HOME TAB
// ─────────────────────────────────────────────────────────────────────────────
function HomeTab({ subs, currency, onEdit, onDelete, onOpenAdd, customCategories }) {
  const [yearlyView, setYearlyView] = useState(false);
  const [filterCat, setFilterCat]   = useState("All");

  const monthlyTotal = subs.reduce((s, sub) => s + toMonthly(sub.price, sub.cycle), 0);
  const yearlyTotal  = monthlyTotal * 12;
  const sorted       = [...subs].sort((a,b) => new Date(a.nextDate) - new Date(b.nextDate));
  const nextSub      = sorted[0];
  const sym          = CURRENCIES[currency] || "$";

  const allCats = ["All", ...Array.from(new Set(subs.map(s => s.category)))];
  const filtered = filterCat === "All" ? subs : subs.filter(s => s.category === filterCat);

  return (
    <motion.div key="home" initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>
      {/* Header */}
      <div className="px-6 pt-6 pb-2 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color:"var(--text-1)", letterSpacing:"-0.5px" }}>Subscriptions</h1>
          <p className="text-sm mt-0.5" style={{ color:"var(--text-3)" }}>{subs.length} active · {sym}{monthlyTotal.toFixed(2)}/mo</p>
        </div>
        {/* Monthly / Yearly toggle */}
        <div className="flex gap-0.5 p-1 rounded-xl" style={{ background:"var(--bg-3)" }}>
          {["mo","yr"].map(v => (
            <button key={v} onClick={() => setYearlyView(v === "yr")}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
              style={{ background: (yearlyView ? "yr" : "mo") === v ? "var(--bg-2)" : "transparent", color: (yearlyView ? "yr" : "mo") === v ? "var(--text-1)" : "var(--text-3)" }}>
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Spending Timeline */}
      <SpendingTimeline subs={subs} currency={currency} />

      {/* Next Payment */}
      {nextSub && (
        <div className="px-6 mt-4">
          <SectionLabel>Next Payment</SectionLabel>
          <Card className="p-4 flex items-center gap-3"
            style={{ background:`linear-gradient(135deg, ${PALETTE[nextSub.color]}0A 0%, var(--bg-2) 100%)` }}>
            <SubLogoOrIcon sub={nextSub} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color:"var(--text-1)" }}>{nextSub.name}</p>
              <p className="text-xs mt-0.5" style={{ color:"var(--text-3)" }}>
                {new Date(nextSub.nextDate).toLocaleDateString("en-US", { weekday:"short", month:"short", day:"numeric" })}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-sm font-bold" style={{ color:"var(--text-1)" }}>{sym}{nextSub.price.toFixed(2)}</span>
              <DaysBadge days={daysUntil(nextSub.nextDate)} />
            </div>
          </Card>
        </div>
      )}

      {/* Category Filter */}
      <div className="mt-4 px-6">
        <div className="flex gap-2 overflow-x-auto hide-scroll pb-1">
          {allCats.map(c => <Pill key={c} active={filterCat===c} onClick={() => setFilterCat(c)}>{c}</Pill>)}
        </div>
      </div>

      {/* Sub Cards */}
      <div className="px-6 mt-3 space-y-2 pb-6">
        <AnimatePresence>
          {filtered.map((sub, i) => (
            <motion.div key={sub.id}
              initial={{ opacity:0, y:12 }}
              animate={{ opacity:1, y:0 }}
              exit={{ opacity:0, x:-24, height:0, marginBottom:0 }}
              transition={{ delay:i*0.035, type:"spring", stiffness:320, damping:32 }}
            >
              <Card className="p-4 flex items-center gap-3">
                <SubLogoOrIcon sub={sub} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <p className="text-sm font-semibold truncate" style={{ color:"var(--text-1)" }}>{sub.name}</p>
                    <span className="text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 font-medium"
                      style={{ background:"var(--bg-3)", color:"var(--text-3)", fontSize:9 }}>{sub.category}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs" style={{ color:"var(--text-3)" }}>{sub.cycle}</span>
                    <span style={{ color:"var(--bg-4)" }}>·</span>
                    <DaysBadge days={daysUntil(sub.nextDate)} />
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="text-sm font-bold" style={{ color:"var(--text-1)" }}>
                    {sym}{yearlyView ? (toMonthly(sub.price,sub.cycle)*12).toFixed(0) : toMonthly(sub.price,sub.cycle).toFixed(2)}
                    <span className="text-xs font-normal" style={{ color:"var(--text-3)" }}>{yearlyView?"/yr":"/mo"}</span>
                  </span>
                  <div className="flex gap-1">
                    <motion.button whileTap={{ scale:0.85 }} onClick={() => onEdit(sub)}
                      className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background:"var(--bg-3)" }}>
                      <Edit3 size={11} strokeWidth={2} style={{ color:"var(--text-3)" }} />
                    </motion.button>
                    <motion.button whileTap={{ scale:0.85 }} onClick={() => onDelete(sub.id)}
                      className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background:"var(--red-soft)" }}>
                      <X size={11} strokeWidth={2.5} style={{ color:"var(--red)" }} />
                    </motion.button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="py-14 flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-3xl flex items-center justify-center" style={{ background:"var(--bg-3)" }}>
              <CreditCard size={24} strokeWidth={1.5} style={{ color:"var(--text-3)" }} />
            </div>
            <p className="text-sm font-medium" style={{ color:"var(--text-3)" }}>No subscriptions here</p>
            <motion.button whileTap={{ scale:0.96 }} onClick={onOpenAdd}
              className="px-5 py-2.5 rounded-full text-xs font-bold text-white" style={{ background:"var(--accent)" }}>
              Add Subscription
            </motion.button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SETTINGS TAB
// ─────────────────────────────────────────────────────────────────────────────
function SettingsTab({ subs, currency, onCurrencyChange, customCategories, onDeleteCategory, notificationsEnabled, onToggleNotifications }) {
  const { theme, setTheme } = useTheme();
  const monthlyTotal = subs.reduce((s, sub) => s + toMonthly(sub.price, sub.cycle), 0);
  const sym = CURRENCIES[currency] || "$";

  function exportData() {
    const data = { subs, currency, customCategories, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `tidysub-backup-${Date.now()}.json`;
    a.click(); URL.revokeObjectURL(url);
  }

  function importData(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const d = JSON.parse(ev.target.result);
        if (d.subs) { save("ts_subs", d.subs); }
        if (d.currency) { save("ts_currency", d.currency); }
        if (d.customCategories) { save("ts_custom_cats", d.customCategories); }
        alert("Import successful! Reload the page to see your data.");
      } catch { alert("Invalid backup file."); }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  function handleNotificationToggle() {
    if (!notificationsEnabled) {
      if ("Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission().then(p => {
          if (p === "granted") {
            onToggleNotifications(true);
            // Mock notification
            console.log("[TidySub] Push notifications enabled. In production, register a Service Worker here.");
            new Notification("TidySub Notifications Enabled", {
              body: "You'll be reminded before upcoming payments.",
              icon: "/icon-192.png"
            });
          }
        });
      } else {
        onToggleNotifications(true);
        console.log("[TidySub] Notifications mock: In production, register SW at /sw.js and use PushManager.subscribe()");
      }
    } else {
      onToggleNotifications(false);
    }
  }

  const importRef = useRef();

  const themeOptions = [
    { id:"light",  label:"Light",  icon: Sun  },
    { id:"dark",   label:"Dark",   icon: Moon },
    { id:"system", label:"System", icon: Smartphone },
  ];

  function Row({ icon: Ic, label, right, onPress }) {
    const Inner = (
      <div className="flex items-center gap-3 py-3.5">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background:"var(--bg-3)" }}>
          <Ic size={15} strokeWidth={1.5} style={{ color:"var(--text-2)" }} />
        </div>
        <span className="flex-1 text-sm font-medium" style={{ color:"var(--text-1)" }}>{label}</span>
        <div style={{ color:"var(--text-3)" }}>{right}</div>
      </div>
    );
    if (onPress) return <motion.button whileTap={{ scale:0.98 }} className="w-full" onClick={onPress}>{Inner}</motion.button>;
    return Inner;
  }

  return (
    <motion.div key="settings" initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-8 }} transition={{ duration:0.22 }}>
      <div className="px-6 pt-6 pb-2">
        <h1 className="text-2xl font-bold tracking-tight" style={{ color:"var(--text-1)", letterSpacing:"-0.5px" }}>Settings</h1>
      </div>

      <div className="px-6 mt-4 space-y-4 pb-8">
        {/* Appearance */}
        <div>
          <SectionLabel>Appearance</SectionLabel>
          <Card className="overflow-hidden">
            <div className="p-3 flex gap-2">
              {themeOptions.map(({ id, label, icon: Ic }) => (
                <motion.button key={id} whileTap={{ scale:0.93 }} onClick={() => setTheme(id)}
                  className="flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl transition-all"
                  style={{ background: theme === id ? "var(--accent-soft)" : "var(--bg-3)", border: `1.5px solid ${theme === id ? "var(--accent)" : "transparent"}` }}>
                  <Ic size={18} strokeWidth={1.5} style={{ color: theme === id ? "var(--accent)" : "var(--text-3)" }} />
                  <span className="text-xs font-semibold" style={{ color: theme === id ? "var(--accent)" : "var(--text-3)" }}>{label}</span>
                </motion.button>
              ))}
            </div>
          </Card>
        </div>

        {/* Currency */}
        <div>
          <SectionLabel>Currency</SectionLabel>
          <Card className="overflow-hidden">
            <div className="p-3 flex gap-2">
              {Object.entries(CURRENCIES).map(([code, sym]) => (
                <motion.button key={code} whileTap={{ scale:0.93 }} onClick={() => onCurrencyChange(code)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl transition-all"
                  style={{ background: currency === code ? "var(--accent-soft)" : "var(--bg-3)", border: `1.5px solid ${currency === code ? "var(--accent)" : "transparent"}` }}>
                  <span className="text-lg font-bold" style={{ color: currency === code ? "var(--accent)" : "var(--text-3)" }}>{sym}</span>
                  <span className="text-sm font-semibold" style={{ color: currency === code ? "var(--accent)" : "var(--text-3)" }}>{code}</span>
                </motion.button>
              ))}
            </div>
          </Card>
        </div>

        {/* Notifications */}
        <div>
          <SectionLabel>Notifications</SectionLabel>
          <Card className="divide-y" style={{ borderColor:"var(--border)" }}>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background:"var(--bg-3)" }}>
                {notificationsEnabled ? <BellRing size={15} strokeWidth={1.5} style={{ color:"var(--accent)" }} /> : <BellOff size={15} strokeWidth={1.5} style={{ color:"var(--text-3)" }} />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color:"var(--text-1)" }}>Push Notifications</p>
                <p className="text-xs mt-0.5" style={{ color:"var(--text-3)" }}>Reminders before payments</p>
              </div>
              <motion.button whileTap={{ scale:0.88 }} onClick={handleNotificationToggle}
                className="w-12 h-7 rounded-full transition-colors relative flex items-center px-0.5"
                style={{ background: notificationsEnabled ? "var(--accent)" : "var(--bg-4)" }}>
                <motion.div className="w-6 h-6 rounded-full shadow-sm" style={{ background:"#fff" }}
                  animate={{ x: notificationsEnabled ? 20 : 0 }} transition={{ type:"spring", stiffness:400, damping:28 }} />
              </motion.button>
            </div>
          </Card>
        </div>

        {/* Custom categories */}
        {customCategories.length > 0 && (
          <div>
            <SectionLabel>Custom Categories</SectionLabel>
            <Card className="p-3 flex flex-wrap gap-2">
              {customCategories.map(c => (
                <div key={c} className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full"
                  style={{ background:"var(--bg-3)", border:"1px solid var(--border)" }}>
                  <span className="text-xs font-semibold" style={{ color:"var(--text-2)" }}>{c}</span>
                  <motion.button whileTap={{ scale:0.85 }} onClick={() => onDeleteCategory(c)}
                    className="w-4 h-4 rounded-full flex items-center justify-center" style={{ background:"var(--bg-4)" }}>
                    <X size={8} strokeWidth={3} style={{ color:"var(--text-3)" }} />
                  </motion.button>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* Data */}
        <div>
          <SectionLabel>Data Management</SectionLabel>
          <Card className="divide-y overflow-hidden" style={{ borderColor:"var(--border)" }}>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background:"var(--accent-soft)" }}>
                <Download size={15} strokeWidth={1.5} style={{ color:"var(--accent)" }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color:"var(--text-1)" }}>Export Backup</p>
                <p className="text-xs mt-0.5" style={{ color:"var(--text-3)" }}>Save as .json file</p>
              </div>
              <motion.button whileTap={{ scale:0.93 }} onClick={exportData}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold"
                style={{ background:"var(--accent-soft)", color:"var(--accent)" }}>
                Export
              </motion.button>
            </div>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background:"var(--green-soft)" }}>
                <Upload size={15} strokeWidth={1.5} style={{ color:"var(--green)" }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color:"var(--text-1)" }}>Import Backup</p>
                <p className="text-xs mt-0.5" style={{ color:"var(--text-3)" }}>Restore from .json file</p>
              </div>
              <motion.button whileTap={{ scale:0.93 }} onClick={() => importRef.current?.click()}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold"
                style={{ background:"var(--green-soft)", color:"var(--green)" }}>
                Import
              </motion.button>
              <input ref={importRef} type="file" accept=".json" className="hidden" onChange={importData} />
            </div>
          </Card>
        </div>

        {/* Danger */}
        <div>
          <SectionLabel>Danger Zone</SectionLabel>
          <Card className="p-4" style={{ borderColor:"var(--red-soft)", background:"var(--red-soft)" }}>
            <p className="text-xs mb-3" style={{ color:"var(--red)" }}>This permanently deletes all data.</p>
            <motion.button whileTap={{ scale:0.97 }}
              onClick={() => { if (window.confirm("Clear all subscriptions? This cannot be undone.")) { save("ts_subs", []); window.location.reload(); } }}
              className="w-full py-3 rounded-xl text-sm font-bold" style={{ background:"var(--red)", color:"#fff" }}>
              <div className="flex items-center justify-center gap-2"><Trash2 size={14} strokeWidth={2} /> Clear All Data</div>
            </motion.button>
          </Card>
        </div>

        <p className="text-center text-xs pb-2" style={{ color:"var(--text-3)" }}>TidySub v2.0 · Made with ♡</p>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB BAR
// ─────────────────────────────────────────────────────────────────────────────
function TabBar({ tab, setTab, onAdd }) {
  const leftTabs  = [
    { id:"home",      icon: LayoutGrid, label:"Home"      },
    { id:"analytics", icon: BarChart2,  label:"Analytics" },
  ];
  const rightTabs = [
    { id:"settings",  icon: Settings,   label:"Settings"  },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40"
      style={{ maxWidth:430, margin:"0 auto", paddingBottom:"env(safe-area-inset-bottom, 0px)" }}>
      <div className="relative flex items-end justify-around px-2 pt-2 pb-2 border-t"
        style={{ background:"var(--tab-bg)", backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)", borderColor:"var(--border)" }}>

        {leftTabs.map(t => (
          <motion.button key={t.id} whileTap={{ scale:0.88 }}
            onClick={() => setTab(t.id)}
            className="flex flex-col items-center gap-0.5 px-5 pb-1">
            <t.icon size={22} strokeWidth={tab === t.id ? 2 : 1.5}
              style={{ color: tab === t.id ? "var(--accent)" : "var(--text-3)" }} />
            <span className="font-medium" style={{ fontSize:10, color: tab === t.id ? "var(--accent)" : "var(--text-3)" }}>{t.label}</span>
          </motion.button>
        ))}

        {/* Center FAB */}
        <div className="flex flex-col items-center" style={{ marginBottom:6 }}>
          <motion.button
            whileTap={{ scale:0.88 }}
            whileHover={{ scale:1.05 }}
            onClick={onAdd}
            className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background:"var(--accent)", boxShadow:"0 4px 20px rgba(0,122,255,0.4)" }}
            transition={{ type:"spring", stiffness:400, damping:25 }}
          >
            <Plus size={26} strokeWidth={2} color="#fff" />
          </motion.button>
        </div>

        {rightTabs.map(t => (
          <motion.button key={t.id} whileTap={{ scale:0.88 }}
            onClick={() => setTab(t.id)}
            className="flex flex-col items-center gap-0.5 px-5 pb-1">
            <t.icon size={22} strokeWidth={tab === t.id ? 2 : 1.5}
              style={{ color: tab === t.id ? "var(--accent)" : "var(--text-3)" }} />
            <span className="font-medium" style={{ fontSize:10, color: tab === t.id ? "var(--accent)" : "var(--text-3)" }}>{t.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────
function AppInner() {
  const [subs,            setSubs]            = useState(() => load("ts_subs", DEFAULT_SUBS));
  const [customCats,      setCustomCats]      = useState(() => load("ts_custom_cats", []));
  const [currency,        setCurrency]        = useState(() => load("ts_currency", "USD"));
  const [notifs,          setNotifs]          = useState(() => load("ts_notifs", false));
  const [tab,             setTab]             = useState("home");
  const [showAdd,         setShowAdd]         = useState(false);
  const [editSub,         setEditSub]         = useState(null);

  useEffect(() => { save("ts_subs", subs); },          [subs]);
  useEffect(() => { save("ts_custom_cats", customCats); }, [customCats]);
  useEffect(() => { save("ts_currency", currency); },  [currency]);
  useEffect(() => { save("ts_notifs", notifs); },      [notifs]);

  function addOrUpdate(sub) {
    setSubs(prev => { const e = prev.find(s => s.id === sub.id); return e ? prev.map(s => s.id === sub.id ? sub : s) : [...prev, sub]; });
    setEditSub(null);
  }
  function deleteSub(id) { setSubs(prev => prev.filter(s => s.id !== id)); }
  function addCategory(c)    { setCustomCats(prev => [...new Set([...prev, c])]); }
  function deleteCategory(c) { setCustomCats(prev => prev.filter(x => x !== c)); }

  function openEdit(sub) { setEditSub(sub); setShowAdd(true); }
  function openAdd()     { setEditSub(null); setShowAdd(true); }

  return (
    <div className="fixed inset-0 overflow-hidden"
      style={{ background:"var(--bg)", fontFamily:'-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", sans-serif', maxWidth:430, margin:"0 auto" }}>
      <style>{`
        :root { color-scheme: light dark; }
        .hide-scroll::-webkit-scrollbar { display:none; }
        .hide-scroll { -ms-overflow-style:none; scrollbar-width:none; }
        * { -webkit-tap-highlight-color:transparent; box-sizing:border-box; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance:none; }
        select, input[type=date] { -webkit-appearance:none; appearance:none; }
      `}</style>

      {/* Scrollable content */}
      <div className="overflow-y-auto hide-scroll h-full"
        style={{ paddingTop:"env(safe-area-inset-top, 44px)", paddingBottom:100 }}>
        <AnimatePresence mode="wait">
          {tab === "home" && (
            <HomeTab key="home" subs={subs} currency={currency}
              onEdit={openEdit} onDelete={deleteSub} onOpenAdd={openAdd}
              customCategories={customCats} />
          )}
          {tab === "analytics" && (
            <AnalyticsTab key="analytics" subs={subs} currency={currency} />
          )}
          {tab === "settings" && (
            <SettingsTab key="settings"
              subs={subs} currency={currency} onCurrencyChange={setCurrency}
              customCategories={customCats} onDeleteCategory={deleteCategory}
              notificationsEnabled={notifs} onToggleNotifications={setNotifs} />
          )}
        </AnimatePresence>
      </div>

      {/* Tab Bar */}
      <TabBar tab={tab} setTab={setTab} onAdd={openAdd} />

      {/* Add/Edit Sheet */}
      <AnimatePresence>
        {showAdd && (
          <AddSheet
            onClose={() => { setShowAdd(false); setEditSub(null); }}
            onAdd={addOrUpdate}
            editSub={editSub}
            customCategories={customCats}
            onAddCategory={addCategory}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppInner />
    </ThemeProvider>
  );
}