import { Calendar, CheckCircle2, MapPin, Users, Shield, Sparkles, Search, User, Plus, Clock, ArrowRight } from "lucide-react";
import { Avatar, Btn, EventImg, EventTile, Seats, Meta, Empty, cx, hm, left, today, fee } from "./ui";

const CAT_COLORS = { Workshop: "#6366f1", Competition: "#f97316", Cultural: "#ec4899", Career: "#10b981" };
const catColor = (c) => CAT_COLORS[c] || "#64748b";
const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };
const ago = (d) => {
  const days = Math.round((new Date(today()) - new Date(String(d).slice(0, 10))) / 864e5);
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`;
};
const sum = (a, k) => a.reduce((t, e) => t + (e[k] || 0), 0);

/* ---------- Sidebar (desktop) + tab pills (mobile/tablet) ---------- */
export function Sidebar({ tab, onGo, user, isStaff, isAdmin, badges, onCreate }) {
  const items = [
    ["dashboard", "Overview", Sparkles],
    ["home", "Explore events", Search],
    ["registrations", "My bookings", CheckCircle2, badges.bookings],
    ...(isStaff ? [["venues", "Venues", MapPin]] : []),
    ...(isAdmin ? [["users", "Members", Users, badges.pending]] : []),
    ["profile", "Profile", User],
  ];
  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-20 space-y-4 rounded-3xl border border-line bg-surface p-4">
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <Avatar u={user} size="h-11 w-11 text-base" />
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.full_name || user.username}</p>
              <p className="text-xs capitalize text-mute">{user.role}</p>
            </div>
          </div>
          <nav className="space-y-1">
            {items.map(([id, label, I, badge]) => (
              <button key={id} onClick={() => onGo(id)}
                className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  tab === id ? "bg-brand text-white shadow-sm shadow-brand/25" : "text-mute hover:bg-sunken hover:text-ink")}>
                <I className="h-4 w-4" />{label}
                {!!badge && <span className={cx("ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold", tab === id ? "bg-white/20" : "bg-brand text-white")}>{badge}</span>}
              </button>
            ))}
          </nav>
          {isStaff && <Btn className="w-full" onClick={onCreate}><Plus className="h-4 w-4" />Host event</Btn>}
        </div>
      </aside>
      <nav className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
        {items.map(([id, label, I, badge]) => (
          <button key={id} onClick={() => onGo(id)}
            className={cx("flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
              tab === id ? "border-brand bg-brand text-white" : "border-line bg-surface text-mute")}>
            <I className="h-4 w-4" />{label}{!!badge && <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{badge}</span>}
          </button>
        ))}
      </nav>
    </>
  );
}

/* ---------- small building blocks ---------- */
const Kpi = ({ icon: I, label, value, hint, tone }) => (
  <div className="rounded-3xl border border-line bg-surface p-5">
    <div className={cx("mb-4 grid h-11 w-11 place-items-center rounded-2xl", tone)}><I className="h-5 w-5" /></div>
    <div className="font-display text-3xl font-extrabold">{value}</div>
    <div className="text-sm text-mute">{label}</div>
    {hint && <div className="mt-1 text-xs text-mute/80">{hint}</div>}
  </div>
);

const Card = ({ title, action, children, className }) => (
  <section className={cx("rounded-3xl border border-line bg-surface p-5 sm:p-6", className)}>
    <div className="mb-4 flex items-center justify-between">
      <h3 className="font-display text-lg font-bold">{title}</h3>{action}
    </div>
    {children}
  </section>
);

function Donut({ data }) {
  const total = data.reduce((a, [, v]) => a + v, 0) || 1, R = 52, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox="0 0 140 140" className="h-36 w-36 -rotate-90" role="img" aria-label="Events by category">
        <circle cx="70" cy="70" r={R} fill="none" stroke="currentColor" strokeOpacity=".08" strokeWidth="18" />
        {data.map(([l, v]) => {
          const len = (v / total) * C;
          const el = <circle key={l} cx="70" cy="70" r={R} fill="none" stroke={catColor(l)} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} />;
          acc += len;
          return el;
        })}
      </svg>
      <ul className="space-y-2 text-sm">
        {data.map(([l, v]) => (
          <li key={l} className="flex items-center gap-2"><i className="h-3 w-3 rounded-full" style={{ background: catColor(l) }} />{l}<span className="ml-2 font-semibold">{v}</span></li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Overview ---------- */
export default function Dashboard({ user, events, regs, users, pending, loading, onOpen, onCreate, onEdit, onGo }) {
  const admin = user.role === "admin", staff = admin || user.role === "organizer";
  const scope = user.role === "organizer" ? events.filter((e) => e.organizer === user.id) : events;
  const upcoming = scope.filter((e) => (e.date || "") >= today()).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const active = regs.filter((r) => r.status === "registered");
  const cap = sum(scope, "capacity"), reg = sum(scope, "registered_count");
  const pct = cap ? Math.round((reg / cap) * 100) : 0;
  const first = (user.full_name || user.username).split(" ")[0];

  const kpis = admin ? [
    [Calendar, "Total events", events.length, `${upcoming.length} upcoming`, "bg-indigo-500/10 text-indigo-500"],
    [CheckCircle2, "Registrations", reg, `${pct}% of ${cap} seats`, "bg-emerald-500/10 text-emerald-500"],
    [Users, "Members", users.length, null, "bg-amber-500/10 text-amber-500"],
    [Shield, "Pending approvals", pending, "Organizer requests", "bg-rose-500/10 text-rose-500"],
  ] : staff ? [
    [Calendar, "My events", scope.length, `${upcoming.length} upcoming`, "bg-indigo-500/10 text-indigo-500"],
    [CheckCircle2, "Registrations", reg, `${pct}% of ${cap} seats`, "bg-emerald-500/10 text-emerald-500"],
    [Users, "Open seats", Math.max(0, cap - reg), null, "bg-amber-500/10 text-amber-500"],
    [Sparkles, "Upcoming", upcoming.length, null, "bg-rose-500/10 text-rose-500"],
  ] : [
    [CheckCircle2, "Active bookings", active.length, null, "bg-emerald-500/10 text-emerald-500"],
    [Calendar, "Upcoming events", upcoming.length, null, "bg-indigo-500/10 text-indigo-500"],
    [Users, "Open seats", upcoming.reduce((t, e) => t + Math.max(0, left(e)), 0), null, "bg-amber-500/10 text-amber-500"],
    [Clock, "Cancelled", regs.length - active.length, null, "bg-rose-500/10 text-rose-500"],
  ];

  const cats = Object.entries(scope.reduce((m, e) => ({ ...m, [e.category]: (m[e.category] || 0) + 1 }), {}));
  const top = [...scope].sort((a, b) => (b.registered_count || 0) - (a.registered_count || 0)).slice(0, 5);
  const myBookings = active.map((r) => events.find((e) => e.id === r.event)).filter(Boolean);
  const feed = (staff
    ? scope.flatMap((e) => [
        ...(e.participants || []).map((p) => ({ t: p.registered_at, I: Users, text: <><b>{p.username}</b> registered for {e.title}</> })),
        { t: String(e.created_at || "").slice(0, 10), I: Calendar, text: <>Event <b>{e.title}</b> was published</> },
      ])
    : regs.map((r) => ({ t: String(r.registered_at || "").slice(0, 10), I: CheckCircle2, text: <>You {r.status === "registered" ? "registered for" : "cancelled"} <b>{r.event_title}</b></> }))
  ).filter((x) => x.t).sort((a, b) => b.t.localeCompare(a.t)).slice(0, 6);

  if (loading && !events.length) {
    return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-40 rounded-3xl" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold capitalize text-brand">{user.role} dashboard</p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{greet()}, {first}</h1>
        </div>
        {staff ? <Btn onClick={onCreate}><Plus className="h-4 w-4" />Host event</Btn>
          : <Btn onClick={() => onGo("home")}>Explore events<ArrowRight className="h-4 w-4" /></Btn>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(([icon, label, value, hint, tone]) => <Kpi key={label} icon={icon} label={label} value={value} hint={hint} tone={tone} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card title="Events by category" className="xl:col-span-2">
          {cats.length ? <Donut data={cats} /> : <p className="text-sm text-mute">No events yet.</p>}
        </Card>
        <Card title="Registrations by event" className="xl:col-span-3">
          {top.length ? (
            <ul className="space-y-4">
              {top.map((e) => (
                <li key={e.id} onClick={() => onOpen(e)} className="flex cursor-pointer items-center gap-3">
                  <EventImg e={e} className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate font-medium">{e.title}</span><span className="shrink-0 font-semibold">{e.registered_count || 0}/{e.capacity}</span></div>
                    <div className="h-2 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full" style={{ width: `${Math.min(100, ((e.registered_count || 0) / (e.capacity || 1)) * 100)}%`, background: catColor(e.category) }} /></div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-mute">Registrations will appear here.</p>}
        </Card>
      </div>

      {!staff && (
        <Card title="My upcoming bookings" action={<button onClick={() => onGo("registrations")} className="text-sm font-semibold text-brand">View all</button>}>
          {myBookings.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{myBookings.slice(0, 3).map((e) => <EventTile key={e.id} e={e} onOpen={onOpen} />)}</div>
          ) : <Empty icon={CheckCircle2} title="No bookings yet" text="Register for an event and it will show up here."><Btn onClick={() => onGo("home")}>Explore events</Btn></Empty>}
        </Card>
      )}

      <Card title={staff ? "Upcoming events" : "Open for registration"} action={<button onClick={() => onGo("home")} className="text-sm font-semibold text-brand">Explore all</button>}>
        {upcoming.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{upcoming.slice(0, 3).map((e) => <EventTile key={e.id} e={e} onOpen={onOpen} />)}</div>
          : <p className="text-sm text-mute">No upcoming events.</p>}
      </Card>

      {staff && (
        <Card title={admin ? "Manage events" : "My events"}>
          {scope.length ? (
            <div className="space-y-3">
              {scope.slice(0, 6).map((e) => (
                <div key={e.id} className="flex flex-col gap-4 rounded-2xl border border-line p-3 sm:flex-row sm:items-center">
                  <EventImg e={e} className="h-28 w-full rounded-xl object-cover sm:h-24 sm:w-40" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2"><h4 className="font-display text-base font-bold">{e.title}</h4><span className="rounded-full bg-sunken px-2 py-0.5 text-[11px] font-semibold">{e.category}</span><span className="text-xs font-semibold text-brand">{fee(e)}</span></div>
                    <Meta icon={Clock}>{e.date} · {hm(e.time)} · {e.venue_name}</Meta>
                    <Seats e={e} />
                  </div>
                  <div className="flex gap-2 sm:flex-col">
                    <Btn v="soft" className="!px-3 !py-2" onClick={() => onOpen(e)}><Users className="h-4 w-4" />Participants</Btn>
                    <Btn v="ghost" className="!px-3 !py-2" onClick={() => onEdit(e)}>Edit</Btn>
                  </div>
                </div>
              ))}
            </div>
          ) : <Empty icon={Calendar} title="No events yet" text="Host your first event with a cover image."><Btn onClick={onCreate}>Host event</Btn></Empty>}
        </Card>
      )}

      <Card title="Recent activity">
        {feed.length ? (
          <ul className="divide-y divide-line">
            {feed.map((a, i) => (
              <li key={i} className="flex items-center gap-3 py-3 text-sm">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><a.I className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">{a.text}</span><span className="shrink-0 text-xs text-mute">{ago(a.t)}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-mute">Nothing yet. Activity shows up here as it happens.</p>}
      </Card>
    </div>
  );
}
