import { useCallback, useEffect, useState } from "react";
import type { ReactNode, CSSProperties } from "react";
import { api, ApiError } from "../lib/api";
import type {
  NewsCategory,
  NewsItem,
  NewsStatus,
  ScheduleSlot,
  Settings,
  Show,
  ShowCategory,
  Station,
} from "../types";

// ─── TYPES LOCAUX ─────────────────────────────────────────────────────────────
type PageId = "dashboard" | "emissions" | "actualites" | "schedule" | "listeners" | "settings";
type BtnVariant = "primary" | "danger" | "ghost" | "success";
type ToastKind = "success" | "error";

interface NavItem { id: PageId; icon: string; label: string; }
interface ToastMsg { text: string; kind: ToastKind; }

const NAV: NavItem[] = [
  { id: "dashboard", icon: "▦", label: "Dashboard" },
  { id: "emissions", icon: "🎙️", label: "Émissions" },
  { id: "actualites", icon: "📰", label: "Actualités" },
  { id: "schedule", icon: "📅", label: "Grille horaire" },
  { id: "listeners", icon: "👥", label: "Auditeurs" },
  { id: "settings", icon: "⚙️", label: "Paramètres" },
];

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const HOURS = Array.from({ length: 18 }, (_, i) => i + 6);

const CAT_COLORS: Record<ShowCategory, string> = {
  emission: "#FF4D8D",
  musique: "#6C63FF",
  actualite: "#45B7D1",
};

const CAT_LABELS: Record<ShowCategory, string> = {
  emission: "Émission",
  musique: "Musique",
  actualite: "Actualité",
};

const NEWS_CATEGORIES: NewsCategory[] = ["Monde", "Économie", "Culture", "Tech", "Sport", "Santé"];

const SLOT_COLORS = ["#6C63FF", "#FF4D8D", "#45B7D1", "#00B894", "#F7B731", "#A29BFE"];

// ─── CSS GLOBAL ───────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #07070D; --bg2: #0F0F18; --bg3: #14141F;
    --card: #18182A; --card2: #1E1E30;
    --border: rgba(255,255,255,0.06); --border2: rgba(255,255,255,0.12);
    --accent: #6C63FF; --accent2: #FF4D8D;
    --green: #00D68F; --amber: #FFB800; --red: #FF4D6D;
    --text: #E8E8F4; --muted: #7070A0;
    --sidebar-w: 240px;
    --font-d: 'Syne', sans-serif; --font-b: 'DM Sans', sans-serif;
  }
  html, body, #root { height: 100%; background: var(--bg); color: var(--text); font-family: var(--font-b); }
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }
  button { font-family: var(--font-b); cursor: pointer; border: none; background: none; }
  input, select, textarea { font-family: var(--font-b); }
  @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.5;transform:scale(.85)} }
  @keyframes spin { to { transform: rotate(360deg); } }
  .fade-in { animation: fadeUp .35s ease both; }
  .live-dot { width:7px; height:7px; border-radius:50%; background:var(--green); display:inline-block; animation: pulse 1.4s infinite; flex-shrink:0; }
`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function fmt(n: number): string {
  return n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n);
}

function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** ISO complet → `YYYY-MM-DD` pour les <input type="date">. */
function toDateInput(iso: string): string {
  return new Date(iso).toISOString().slice(0, 10);
}

function useLocalTime(): Date {
  const [t, setT] = useState<Date>(new Date());
  useEffect(() => {
    const id = setInterval(() => setT(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

const inputSx: CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  background: "var(--bg2)",
  border: "1px solid var(--border2)",
  borderRadius: 8,
  color: "var(--text)",
  fontSize: 13,
  outline: "none",
};

// ─── COMPOSANTS UI ────────────────────────────────────────────────────────────
function Badge({ color, children }: { color?: string; children: ReactNode }) {
  const map: Record<string, string> = {
    active: "#6C63FF", inactive: "#7070A0",
    published: "#00D68F", draft: "#FFB800",
    emission: "#FF4D8D", musique: "#6C63FF", actualite: "#45B7D1",
  };
  const key = color ?? String(children ?? "").toLowerCase();
  const c = map[key] ?? map[String(children ?? "").toLowerCase()] ?? "#7070A0";
  return (
    <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: ".07em", color: c, background: c + "22", padding: "3px 8px", borderRadius: 5, textTransform: "uppercase", whiteSpace: "nowrap" }}>
      {children}
    </span>
  );
}

function Btn({ variant = "ghost", onClick, children, style = {}, disabled = false }: {
  variant?: BtnVariant;
  onClick?: () => void;
  children: ReactNode;
  style?: CSSProperties;
  disabled?: boolean;
}) {
  const variants: Record<BtnVariant, CSSProperties> = {
    primary: { background: "var(--accent)", color: "#fff", border: "none" },
    danger:  { background: "var(--red)", color: "#fff", border: "none" },
    ghost:   { background: "transparent", color: "var(--muted)", border: "1px solid var(--border2)" },
    success: { background: "var(--green)", color: "#000", border: "none" },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600, transition: "opacity .15s", display: "inline-flex", alignItems: "center", gap: 6, opacity: disabled ? 0.5 : 1, cursor: disabled ? "not-allowed" : "pointer", ...variants[variant], ...style }}
    >
      {children}
    </button>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)", padding: 16 }}>
      <div className="fade-in" onClick={e => e.stopPropagation()} style={{ background: "var(--card)", border: "1px solid var(--border2)", borderRadius: 16, width: "100%", maxWidth: 560, maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid var(--border)" }}>
          <span style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 16 }}>{title}</span>
          <button onClick={onClose} style={{ color: "var(--muted)", fontSize: 22, lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".06em" }}>{label}</label>
      {children}
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <div onClick={onChange} style={{ width: 44, height: 24, borderRadius: 12, background: on ? "var(--accent)" : "var(--bg3)", position: "relative", cursor: "pointer", transition: "background .2s", border: "1px solid var(--border2)", flexShrink: 0 }}>
      <div style={{ position: "absolute", top: 2, left: on ? 20 : 2, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: "0 1px 4px rgba(0,0,0,.3)" }} />
    </div>
  );
}

function Toast({ msg, onDone }: { msg: ToastMsg; onDone: () => void }) {
  useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t); }, [onDone]);
  const ok = msg.kind === "success";
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, background: ok ? "var(--green)" : "var(--red)", color: ok ? "#000" : "#fff", borderRadius: 10, padding: "12px 20px", fontWeight: 700, fontSize: 13, zIndex: 9999, animation: "fadeUp .3s ease", maxWidth: 380 }}>
      {ok ? "✓ " : "⚠ "}{msg.text}
    </div>
  );
}

function Spinner({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: 14, color: "var(--muted)" }}>
      <div style={{ width: 26, height: 26, border: "2px solid var(--border2)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin .7s linear infinite" }} />
      <span style={{ fontSize: 13 }}>{label}</span>
    </div>
  );
}

function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 0", color: "var(--muted)" }}>
      <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.5 }}>{icon}</div>
      <p style={{ fontSize: 13 }}>{text}</p>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ page, setPage, station, radioName }: {
  page: PageId;
  setPage: (p: PageId) => void;
  station: Station | null;
  radioName: string;
}) {
  const time = useLocalTime();
  const live = station?.isLive ?? false;

  return (
    <aside style={{ width: "var(--sidebar-w)", background: "var(--bg2)", borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column", height: "100vh", position: "sticky", top: 0, flexShrink: 0 }}>
      <div style={{ padding: "22px 20px 18px", borderBottom: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>📻</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-d)", fontWeight: 800, fontSize: 15, letterSpacing: "-.02em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{radioName}</div>
            <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 1 }}>Administration</div>
          </div>
        </div>
      </div>

      <div style={{ margin: "14px 14px 8px", background: live ? "rgba(0,214,143,.07)" : "rgba(112,112,160,.08)", border: `1px solid ${live ? "rgba(0,214,143,.2)" : "var(--border2)"}`, borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          {live
            ? <span className="live-dot" />
            : <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--muted)", display: "inline-block" }} />}
          <span style={{ fontSize: 11, fontWeight: 700, color: live ? "var(--green)" : "var(--muted)" }}>
            {live ? "EN DIRECT" : "HORS ANTENNE"}
          </span>
        </div>
        <span style={{ fontSize: 11, color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>
          {time.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </span>
      </div>

      <nav style={{ flex: 1, padding: "8px 12px", display: "flex", flexDirection: "column", gap: 2, overflowY: "auto" }}>
        {NAV.map(item => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 12px", borderRadius: 9, fontSize: 13, fontWeight: page === item.id ? 600 : 400, color: page === item.id ? "#fff" : "var(--muted)", background: page === item.id ? "rgba(108,99,255,.18)" : "transparent", border: page === item.id ? "1px solid rgba(108,99,255,.25)" : "1px solid transparent", transition: "all .15s", textAlign: "left" }}
          >
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: "14px 16px", borderTop: "1px solid var(--border)", fontSize: 11, color: "var(--muted)", display: "flex", justifyContent: "space-between" }}>
        <span>Uptime</span>
        <span style={{ color: "var(--green)", fontWeight: 700 }}>{station?.uptime ?? "—"}</span>
      </div>
    </aside>
  );
}

// ─── BLOCS PARTAGÉS ───────────────────────────────────────────────────────────
function StatCard({ label, value, sub, color, icon }: {
  label: string; value: string | number; sub: string; color?: string; icon: string;
}) {
  return (
    <div className="fade-in" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 22px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -20, right: -20, fontSize: 72, opacity: .06, pointerEvents: "none" }}>{icon}</div>
      <div style={{ fontSize: 11, fontWeight: 700, color: "var(--muted)", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 10 }}>{label}</div>
      <div style={{ fontFamily: "var(--font-d)", fontSize: 34, fontWeight: 800, color: color ?? "var(--text)", letterSpacing: "-.03em", marginBottom: 4 }}>{value}</div>
      <div style={{ fontSize: 12, color: "var(--muted)" }}>{sub}</div>
    </div>
  );
}

function MiniChart({ data, color }: { data: number[]; color: string }) {
  if (data.length === 0) {
    return <div style={{ height: 40, display: "flex", alignItems: "center", fontSize: 12, color: "var(--muted)" }}>Aucune mesure enregistrée</div>;
  }
  const max = Math.max(...data, 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 40 }}>
      {data.map((v, i) => (
        <div key={i} style={{ flex: 1, background: color + (i === data.length - 1 ? "ff" : "55"), borderRadius: "2px 2px 0 0", height: `${(v / max) * 100}%`, minHeight: 3, transition: "height .3s" }} />
      ))}
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ station, shows, news, radioName, history }: {
  station: Station | null;
  shows: Show[];
  news: NewsItem[];
  radioName: string;
  history: number[];
}) {
  const listeners = station?.listeners ?? 0;
  const activeShows = shows.filter(s => s.isActive).length;
  const publishedNews = news.filter(n => n.status === "published").length;
  const topShows = [...shows].sort((a, b) => b.avgListeners - a.avgListeners).slice(0, 5);
  const recentNews = news.slice(0, 5);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "var(--font-d)", fontSize: 26, fontWeight: 800, letterSpacing: "-.03em" }}>Dashboard</h1>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
          {radioName}{station?.frequency ? ` · ${station.frequency}` : ""}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 28 }}>
        <StatCard label="Auditeurs" value={fmt(listeners)} sub="dernière valeur enregistrée" color="var(--accent)" icon="👥" />
        <StatCard
          label="Antenne"
          value={station?.isLive ? "En direct" : "Hors antenne"}
          sub={station?.currentShow ?? "aucune émission renseignée"}
          color={station?.isLive ? "var(--green)" : "var(--muted)"}
          icon="📡"
        />
        <StatCard label="Émissions actives" value={activeShows} sub={`${shows.length} au total`} color="var(--accent2)" icon="🎙️" />
        <StatCard label="Articles publiés" value={publishedNews} sub={`${news.length - publishedNews} en brouillon`} color="var(--amber)" icon="📰" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16 }}>
        <div style={{ background: "var(--card)", borderRadius: 14, border: "1px solid var(--border)", padding: 22 }}>
          <div style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 15, marginBottom: 3 }}>Audience — 12 dernières heures</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 20 }}>
            Alimentée par la table listener_stats
          </div>
          <MiniChart data={history} color="var(--accent)" />
        </div>

        <div style={{ background: "var(--card)", borderRadius: 14, border: "1px solid var(--border)", padding: 22 }}>
          <div style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Émissions les plus écoutées</div>
          {topShows.length === 0 ? (
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Aucune émission enregistrée.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {topShows.map((s, i) => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "var(--muted)", width: 16, flexShrink: 0 }}>#{i + 1}</span>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: CAT_COLORS[s.category], flexShrink: 0 }} />
                  <span style={{ fontSize: 13, flex: 1, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.title}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: CAT_COLORS[s.category], flexShrink: 0 }}>{fmt(s.avgListeners)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ background: "var(--card)", borderRadius: 14, border: "1px solid var(--border)", padding: 22, marginTop: 16 }}>
        <div style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Derniers articles</div>
        {recentNews.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--muted)" }}>Aucun article pour l'instant.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {recentNews.map((n, i) => (
              <div key={n.id} style={{ display: "flex", gap: 14, padding: "12px 0", borderBottom: i < recentNews.length - 1 ? "1px solid var(--border)" : "none", alignItems: "center" }}>
                <Badge color={n.status}>{n.status === "published" ? "Publié" : "Brouillon"}</Badge>
                <span style={{ flex: 1, fontSize: 13, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.title}</span>
                <span style={{ fontSize: 11, color: "var(--muted)", flexShrink: 0 }}>{shortDate(n.publishedAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ÉMISSIONS ────────────────────────────────────────────────────────────────
const EMPTY_SHOW: Partial<Show> = {
  title: "", host: "", description: "", schedule: "", imageUrl: "",
  category: "emission", duration: "", isActive: true, avgListeners: 0,
};

function ShowsPage({ shows, setShows, toast }: {
  shows: Show[];
  setShows: React.Dispatch<React.SetStateAction<Show[]>>;
  toast: (text: string, kind?: ToastKind) => void;
}) {
  const [modal, setModal] = useState<"add" | Show | null>(null);
  const [form, setForm] = useState<Partial<Show>>({});
  const [filter, setFilter] = useState<ShowCategory | "all">("all");
  const [busy, setBusy] = useState(false);

  const filtered = filter === "all" ? shows : shows.filter(s => s.category === filter);

  const save = async () => {
    if (!form.title?.trim()) { toast("Le titre est obligatoire.", "error"); return; }
    setBusy(true);
    try {
      if (modal === "add") {
        const created = await api.shows.create(form);
        setShows(p => [...p, created]);
        toast("Émission ajoutée.");
      } else if (modal) {
        const updated = await api.shows.update(modal.id, form);
        setShows(p => p.map(s => (s.id === updated.id ? updated : s)));
        toast("Émission mise à jour.");
      }
      setModal(null);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Enregistrement impossible", "error");
    } finally {
      setBusy(false);
    }
  };

  const del = async (s: Show) => {
    if (!window.confirm(`Supprimer définitivement « ${s.title} » ?`)) return;
    try {
      await api.shows.remove(s.id);
      setShows(p => p.filter(x => x.id !== s.id));
      toast("Émission supprimée.");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Suppression impossible", "error");
    }
  };

  const toggle = async (s: Show) => {
    try {
      const updated = await api.shows.update(s.id, { isActive: !s.isActive });
      setShows(p => p.map(x => (x.id === updated.id ? updated : x)));
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Modification impossible", "error");
    }
  };

  const filterBtns: [ShowCategory | "all", string][] = [
    ["all", "Toutes"], ["emission", "Émissions"], ["musique", "Musique"], ["actualite", "Actualités"],
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-d)", fontSize: 24, fontWeight: 800, letterSpacing: "-.03em" }}>Émissions</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
            {shows.filter(s => s.isActive).length} actives sur {shows.length}
          </p>
        </div>
        <Btn variant="primary" onClick={() => { setForm({ ...EMPTY_SHOW }); setModal("add"); }}>+ Nouvelle émission</Btn>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {filterBtns.map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} style={{ padding: "7px 16px", borderRadius: 20, fontSize: 12, fontWeight: filter === k ? 700 : 400, color: filter === k ? "#fff" : "var(--muted)", background: filter === k ? "var(--accent)" : "transparent", border: `1px solid ${filter === k ? "var(--accent)" : "var(--border2)"}`, transition: "all .15s" }}>{l}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="🎙️" text="Aucune émission. Créez-en une avec le bouton ci-dessus." />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((s, i) => (
            <div key={s.id} className="fade-in" style={{ animationDelay: `${i * 0.04}s`, background: "var(--card)", border: "1px solid var(--border)", borderLeft: `3px solid ${CAT_COLORS[s.category]}`, borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, opacity: s.isActive ? 1 : 0.6 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                  <span style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 14 }}>{s.title}</span>
                  <Badge color={s.category}>{CAT_LABELS[s.category]}</Badge>
                  <Badge color={s.isActive ? "active" : "inactive"}>{s.isActive ? "Actif" : "Inactif"}</Badge>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 14, flexWrap: "wrap" }}>
                  {s.host && <span>🎙️ {s.host}</span>}
                  {s.schedule && <span>🕐 {s.schedule}</span>}
                  {s.duration && <span>⏱ {s.duration}</span>}
                  <span>👥 {fmt(s.avgListeners)} auditeurs moy.</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <Btn onClick={() => toggle(s)} style={{ fontSize: 11 }}>{s.isActive ? "⏸ Désactiver" : "▶ Activer"}</Btn>
                <Btn onClick={() => { setForm({ ...s }); setModal(s); }} style={{ fontSize: 11 }}>✏️</Btn>
                <Btn variant="danger" onClick={() => del(s)} style={{ fontSize: 11, padding: "7px 10px" }}>✕</Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal !== null && (
        <Modal title={modal === "add" ? "Nouvelle émission" : `Modifier — ${modal.title}`} onClose={() => setModal(null)}>
          <Field label="Titre"><input style={inputSx} value={form.title ?? ""} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Le Grand Matin" /></Field>
          <Field label="Animateur/trice"><input style={inputSx} value={form.host ?? ""} onChange={e => setForm(p => ({ ...p, host: e.target.value }))} placeholder="Aminata Diallo" /></Field>
          <Field label="Description"><textarea style={{ ...inputSx, minHeight: 80, resize: "vertical" }} value={form.description ?? ""} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Présentation de l'émission…" /></Field>
          <Field label="Image (URL)"><input style={inputSx} value={form.imageUrl ?? ""} onChange={e => setForm(p => ({ ...p, imageUrl: e.target.value }))} placeholder="https://…" /></Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Horaire (affiché)"><input style={inputSx} value={form.schedule ?? ""} onChange={e => setForm(p => ({ ...p, schedule: e.target.value }))} placeholder="Lun–Ven · 6h–9h" /></Field>
            <Field label="Durée"><input style={inputSx} value={form.duration ?? ""} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))} placeholder="3h" /></Field>
            <Field label="Catégorie">
              <select style={inputSx} value={form.category ?? "emission"} onChange={e => setForm(p => ({ ...p, category: e.target.value as ShowCategory }))}>
                <option value="emission">Émission</option>
                <option value="musique">Musique</option>
                <option value="actualite">Actualité</option>
              </select>
            </Field>
            <Field label="Auditeurs moyens"><input style={inputSx} type="number" value={form.avgListeners ?? 0} onChange={e => setForm(p => ({ ...p, avgListeners: +e.target.value }))} /></Field>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0 16px" }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Émission active</span>
            <Toggle on={form.isActive ?? true} onChange={() => setForm(p => ({ ...p, isActive: !(p.isActive ?? true) }))} />
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn onClick={() => setModal(null)}>Annuler</Btn>
            <Btn variant="primary" onClick={save} disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ACTUALITÉS ───────────────────────────────────────────────────────────────
function NewsPage({ news, setNews, toast }: {
  news: NewsItem[];
  setNews: React.Dispatch<React.SetStateAction<NewsItem[]>>;
  toast: (text: string, kind?: ToastKind) => void;
}) {
  const [modal, setModal] = useState<"add" | NewsItem | null>(null);
  const [form, setForm] = useState<Partial<NewsItem>>({});
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = news.filter(n => !search || n.title.toLowerCase().includes(search.toLowerCase()));

  const save = async () => {
    if (!form.title?.trim()) { toast("Le titre est obligatoire.", "error"); return; }
    setBusy(true);
    try {
      const payload = { ...form, publishedAt: form.publishedAt ?? new Date().toISOString() };
      if (modal === "add") {
        const created = await api.news.create(payload);
        setNews(p => [created, ...p]);
        toast("Article créé.");
      } else if (modal) {
        const updated = await api.news.update(modal.id, payload);
        setNews(p => p.map(n => (n.id === updated.id ? updated : n)));
        toast("Article mis à jour.");
      }
      setModal(null);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Enregistrement impossible", "error");
    } finally {
      setBusy(false);
    }
  };

  const del = async (n: NewsItem) => {
    if (!window.confirm(`Supprimer définitivement « ${n.title} » ?`)) return;
    try {
      await api.news.remove(n.id);
      setNews(p => p.filter(x => x.id !== n.id));
      toast("Article supprimé.");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Suppression impossible", "error");
    }
  };

  const publish = async (n: NewsItem) => {
    const status: NewsStatus = n.status === "published" ? "draft" : "published";
    try {
      const updated = await api.news.update(n.id, { status });
      setNews(p => p.map(x => (x.id === updated.id ? updated : x)));
      toast(status === "published" ? "Article publié." : "Article dépublié.");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Modification impossible", "error");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-d)", fontSize: 24, fontWeight: 800, letterSpacing: "-.03em" }}>Actualités</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
            {news.filter(n => n.status === "published").length} publiés · {news.filter(n => n.status === "draft").length} brouillons
          </p>
        </div>
        <Btn variant="primary" onClick={() => {
          setForm({ title: "", excerpt: "", content: "", category: "Monde", imageUrl: "", readTime: 3, status: "draft", publishedAt: new Date().toISOString() });
          setModal("add");
        }}>+ Nouvel article</Btn>
      </div>

      <div style={{ position: "relative", marginBottom: 20 }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--muted)", fontSize: 14 }}>🔍</span>
        <input style={{ ...inputSx, paddingLeft: 36 }} placeholder="Rechercher un article…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="📰" text={search ? `Aucun résultat pour « ${search} ».` : "Aucun article pour l'instant."} />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((n, i) => (
            <div key={n.id} className="fade-in" style={{ animationDelay: `${i * 0.04}s`, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 14, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 5 }}>{n.title}</span>
                <div style={{ fontSize: 12, color: "var(--muted)", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                  <Badge color={n.category}>{n.category}</Badge>
                  <Badge color={n.status}>{n.status === "published" ? "Publié" : "Brouillon"}</Badge>
                  <span>👁 {fmt(n.views)} vues</span>
                  <span>📅 {shortDate(n.publishedAt)}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <Btn variant={n.status === "published" ? "ghost" : "success"} onClick={() => publish(n)} style={{ fontSize: 11 }}>
                  {n.status === "published" ? "↩ Dépublier" : "▶ Publier"}
                </Btn>
                <Btn onClick={() => { setForm({ ...n }); setModal(n); }} style={{ fontSize: 11 }}>✏️</Btn>
                <Btn variant="danger" onClick={() => del(n)} style={{ fontSize: 11, padding: "7px 10px" }}>✕</Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal !== null && (
        <Modal title={modal === "add" ? "Nouvel article" : `Modifier — ${modal.title}`} onClose={() => setModal(null)}>
          <Field label="Titre de l'article"><input style={inputSx} value={form.title ?? ""} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Titre accrocheur…" /></Field>
          <Field label="Résumé"><textarea style={{ ...inputSx, minHeight: 80, resize: "vertical" }} value={form.excerpt ?? ""} onChange={e => setForm(p => ({ ...p, excerpt: e.target.value }))} placeholder="Résumé affiché sur les cartes…" /></Field>
          <Field label="Contenu"><textarea style={{ ...inputSx, minHeight: 140, resize: "vertical" }} value={form.content ?? ""} onChange={e => setForm(p => ({ ...p, content: e.target.value }))} placeholder="Corps de l'article…" /></Field>
          <Field label="Image (URL)"><input style={inputSx} value={form.imageUrl ?? ""} onChange={e => setForm(p => ({ ...p, imageUrl: e.target.value }))} placeholder="https://…" /></Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Catégorie">
              <select style={inputSx} value={form.category ?? "Monde"} onChange={e => setForm(p => ({ ...p, category: e.target.value as NewsCategory }))}>
                {NEWS_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Statut">
              <select style={inputSx} value={form.status ?? "draft"} onChange={e => setForm(p => ({ ...p, status: e.target.value as NewsStatus }))}>
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </Field>
            <Field label="Temps de lecture (min)">
              <input style={inputSx} type="number" min={1} value={form.readTime ?? 3} onChange={e => setForm(p => ({ ...p, readTime: +e.target.value }))} />
            </Field>
            <Field label="Date de publication">
              <input
                style={inputSx}
                type="date"
                value={form.publishedAt ? toDateInput(form.publishedAt) : ""}
                onChange={e => setForm(p => ({ ...p, publishedAt: new Date(e.target.value).toISOString() }))}
              />
            </Field>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn onClick={() => setModal(null)}>Annuler</Btn>
            <Btn variant="primary" onClick={save} disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── GRILLE HORAIRE ───────────────────────────────────────────────────────────
function SchedulePage({ slots, setSlots, shows, toast }: {
  slots: ScheduleSlot[];
  setSlots: React.Dispatch<React.SetStateAction<ScheduleSlot[]>>;
  shows: Show[];
  toast: (text: string, kind?: ToastKind) => void;
}) {
  const [modal, setModal] = useState<"add" | ScheduleSlot | null>(null);
  const [form, setForm] = useState<Partial<ScheduleSlot>>({});
  const [busy, setBusy] = useState(false);

  const now = new Date();
  const curDay = (now.getDay() + 6) % 7;
  const curHour = now.getHours();

  const openAdd = (day: number, hour: number) => {
    setForm({
      title: "", host: "", day, startHour: hour,
      endHour: Math.min(hour + 1, 24),
      color: SLOT_COLORS[slots.length % SLOT_COLORS.length],
      showId: null,
    });
    setModal("add");
  };

  const save = async () => {
    if (!form.title?.trim()) { toast("Le titre est obligatoire.", "error"); return; }
    if ((form.endHour ?? 0) <= (form.startHour ?? 0)) { toast("L'heure de fin doit suivre l'heure de début.", "error"); return; }
    setBusy(true);
    try {
      if (modal === "add") {
        const created = await api.schedule.create(form);
        setSlots(p => [...p, created]);
        toast("Créneau ajouté.");
      } else if (modal) {
        const updated = await api.schedule.update(modal.id, form);
        setSlots(p => p.map(s => (s.id === updated.id ? updated : s)));
        toast("Créneau mis à jour.");
      }
      setModal(null);
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Enregistrement impossible", "error");
    } finally {
      setBusy(false);
    }
  };

  const del = async (slot: ScheduleSlot) => {
    if (!window.confirm(`Supprimer le créneau « ${slot.title} » ?`)) return;
    try {
      await api.schedule.remove(slot.id);
      setSlots(p => p.filter(s => s.id !== slot.id));
      setModal(null);
      toast("Créneau supprimé.");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Suppression impossible", "error");
    }
  };

  /** Choisir une émission pré-remplit le titre, l'animateur et la couleur. */
  const pickShow = (showId: string) => {
    const show = shows.find(s => s.id === showId);
    setForm(p => ({
      ...p,
      showId: showId || null,
      title: show ? show.title : p.title,
      host: show ? show.host : p.host,
      color: show ? CAT_COLORS[show.category] : p.color,
    }));
  };

  const legend = [...new Map(slots.map(s => [s.title, s])).values()];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "var(--font-d)", fontSize: 24, fontWeight: 800, letterSpacing: "-.03em" }}>Grille horaire</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
            {slots.length} créneaux · cliquez une case vide pour en ajouter un
          </p>
        </div>
        <Btn variant="primary" onClick={() => openAdd(curDay, Math.max(6, curHour))}>+ Nouveau créneau</Btn>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 900 }}>
          <div style={{ display: "grid", gridTemplateColumns: "60px repeat(7,1fr)" }}>
            <div />
            {DAYS.map((d, i) => (
              <div key={d} style={{ textAlign: "center", padding: "10px 4px", fontSize: 12, fontWeight: 700, color: i === curDay ? "var(--accent)" : "var(--muted)", background: i === curDay ? "rgba(108,99,255,.08)" : "transparent", borderRadius: "8px 8px 0 0" }}>{d}</div>
            ))}
          </div>

          {HOURS.map(h => (
            <div key={h} style={{ display: "grid", gridTemplateColumns: "60px repeat(7,1fr)", borderTop: "1px solid var(--border)" }}>
              <div style={{ padding: "4px 8px 4px 0", fontSize: 10, color: h === curHour ? "var(--accent)" : "var(--muted)", fontWeight: h === curHour ? 700 : 400, textAlign: "right", lineHeight: "36px" }}>{h}h</div>
              {DAYS.map((_, dayIdx) => {
                const slot = slots.find(s => s.day === dayIdx && s.startHour === h);
                const covered = slots.some(s => s.day === dayIdx && h > s.startHour && h < s.endHour);
                const isNow = dayIdx === curDay && h === curHour;
                return (
                  <div
                    key={dayIdx}
                    onClick={() => { if (!slot && !covered) openAdd(dayIdx, h); }}
                    style={{ height: 36, position: "relative", borderLeft: "1px solid var(--border)", background: isNow ? "rgba(108,99,255,.04)" : "transparent", cursor: slot || covered ? "default" : "pointer" }}
                  >
                    {slot && (
                      <div
                        onClick={e => { e.stopPropagation(); setForm({ ...slot }); setModal(slot); }}
                        style={{ position: "absolute", top: 2, left: 2, right: 2, height: (slot.endHour - slot.startHour) * 36 - 4, background: slot.color + "22", border: `1px solid ${slot.color}44`, borderRadius: 6, padding: "3px 6px", overflow: "hidden", zIndex: 1, cursor: "pointer" }}
                      >
                        <div style={{ fontSize: 10, fontWeight: 700, color: slot.color, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{slot.title}</div>
                        <div style={{ fontSize: 9, color: slot.color + "aa" }}>{slot.host}</div>
                      </div>
                    )}
                    {isNow && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: "var(--accent)", zIndex: 2 }} />}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {legend.length > 0 && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 20 }}>
          {legend.map(s => (
            <div key={s.title} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--muted)" }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color }} />
              {s.title}
            </div>
          ))}
        </div>
      )}

      {modal !== null && (
        <Modal title={modal === "add" ? "Nouveau créneau" : `Modifier — ${modal.title}`} onClose={() => setModal(null)}>
          <Field label="Émission liée (optionnel)">
            <select style={inputSx} value={form.showId ?? ""} onChange={e => pickShow(e.target.value)}>
              <option value="">— Saisie libre —</option>
              {shows.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </Field>
          <Field label="Titre affiché"><input style={inputSx} value={form.title ?? ""} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} /></Field>
          <Field label="Animateur/trice"><input style={inputSx} value={form.host ?? ""} onChange={e => setForm(p => ({ ...p, host: e.target.value }))} /></Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <Field label="Jour">
              <select style={inputSx} value={form.day ?? 0} onChange={e => setForm(p => ({ ...p, day: +e.target.value }))}>
                {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
              </select>
            </Field>
            <Field label="Début">
              <select style={inputSx} value={form.startHour ?? 6} onChange={e => setForm(p => ({ ...p, startHour: +e.target.value }))}>
                {Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{i}h</option>)}
              </select>
            </Field>
            <Field label="Fin">
              <select style={inputSx} value={form.endHour ?? 7} onChange={e => setForm(p => ({ ...p, endHour: +e.target.value }))}>
                {Array.from({ length: 24 }, (_, i) => i + 1).map(i => <option key={i} value={i}>{i}h</option>)}
              </select>
            </Field>
          </div>
          <Field label="Couleur">
            <div style={{ display: "flex", gap: 8 }}>
              {SLOT_COLORS.map(c => (
                <div
                  key={c}
                  onClick={() => setForm(p => ({ ...p, color: c }))}
                  style={{ width: 32, height: 32, borderRadius: 8, background: c, cursor: "pointer", border: form.color === c ? "2px solid #fff" : "2px solid transparent" }}
                />
              ))}
            </div>
          </Field>
          <div style={{ display: "flex", gap: 10, justifyContent: "space-between", marginTop: 8 }}>
            {modal !== "add" ? <Btn variant="danger" onClick={() => del(modal)}>Supprimer</Btn> : <span />}
            <div style={{ display: "flex", gap: 10 }}>
              <Btn onClick={() => setModal(null)}>Annuler</Btn>
              <Btn variant="primary" onClick={save} disabled={busy}>{busy ? "Enregistrement…" : "Enregistrer"}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── AUDITEURS ────────────────────────────────────────────────────────────────
function ListenersPage({ station, shows, history }: {
  station: Station | null;
  shows: Show[];
  history: number[];
}) {
  const total = station?.listeners ?? 0;
  const peak = history.length ? Math.max(...history) : 0;
  const avg = history.length ? Math.round(history.reduce((a, b) => a + b, 0) / history.length) : 0;
  const maxShow = Math.max(...shows.map(s => s.avgListeners), 1);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-d)", fontSize: 24, fontWeight: 800, letterSpacing: "-.03em" }}>Auditeurs</h1>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>Statistiques d'audience</p>
      </div>

      <div style={{ background: "var(--card)", borderRadius: 16, border: "1px solid var(--border)", padding: "32px 28px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 8 }}>Auditeurs simultanés</div>
          <div style={{ fontFamily: "var(--font-d)", fontSize: 56, fontWeight: 800, letterSpacing: "-.04em", color: "var(--accent)", lineHeight: 1 }}>{total.toLocaleString()}</div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 8 }}>
            {station?.isLive ? "Antenne en direct" : "Antenne hors ligne"}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { l: "Pic sur la période", v: peak ? peak.toLocaleString() : "—" },
            { l: "Moyenne sur la période", v: avg ? avg.toLocaleString() : "—" },
            { l: "Mesures enregistrées", v: String(history.length) },
          ].map(({ l, v }) => (
            <div key={l} style={{ background: "var(--bg2)", borderRadius: 10, padding: "12px 18px", minWidth: 200 }}>
              <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>{l}</div>
              <div style={{ fontFamily: "var(--font-d)", fontSize: 22, fontWeight: 800 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "var(--card)", borderRadius: 14, border: "1px solid var(--border)", padding: 22, marginBottom: 20 }}>
        <div style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Courbe d'audience — 12h</div>
        <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>
          Les points apparaîtront dès que des mesures seront insérées dans listener_stats.
        </div>
        <MiniChart data={history} color="var(--accent)" />
      </div>

      <div style={{ background: "var(--card)", borderRadius: 14, border: "1px solid var(--border)", padding: 22 }}>
        <div style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Audience moyenne par émission</div>
        {shows.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--muted)" }}>Aucune émission enregistrée.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[...shows].sort((a, b) => b.avgListeners - a.avgListeners).map(s => (
              <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 10, height: 10, borderRadius: "50%", background: CAT_COLORS[s.category], flexShrink: 0 }} />
                <span style={{ fontSize: 13, fontWeight: 500, width: 160, flexShrink: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.title}</span>
                <div style={{ flex: 1, height: 6, background: "var(--bg2)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: 3, background: CAT_COLORS[s.category], width: `${(s.avgListeners / maxShow) * 100}%`, transition: "width .5s" }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: CAT_COLORS[s.category], width: 60, textAlign: "right", flexShrink: 0 }}>{fmt(s.avgListeners)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── PARAMÈTRES ───────────────────────────────────────────────────────────────
function Section({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <div style={{ background: "var(--card)", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden" }}>
      <div style={{ padding: "16px 22px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        <span style={{ fontFamily: "var(--font-d)", fontWeight: 700, fontSize: 15 }}>{title}</span>
      </div>
      <div style={{ padding: 22 }}>{children}</div>
    </div>
  );
}

function SettingsPage({ settings, setSettings, station, setStation, toast }: {
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  station: Station | null;
  setStation: React.Dispatch<React.SetStateAction<Station | null>>;
  toast: (text: string, kind?: ToastKind) => void;
}) {
  const [form, setForm] = useState<Settings>(settings);
  const [stationForm, setStationForm] = useState<Partial<Station>>(station ?? {});
  const [busy, setBusy] = useState(false);

  useEffect(() => { setForm(settings); }, [settings]);
  useEffect(() => { if (station) setStationForm(station); }, [station]);

  const s = <K extends keyof Settings>(k: K, v: Settings[K]) => setForm(p => ({ ...p, [k]: v }));

  const saveAll = async () => {
    setBusy(true);
    try {
      const saved = await api.settings.update(form);
      setSettings(p => ({ ...p, ...saved }));
      if (station) {
        const updated = await api.stations.update(station.id, stationForm);
        setStation(updated);
      }
      toast("Paramètres sauvegardés.");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Sauvegarde impossible", "error");
    } finally {
      setBusy(false);
    }
  };

  const toggleLive = async () => {
    if (!station) return;
    try {
      const updated = await api.stations.update(station.id, { isLive: !station.isLive });
      setStation(updated);
      setStationForm(updated);
      toast(updated.isLive ? "Antenne passée en direct." : "Antenne coupée.");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Modification impossible", "error");
    }
  };

  const features: { k: keyof Settings; l: string; d: string }[] = [
    { k: "enableLive", l: "Émissions en direct", d: "Permet aux animateurs de se connecter en direct" },
    { k: "enableAutoDJ", l: "AutoDJ", d: "Musique automatique quand aucun animateur n'est en direct" },
    { k: "enableStats", l: "Statistiques d'audience", d: "Collecte et affichage des données d'écoute" },
    { k: "enableNewsletter", l: "Newsletter", d: "Système d'abonnement par email" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: "var(--font-d)", fontSize: 24, fontWeight: 800, letterSpacing: "-.03em" }}>Paramètres</h1>
        <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>Configuration générale de la radio</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Section title="Identité de la radio" icon="📻">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Nom de la radio"><input style={inputSx} value={form.radioName} onChange={e => s("radioName", e.target.value)} /></Field>
            <Field label="Slogan"><input style={inputSx} value={form.tagline} onChange={e => s("tagline", e.target.value)} /></Field>
            <Field label="Email"><input style={inputSx} value={form.email} onChange={e => s("email", e.target.value)} /></Field>
            <Field label="Téléphone"><input style={inputSx} value={form.phone} onChange={e => s("phone", e.target.value)} /></Field>
            <Field label="Adresse"><input style={inputSx} value={form.address} onChange={e => s("address", e.target.value)} /></Field>
            <Field label="Année de création"><input style={inputSx} value={form.foundedYear} onChange={e => s("foundedYear", e.target.value)} /></Field>
          </div>
        </Section>

        <Section title="Antenne & diffusion" icon="📡">
          {station ? (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: station.isLive ? "rgba(0,214,143,.06)" : "rgba(112,112,160,.06)", border: `1px solid ${station.isLive ? "rgba(0,214,143,.2)" : "var(--border2)"}`, borderRadius: 10, padding: "14px 16px", marginBottom: 18 }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2, color: station.isLive ? "var(--green)" : "var(--muted)" }}>
                    {station.isLive ? "Antenne en direct" : "Antenne coupée"}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>Applique le changement immédiatement</div>
                </div>
                <Toggle on={station.isLive} onChange={toggleLive} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Fréquence">
                  <input style={inputSx} value={stationForm.frequency ?? ""} onChange={e => setStationForm(p => ({ ...p, frequency: e.target.value }))} placeholder="96.6 FM" />
                </Field>
                <Field label="Genre">
                  <input style={inputSx} value={stationForm.genre ?? ""} onChange={e => setStationForm(p => ({ ...p, genre: e.target.value }))} placeholder="Pop & R&B" />
                </Field>
              </div>
              <Field label="URL du flux stream">
                <input style={inputSx} value={stationForm.streamUrl ?? ""} onChange={e => setStationForm(p => ({ ...p, streamUrl: e.target.value }))} placeholder="https://stream.monserveur.com/radio.mp3" />
              </Field>
              <Field label="Image de couverture (URL)">
                <input style={inputSx} value={stationForm.coverImage ?? ""} onChange={e => setStationForm(p => ({ ...p, coverImage: e.target.value }))} placeholder="https://…" />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Émission en cours">
                  <input style={inputSx} value={stationForm.currentShow ?? ""} onChange={e => setStationForm(p => ({ ...p, currentShow: e.target.value }))} placeholder="Morning Vibes" />
                </Field>
                <Field label="Auditeurs (valeur affichée)">
                  <input style={inputSx} type="number" value={stationForm.listeners ?? 0} onChange={e => setStationForm(p => ({ ...p, listeners: +e.target.value }))} />
                </Field>
              </div>
            </>
          ) : (
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Aucune station en base.</div>
          )}
        </Section>

        <Section title="Qualité du streaming" icon="🎚️">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <Field label="Bitrate MP3 (kbps)">
              <select style={inputSx} value={form.bitrateMP3} onChange={e => s("bitrateMP3", +e.target.value)}>
                {[64, 96, 128, 192, 320].map(b => <option key={b} value={b}>{b} kbps</option>)}
              </select>
            </Field>
            <Field label="Bitrate AAC (kbps)">
              <select style={inputSx} value={form.bitrateAAC} onChange={e => s("bitrateAAC", +e.target.value)}>
                {[48, 64, 96, 128].map(b => <option key={b} value={b}>{b} kbps</option>)}
              </select>
            </Field>
            <Field label="Auditeurs max.">
              <input style={inputSx} type="number" value={form.maxListeners} onChange={e => s("maxListeners", +e.target.value)} />
            </Field>
          </div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
            💡 Bande passante estimée : {Math.round(form.maxListeners * form.bitrateMP3 / 8 / 1024)} Mo/s pour {form.maxListeners.toLocaleString()} auditeurs
          </div>
        </Section>

        <Section title="Fonctionnalités" icon="🛠️">
          {features.map(({ k, l, d }, i) => (
            <div key={k} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: i < features.length - 1 ? "1px solid var(--border)" : "none" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>{l}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{d}</div>
              </div>
              <Toggle on={form[k] as boolean} onChange={() => s(k, !form[k] as Settings[typeof k])} />
            </div>
          ))}
        </Section>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <Btn onClick={() => { setForm(settings); if (station) setStationForm(station); }}>Annuler</Btn>
          <Btn variant="primary" onClick={saveAll} disabled={busy}>{busy ? "Sauvegarde…" : "💾 Sauvegarder"}</Btn>
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
const DEFAULT_SETTINGS: Settings = {
  radioName: "Infinity Radio",
  tagline: "",
  frequency: "",
  email: "",
  phone: "",
  address: "",
  foundedYear: "",
  streamUrl: "",
  maxListeners: 5000,
  bitrateMP3: 128,
  bitrateAAC: 96,
  enableLive: true,
  enableAutoDJ: true,
  enableStats: true,
  enableNewsletter: false,
};

export default function AdminApp() {
  const [page, setPage] = useState<PageId>("dashboard");
  const [station, setStation] = useState<Station | null>(null);
  const [shows, setShows] = useState<Show[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [slots, setSlots] = useState<ScheduleSlot[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<ToastMsg | null>(null);

  const toast = useCallback((text: string, kind: ToastKind = "success") => setToastMsg({ text, kind }), []);

  // Chargement initial — tout en parallèle, une seule fois.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [stationList, showList, newsList, slotList, config, points] = await Promise.all([
          api.stations.list(),
          api.shows.list(),
          api.news.list(),
          api.schedule.list(),
          api.settings.get(),
          api.stats.listeners(12).catch(() => []),
        ]);
        if (cancelled) return;
        setStation(stationList[0] ?? null);
        setShows(showList);
        setNews(newsList);
        setSlots(slotList);
        setSettings({ ...DEFAULT_SETTINGS, ...config });
        setHistory(points.map(p => p.listeners));
      } catch (err) {
        if (!cancelled) setLoadError(err instanceof ApiError ? err.message : "Chargement impossible");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const pages: Record<PageId, ReactNode> = {
    dashboard:  <Dashboard station={station} shows={shows} news={news} radioName={settings.radioName} history={history} />,
    emissions:  <ShowsPage shows={shows} setShows={setShows} toast={toast} />,
    actualites: <NewsPage news={news} setNews={setNews} toast={toast} />,
    schedule:   <SchedulePage slots={slots} setSlots={setSlots} shows={shows} toast={toast} />,
    listeners:  <ListenersPage station={station} shows={shows} history={history} />,
    settings:   <SettingsPage settings={settings} setSettings={setSettings} station={station} setStation={setStation} toast={toast} />,
  };

  return (
    <>
      <style>{CSS}</style>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        <Sidebar page={page} setPage={setPage} station={station} radioName={settings.radioName} />
        <main style={{ flex: 1, overflowY: "auto", padding: "32px 36px" }}>
          {loading ? (
            <Spinner label="Chargement des données…" />
          ) : loadError ? (
            <div style={{ padding: "40px 0", textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{loadError}</div>
              <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 20 }}>
                Vérifiez que le serveur tourne et que la base est accessible.
              </div>
              <Btn variant="primary" onClick={() => window.location.reload()}>Réessayer</Btn>
            </div>
          ) : (
            <div className="fade-in" key={page}>{pages[page]}</div>
          )}
        </main>
      </div>
      {toastMsg && <Toast msg={toastMsg} onDone={() => setToastMsg(null)} />}
    </>
  );
}