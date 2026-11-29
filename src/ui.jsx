import { useEffect } from "react";
import { assetOf } from "./imageAssets";
import {
  Calendar, MapPin, Users, Clock, Plus, Search, Shield, CheckCircle2, LogOut,
  Moon, Sun, X, QrCode, Check, User, ArrowRight, Sparkles, Lock, Mail, Phone,
  GraduationCap, Building2,
} from "lucide-react";

export const API_BASE = (import.meta.env?.VITE_API_URL || "http://127.0.0.1:8000").replace(/\/+$/, "");
export const CATS = ["All", "Workshop", "Competition", "Cultural", "Career"];
export const IMG = { Workshop: "workshop", Competition: "competition", Cultural: "cultural", Career: "career" };
export const posterOf = (e) => assetOf(IMG[e?.category] || "general");
export const imgOf = (e) => e?.cover_image_url || posterOf(e); // uploaded cover first, category poster as placeholder
// [image, left %, top %, width vw, rotation, float delay s]
export const WP = "https://pd.w.org/"; // free CC0 flower photos (WordPress Photo Directory)
export const TILES = [
  [WP + "2026/04/85569f38208cd2f95.73515056-768x1365.jpg", 3, 4, 14, -4, 0],
  ["workshop", 15, 30, 12, 4, 1.2],
  [WP + "2025/08/93468a02258c586d8.34940109-768x512.jpg", 2, 37, 13, -3, 2.2],
  ["cultural", 14, 58, 14, 4, 0.9],
  ["sports", 1, 76, 12, -5, 1.6],
  [WP + "2025/04/88067fc9e132b6a07.16929199-768x432.jpg", 82, 4, 14, 4, 0.4],
  ["hackathon", 73, 24, 12, -3, 1.8],
  [WP + "2026/05/35569f7659633f9d6.48417481-768x1024.jpeg", 85, 38, 12.5, 3, 0.7],
  ["career", 73, 56, 12, -4, 2.6],
  ["music", 86, 62, 10.5, 5, 0.3],
  ["fest", 72, 82, 14, -3, 1.1],
  ["techtalk", 41, -4, 13, 2, 0.6],
  ["general", 38, 84, 14, -2, 1.9],
];
export const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
export const BLANK_EVENT = {
  title: "", description: "", category: "Workshop", date: "", time: "10:00",
  venue: "", capacity: 100, registration_deadline: "",
};

export const STEPS = [
  [User, "Create your account", "Sign up as a student, or apply to become an organizer. It takes under a minute."],
  [Search, "Find and book an event", "Browse workshops, competitions, cultural fests and career fairs, then register in one tap."],
  [QrCode, "Walk in with your QR pass", "Get an instant digital pass and add the event to your Google Calendar."],
];
export const FEATURES = [
  [CheckCircle2, "One-tap registration", "See live seat counts and deadlines before you book, and cancel any time."],
  [QrCode, "Instant QR passes", "Every booking comes with a digital pass for quick, paperless entry."],
  [Calendar, "Calendar sync", "Add any event to Google Calendar so you never miss it."],
  [MapPin, "Smart venue booking", "A venue can’t be double-booked at the same date and time."],
  [Users, "Organizer tools", "Publish, edit and manage events, and see exactly who registered."],
  [Shield, "Admin control", "Approve organizers and manage members from one place."],
];
export const ROLES = [
  [GraduationCap, "Participants", ["Discover events by category", "Register and cancel in one tap", "Keep every pass in My Bookings"]],
  [Building2, "Organizers", ["Host events with capacity and deadlines", "Edit details any time", "See the participant list live"]],
  [Shield, "Admins", ["Approve organizer requests", "Manage members and roles", "Full control via the admin panel"]],
];
export const SectionHead = ({ kicker, title, text }) => (
  <div className="mx-auto mb-10 max-w-2xl text-center">
    <p className="text-sm font-semibold text-brand">{kicker}</p>
    <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
    {text && <p className="mt-3 text-mute">{text}</p>}
  </div>
);
export const cx = (...a) => a.filter(Boolean).join(" ");
export const list = (d) => (Array.isArray(d) ? d : d?.results || []);
export const dparts = (s) => { const [, m, d] = (s || "").split("-"); return { m: MON[+m - 1] || "—", d: d || "—" }; };
export const left = (e) => (e.capacity || 100) - (e.registered_count || 0);
export const hm = (t) => (t || "").slice(0, 5);
export const fee = (e) => (Number(e?.registration_fee) > 0 ? `৳${Number(e.registration_fee)}` : "Free");
export const today = () => new Date().toLocaleDateString("en-CA");
export const closed = (e) => !!e.registration_deadline && e.registration_deadline < today();
export const errText = (d, fb) => {
  if (!d) return fb;
  if (d.detail) return d.detail;
  const v = Object.values(d)[0];
  return Array.isArray(v) ? v[0] : typeof v === "string" ? v : fb;
};

export async function api(path, { method = "GET", body, token } = {}) {
  const res = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers: { ...(!(body instanceof FormData) && { "Content-Type": "application/json" }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: body instanceof FormData ? body : body && JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  return { ok: res.ok, status: res.status, data };
}

/* ---------- UI primitives ---------- */
export const Btn = ({ v = "primary", className, ...p }) => {
  const s = {
    primary: "bg-brand text-white shadow-sm shadow-brand/25 hover:brightness-110",
    soft: "bg-brand/10 text-brand hover:bg-brand/15",
    ghost: "border border-line bg-surface hover:bg-sunken",
    danger: "border border-rose-500/30 text-rose-500 hover:bg-rose-500/10",
    dark: "bg-ink text-bg hover:opacity-90",
    accent: "bg-accent text-slate-950 shadow-lg shadow-accent/30 hover:brightness-110",
  }[v];
  return (
    <button
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition active:scale-[.98] disabled:pointer-events-none disabled:opacity-50",
        s, className
      )}
    />
  );
};

export const inputCls =
  "w-full rounded-xl border border-line bg-sunken px-3.5 py-2.5 text-sm outline-none transition placeholder:text-mute/60 focus:border-brand focus:ring-4 focus:ring-brand/15";
export const Field = ({ label, className, options, ...p }) => (
  <label className={cx("block", className)}>
    <span className="mb-1.5 block text-xs font-medium text-mute">{label}</span>
    {options ? <select {...p} className={inputCls}>{options}</select>
      : p.rows ? <textarea {...p} className={inputCls} />
      : <input {...p} className={inputCls} />}
  </label>
);

export const Seg = ({ value, onChange, items }) => (
  <div className="inline-flex rounded-xl bg-sunken p-1">
    {items.map(([id, label]) => (
      <button
        key={id} type="button" onClick={() => onChange(id)}
        className={cx("rounded-lg px-4 py-1.5 text-sm font-semibold transition",
          value === id ? "bg-surface text-ink shadow-sm" : "text-mute hover:text-ink")}
      >{label}</button>
    ))}
  </div>
);

export function Modal({ onClose, side, panel, children }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div
      onClick={onClose}
      className={cx("anim-fade fixed inset-0 z-50 flex bg-black/55 backdrop-blur-sm", side ? "justify-end" : "items-center justify-center p-4")}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={side
          ? "anim-slide h-full w-full max-w-md overflow-y-auto bg-surface shadow-2xl"
          : cx("anim-pop max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl bg-surface shadow-2xl", panel)}
      >{children}</div>
    </div>
  );
}

export const CloseBtn = ({ onClick }) => (
  <button onClick={onClick} aria-label="Close" className="rounded-full p-2 text-mute transition hover:bg-sunken hover:text-ink">
    <X className="h-4 w-4" />
  </button>
);

export const DEMO_USERS = {
  participant: { id: 900001, username: "demo_participant", full_name: "Demo Participant", role: "participant", email: "participant@demo.test", phone: "+880 1700-000001", department: "CSE", batch: "2022-26", demo: true },
  organizer: { id: 900002, username: "demo_organizer", full_name: "Demo Organizer", role: "organizer", email: "organizer@demo.test", phone: "+880 1700-000002", department: "CSE", batch: "Faculty", demo: true },
};
export const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString("en-CA"); };
export function demoSeed(role) {
  const venues = [
    { id: 1, name: "Main Auditorium", location: "Academic Building, Floor 1", capacity: 300 },
    { id: 2, name: "Innovation Lab", location: "CSE Building, Floor 2", capacity: 60 },
    { id: 3, name: "Open Stage", location: "Central Field", capacity: 500 },
    { id: 4, name: "Conference Room", location: "Admin Block", capacity: 80 },
  ];
  const own = DEMO_USERS.organizer.id;
  const person = (i, n) => ({ id: 100 + i, username: n, email: `${n}@demo.test`, registered_at: new Date().toISOString() });
  const mk = (id, title, category, days, time, venue, capacity, registered_count, organizer, description, participants = []) => ({
    id, title, category, date: addDays(days), time, venue, venue_name: venues.find((v) => v.id === venue).name,
    capacity, registered_count, registration_fee: id % 2 ? 0 : 150, registration_deadline: addDays(days - 1), organizer, description, participants, created_at: new Date().toISOString(),
  });
  const events = [
    mk(1, "Intro to Machine Learning", "Workshop", 5, "10:00", 2, 60, 41, own, "Hands-on beginner session: build and train your first model.", [person(1, "rafi"), person(2, "nusrat"), person(3, "imran")]),
    mk(2, "Campus Hackathon", "Competition", 9, "09:00", 2, 60, 38, own, "24-hour team coding challenge with prizes.", [person(4, "sadia"), person(5, "tanvir")]),
    mk(3, "Cultural Night", "Cultural", 12, "18:00", 3, 500, 212, 1, "Music, dance and drama performances by student clubs."),
    mk(4, "Career Fair", "Career", 15, "11:00", 1, 300, 187, 1, "Meet recruiters and alumni from leading companies."),
    mk(5, "Photography Walk", "Workshop", 20, "08:00", 4, 80, 22, 1, "Golden-hour photo walk with tips from a pro."),
  ];
  const regs = role === "participant" ? [{ id: 1, event: 3, event_title: "Cultural Night", status: "registered", registered_at: new Date().toISOString() }] : [];
  return { venues, events, regs };
}

export const MenuItem = ({ icon: I, badge, danger, children, ...p }) => (
  <button {...p} className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition hover:bg-sunken", danger ? "text-rose-500" : "text-ink")}>
    <I className={cx("h-4 w-4 shrink-0", danger ? "text-rose-500" : "text-mute")} />
    {children}
    {!!badge && <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white">{badge}</span>}
  </button>
);

export const Logo = () => (
  <div className="flex items-center gap-2.5">
    <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-white">
      <Calendar className="h-5 w-5" />
    </div>
    <span className="font-display text-xl font-extrabold tracking-tight">Event Management</span>
  </div>
);

export const Avatar = ({ u, size = "h-8 w-8 text-sm" }) => (
  <div className={cx("grid shrink-0 place-items-center rounded-full bg-brand font-bold uppercase text-white", size)}>
    {(u?.full_name || u?.username || "U")[0]}
  </div>
);

export const Meta = ({ icon: I, children }) => (
  <div className="flex items-center gap-2.5 text-sm text-mute">
    <I className="h-4 w-4 shrink-0 text-brand" /><span className="truncate">{children}</span>
  </div>
);

export const Banner = ({ e, className }) => {
  const d = dparts(e.date);
  return (
    <div className={cx("relative overflow-hidden bg-sunken", className)}>
      <img src={imgOf(e)} alt={e.title || `${e.category || "Event"} cover`} loading="lazy"
        onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = posterOf(e); }}
        className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/10" />
      {e.registration_fee !== undefined && <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-stone-900 shadow">{fee(e)}</span>}
      <div className="relative flex items-start justify-between p-4">
        <span className="rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{e.category}</span>
        <div className="rounded-xl bg-white px-2.5 py-1.5 text-center text-stone-900 shadow-md">
          <div className="text-[9px] font-bold tracking-widest text-stone-500">{d.m}</div>
          <div className="font-display text-lg font-extrabold leading-none">{d.d}</div>
        </div>
      </div>
    </div>
  );
};

export const Seats = ({ e }) => {
  const cap = e.capacity || 100, n = e.registered_count || 0;
  const pct = Math.min(100, Math.round((n / cap) * 100));
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className={cx("font-medium", left(e) <= 0 ? "text-rose-500" : "text-mute")}>
          {left(e) > 0 ? `${left(e)} seats left` : "Sold out"}
        </span>
        <span className="font-semibold">{n}/{cap}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-sunken">
        <div className={cx("h-full rounded-full transition-all duration-500", pct >= 90 ? "bg-rose-500" : "bg-brand")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export const Stat = ({ icon: I, value, label }) => (
  <div className="rounded-2xl border border-line bg-surface p-4">
    <I className="h-4 w-4 text-brand" />
    <div className="font-display mt-3 text-2xl font-extrabold">{value}</div>
    <div className="text-xs text-mute">{label}</div>
  </div>
);

export const Empty = ({ icon: I, title, text, children }) => (
  <div className="rounded-3xl border border-dashed border-line px-6 py-16 text-center">
    <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand"><I className="h-6 w-6" /></div>
    <p className="font-display text-lg font-bold">{title}</p>
    <p className="mx-auto mt-1 max-w-sm text-sm text-mute">{text}</p>
    <div className="mt-5">{children}</div>
  </div>
);


/* Event cover: uploaded image, falling back to the category poster if it is missing or fails to load. */
export const EventImg = ({ e, className }) => (
  <img src={imgOf(e)} alt={e?.title || ""} loading="lazy" className={className}
    onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = posterOf(e); }} />
);

/* Reusable event card used on the homepage and dashboards. */
export const EventTile = ({ e, onOpen }) => (
  <article onClick={() => onOpen(e)} className="group cursor-pointer overflow-hidden rounded-3xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/10">
    <Banner e={e} className="h-40" />
    <div className="space-y-3 p-5">
      <h3 className="font-display text-lg font-bold leading-snug transition group-hover:text-brand">{e.title}</h3>
      <Meta icon={Clock}>{e.date} · {hm(e.time)}</Meta>
      <Meta icon={MapPin}>{e.venue_name || "Campus"}</Meta>
      <Seats e={e} />
    </div>
  </article>
);
