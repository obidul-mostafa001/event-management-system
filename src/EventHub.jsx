import { useState, useEffect, useMemo, useCallback } from "react";
import Dashboard, { Sidebar } from "./Dashboard";
import EventForm from "./EventForm";
import HomeSections from "./HomeSections";
import { assetOf } from "./imageAssets";
import { API_BASE, CATS, imgOf, TILES, MON, BLANK_EVENT, STEPS, FEATURES, ROLES, SectionHead, cx, list, dparts, left, hm, fee, today, closed, errText, api, Btn, inputCls, Field, Seg, Modal, CloseBtn, DEMO_USERS, addDays, demoSeed, MenuItem, Logo, Avatar, Meta, Banner, Seats, Stat, Empty, EventImg, EventTile } from "./ui";
import {
  Calendar, MapPin, Users, Clock, Plus, Search, Shield, CheckCircle2, LogOut,
  Moon, Sun, X, QrCode, Check, User, ArrowRight, Sparkles, Lock, Mail, Phone,
  GraduationCap, Building2, Play, Landmark,
} from "lucide-react";

const HERO_PHOTOS = {
  concert: "https://images.unsplash.com/photo-1638029202288-451a89e0d55f?auto=format&fit=crop&w=1000&q=88",
  hackathon: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=88",
  campus: "https://www.google.com/imgres?q=rangamati%20science%20and%20technology%20university&imgurl=https%3A%2F%2Flookaside.fbsbx.com%2Flookaside%2Fcrawler%2Fmedia%2F%3Fmedia_id%3D122153917910409607&imgrefurl=https%3A%2F%2Fwww.facebook.com%2Funivapply%2Fposts%2Frangamati-science-technology-university-%25E0%25A6%25B0%25E0%25A6%25BE%25E0%25A6%2599%25E0%25A7%258D%25E0%25A6%2597%25E0%25A6%25BE%25E0%25A6%25AE%25E0%25A6%25BE%25E0%25A6%259F%25E0%25A6%25BF-%25E0%25A6%25AC%25E0%25A6%25BF%25E0%25A6%259C%25E0%25A7%258D%25E0%25A6%259E%25E0%25A6%25BE%25E0%25A6%25A8-%25E0%25A6%2593-%25E0%25A6%25AA%25E0%25A7%258D%25E0%25A6%25B0%25E0%25A6%25AF%25E0%25A7%2581%25E0%25A6%2595%25E0%25A7%258D%25E0%25A6%25A4%25E0%25A6%25BF-%25E0%25A6%25AC%25E0%25A6%25BF%25E0%25A6%25B6%25E0%25A7%258D%25E0%25A6%25AC%25E0%25A6%25AC%25E0%25A6%25BF%25E0%25A6%25A6%25E0%25A7%258D%2F122153918234409607%2F&docid=OHPHJomrCA9_8M&tbnid=dzi3QeywgpSvXM&vet=12ahUKEwjH5eqSo6-YAxULyjgGHR8JC-MQnPAOegUI4QEQAA..i&w=960&h=1280&hcb=2&ved=2ahUKEwjH5eqSo6-YAxULyjgGHR8JC-MQnPAOegUI4QEQAA",
  auditorium: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=88",
  cultural: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=88",
};

/* ---------- App ---------- */
export default function EventHub() {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem("eh_user")); } catch { return null; } });
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const [tab, setTab] = useState("welcome");
  const [authMode, setAuthMode] = useState("signin");
  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [users, setUsers] = useState([]);
  const [regs, setRegs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [detail, setDetail] = useState(null);
  const [qr, setQr] = useState(null);
  const [pass, setPass] = useState(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [menu, setMenu] = useState(false);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [reg, setReg] = useState({
    username: "", password: "", email: "", full_name: "", phone: "",
    batch: "", department: "CSE", apply_organizer: false,
  });

  const token = user?.token;
  const isAdmin = user?.role === "admin";
  const isDemo = !!user?.demo;
  const isStaff = isAdmin || user?.role === "organizer";
  const notify = (type, text) => setToast({ type, text, k: Date.now() });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("eh_dark", dark);
  }, [dark]);

  useEffect(() => {
    if (!menu) return;
    const k = (e) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [menu]);

  const load = useCallback(async () => {
    if (user?.demo) return; // demo mode never touches the backend
    setLoading(true);
    try {
      const [ev, vn] = await Promise.all([api("/events/", { token }), api("/venues/", { token })]);
      if (ev.ok) { const evs = list(ev.data); setEvents(evs); setDetail((d) => d && (evs.find((x) => x.id === d.id) || null)); }
      if (vn.ok) setVenues(list(vn.data));
      if (user) {
        const [rg, us] = await Promise.all([
          api("/registrations/", { token }),
          isAdmin ? api("/auth/users/", { token }) : null,
        ]);
        if (rg.status === 401) {
          localStorage.removeItem("eh_user"); localStorage.removeItem("eh_token");
          setUser(null); notify("warning", "Session expired. Please log in again.");
          return;
        }
        if (rg.ok) setRegs(list(rg.data));
        if (us?.ok) setUsers(list(us.data));
      } else setRegs([]);
    } catch {
      /* API offline */
    } finally {
      setLoading(false);
    }
  }, [token, user, isAdmin]);

  useEffect(() => { load(); }, [load]);

  const finishAuth = (data, msg) => {
    const u = { ...data.user, token: data.access };
    setUser(u);
    localStorage.setItem("eh_user", JSON.stringify(u));
    localStorage.setItem("eh_token", data.access);
    notify("success", msg);
    setTab("dashboard");
  };

  const onLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { ok, data } = await api("/auth/login/", { method: "POST", body: login });
      if (!ok) return notify("error", errText(data, "Invalid login credentials."));
      let u = data.user;
      if (!u) u = (await api("/auth/me/", { token: data.access })).data;
      finishAuth({ user: u, access: data.access }, `Welcome back, ${u?.full_name || u?.username}!`);
    } catch { notify("error", "Backend unreachable. Make sure the server is running."); }
    finally { setBusy(false); }
  };

  const onRegister = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { ...reg, role: "participant", requested_role: reg.apply_organizer ? "organizer" : null };
      const { ok, data } = await api("/auth/register/", { method: "POST", body });
      ok ? finishAuth(data, "Account created! You can now register for events.")
        : notify("error", errText(data, "Registration failed."));
    } catch { notify("error", "Server connection error during sign up."); }
    finally { setBusy(false); }
  };

  const startDemo = (role) => {
    const { venues: vn, events: ev, regs: rg } = demoSeed(role);
    setUser(DEMO_USERS[role]); setVenues(vn); setEvents(ev); setRegs(rg); setUsers([]);
    setLoading(false); setTab("dashboard"); setMenu(false);
    notify("success", `Demo ${role} mode: try anything, nothing is saved.`);
  };

  const logout = () => {
    if (user?.demo) { setEvents([]); setVenues([]); }
    setUser(null); setRegs([]); setUsers([]); setTab(user?.demo ? "welcome" : "home");
    localStorage.removeItem("eh_user");
    localStorage.removeItem("eh_token");
  };

  const bump = (id, delta, p) => {
    const next = events.map((e) => e.id !== id ? e : {
      ...e,
      registered_count: Math.max(0, (e.registered_count || 0) + delta),
      participants: delta > 0 ? [...(e.participants || []), p] : (e.participants || []).filter((x) => x.username !== user.username),
    });
    setEvents(next);
    setDetail((d) => d && (next.find((x) => x.id === d.id) || null));
  };

  const demoAction = (id, kind) => {
    const e = events.find((x) => x.id === id);
    if (!e) return;
    const active = regs.find((r) => r.event === id && r.status === "registered");
    if (kind === "register") {
      if (active) return notify("error", "You are already registered for this event.");
      if (closed(e)) return notify("error", "Registration for this event has closed.");
      if (left(e) <= 0) return notify("error", "This event is fully booked.");
      const p = { id: Date.now(), username: user.username, email: user.email, registered_at: new Date().toISOString() };
      setRegs([...regs.filter((r) => r.event !== id), { id: p.id, event: id, event_title: e.title, status: "registered", registered_at: p.registered_at }]);
      bump(id, 1, p);
      notify("success", "You're in! Your pass is ready. (demo)");
    } else {
      if (!active) return notify("error", "You have no active registration for this event.");
      setRegs(regs.map((r) => (r === active ? { ...r, status: "cancelled" } : r)));
      bump(id, -1);
      notify("success", "Registration cancelled. (demo)");
    }
  };

  const eventAction = async (id, kind) => {
    if (!user) {
      notify("warning", "Please sign in or create an account first.");
      setAuthMode("signin"); setTab("profile"); setDetail(null);
      return;
    }
    try {
      if (user.demo) return demoAction(id, kind);
      const { ok, data } = kind === "register"
        ? await api("/registrations/", { method: "POST", token, body: { event: id } })
        : await api(`/events/${id}/cancel/`, { method: "POST", token });
      if (ok) {
        notify("success", kind === "register" ? "You're in! Your pass is ready." : "Registration cancelled.");
        load();
      } else notify("error", errText(data, "Something went wrong."));
    } catch { notify("error", "Server unreachable."); }
  };

  const saveEvent = async (v) => {
    if (user?.demo) {
      const venue = venues.find((x) => String(x.id) === String(v.venue));
      const base = {
        title: v.title, description: v.description, category: v.category, date: v.date, time: v.time,
        venue: Number(v.venue), venue_name: venue?.name || "", capacity: Number(v.capacity),
        registration_fee: Number(v.registration_fee) || 0, registration_deadline: v.registration_deadline,
        cover_image_url: v.cover ? URL.createObjectURL(v.cover) : editing?.cover_image_url,
      };
      const next = editing
        ? events.map((x) => (x.id === editing.id ? { ...x, ...base } : x))
        : [...events, { id: Date.now(), registered_count: 0, organizer: user.id, participants: [], created_at: new Date().toISOString(), ...base }];
      next.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
      setEvents(next); closeForm();
      notify("success", editing ? "Event updated. (demo)" : "Event published. (demo)");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      ["title", "description", "category", "date", "time", "venue", "capacity", "registration_fee", "registration_deadline"].forEach((k) => fd.append(k, v[k]));
      if (v.cover) fd.append("cover_image", v.cover);
      const { ok, data } = await api(editing ? `/events/${editing.id}/` : "/events/", { method: editing ? "PATCH" : "POST", token, body: fd });
      if (ok) { closeForm(); notify("success", editing ? "Event updated." : "Event published."); load(); }
      else notify("error", errText(data, "Could not save the event."));
    } catch { notify("error", "Server unreachable."); }
    finally { setBusy(false); }
  };

  const closeForm = () => { setCreating(false); setEditing(null); };
  const openCreate = () => { setEditing(null); setCreating(true); };
  const openEdit = (e) => { setEditing(e); setDetail(null); setCreating(true); };

  const deleteEvent = async (e) => {
    if (!window.confirm(`Delete "${e.title}"? This also removes its registrations.`)) return;
    if (user?.demo) {
      setEvents(events.filter((x) => x.id !== e.id)); setRegs(regs.filter((r) => r.event !== e.id));
      setDetail(null); notify("success", "Event deleted. (demo)");
      return;
    }
    const { ok, data } = await api(`/events/${e.id}/`, { method: "DELETE", token });
    if (ok) { notify("success", "Event deleted."); setDetail(null); load(); }
    else notify("error", errText(data, "Could not delete event."));
  };

  const setRole = async (id, approveIt) => {
    const body = approveIt ? { role: "organizer", requested_role: null } : { requested_role: null };
    const { ok, data } = await api(`/auth/users/${id}/`, { method: "PATCH", token, body });
    if (ok) { notify("success", approveIt ? "Organizer approved." : "Request declined."); load(); }
    else notify("error", errText(data, "Update failed."));
  };

  const removeUser = async (u) => {
    if (!window.confirm(`Remove ${u.username}? This cannot be undone.`)) return;
    const { ok, data } = await api(`/auth/users/${u.id}/`, { method: "DELETE", token });
    if (ok) { notify("success", "User removed."); load(); } else notify("error", errText(data, "Could not remove user."));
  };

  const gcal = (e) => {
    const d = (e.date || "").replace(/-/g, "");
    const t = (e.time || "10:00").replace(/:/g, "").slice(0, 4) + "00";
    const p = new URLSearchParams({
      action: "TEMPLATE", text: e.title || "", details: e.description || "",
      location: e.venue_name || "Campus Venue", dates: `${d}T${t}/${d}T${t}`,
    });
    window.open(`https://calendar.google.com/calendar/render?${p}`, "_blank");
  };

  const filtered = useMemo(
    () => events.filter((e) =>
      (cat === "All" || e.category === cat) &&
      `${e.title} ${e.description}`.toLowerCase().includes(q.toLowerCase())),
    [events, cat, q]
  );
  const venueOf = (e) => venues.find((v) => v.id === e.venue);
  const canManage = (e) => isAdmin || (user?.role === "organizer" && e.organizer === user.id);
  const shell = !!user && ["dashboard", "home", "registrations", "venues", "users", "profile"].includes(tab);
  const cta = isStaff
    ? ["Host your first event", openCreate]
    : user ? ["Browse events", () => setTab("home")] : ["Create your account", () => goLogin("signup")];
  const mine = regs.filter((r) => r.status === "registered");
  const isReg = (id) => !!user && mine.some((r) => (r.event?.id ?? r.event) === id);
  const first = (user?.full_name || user?.username || "").split(" ")[0];
  const pending = users.filter((u) => u.requested_role === "organizer" && u.role !== "organizer").length;
  const totalBookings = events.reduce((sum, e) => sum + (Number(e.registered_count) || 0), 0);

  const goLogin = (mode = "signin") => { setAuthMode(mode); setTab("profile"); setMenu(false); };
  const pick = (fn) => () => { setMenu(false); fn(); };
  const browseEvents = () => { setTab("home"); setCat("All"); };
  const scrollHomeSection = (id) => {
    setTab("welcome");
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const actions = (e, full) =>
    isReg(e.id) ? (
      <>
        <Btn className={full && "flex-1"} onClick={() => setPass(e)}><QrCode className="h-4 w-4" />View pass</Btn>
        <Btn v="danger" onClick={() => eventAction(e.id, "cancel")}>Cancel</Btn>
      </>
    ) : (
      <Btn className={full && "flex-1"} disabled={left(e) <= 0 || closed(e)} onClick={() => eventAction(e.id, "register")}>
        {!user && <Lock className="h-4 w-4" />}
        {left(e) <= 0 ? "Sold out" : closed(e) ? "Registration closed" : user ? "Register" : "Sign in to register"}
      </Btn>
    );

  return (
    <div className="min-h-screen">
      {/* Toast */}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] flex justify-center px-4">
        {toast && (
          <div
            key={toast.k}
            className={cx(
              "anim-pop pointer-events-auto flex items-center gap-2 rounded-full border bg-surface px-4 py-2.5 text-sm font-medium shadow-xl",
              toast.type === "error" ? "border-rose-500/40 text-rose-500"
                : toast.type === "warning" ? "border-amber-500/40 text-amber-600 dark:text-amber-400"
                : "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
            )}
          >
            {toast.type === "success" && <Check className="h-4 w-4" />}
            {toast.text}
            <button onClick={() => setToast(null)} aria-label="Dismiss"><X className="h-3.5 w-3.5 opacity-60" /></button>
          </div>
        )}
      </div>

      {isDemo && (
        <div className="fixed bottom-4 left-1/2 z-[55] flex -translate-x-1/2 items-center gap-3 rounded-full bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 shadow-xl">
          Demo mode · nothing is saved
          <button onClick={logout} className="rounded-full bg-black/10 px-2.5 py-1 transition hover:bg-black/20">Exit demo</button>
        </div>
      )}

      {/* Header: premium landing navbar on welcome; existing app header elsewhere */}
      <header className={cx("z-30 text-white", tab === "welcome" ? "absolute inset-x-0 top-0" : "sticky top-0 bg-brand shadow-lg shadow-brand/20")}>
        <div className={cx(
          "mx-auto flex h-[76px] max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-6",
          tab === "welcome" && "mt-3 w-[calc(100%-2rem)] rounded-full border border-white/10 bg-[#090b1d]/75 px-5 shadow-[0_12px_50px_rgba(0,0,0,.28)] backdrop-blur-xl sm:px-7"
        )}>
          <button onClick={() => setTab("welcome")} aria-label="Home page" className="shrink-0">
            {tab === "welcome" ? (
              <span className="flex items-center gap-3 text-xl font-extrabold tracking-tight sm:text-2xl">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-600/30"><Calendar className="h-6 w-6" /></span>
                EventHub
              </span>
            ) : <Logo />}
          </button>

          {tab === "welcome" && (
            <nav className="hidden items-center gap-7 text-sm font-medium text-white/85 lg:flex" aria-label="Main navigation">
              <button onClick={browseEvents} className="transition hover:text-white">Events</button>
              <button onClick={() => scrollHomeSection("eh-venues")} className="transition hover:text-white">Venues</button>
              <button onClick={() => scrollHomeSection("eh-about")} className="transition hover:text-white">About</button>
              <button onClick={() => scrollHomeSection("eh-contact")} className="transition hover:text-white">Contact</button>
            </nav>
          )}

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {tab === "welcome" && (
              <form
                role="search"
                onSubmit={(e) => { e.preventDefault(); setTab("home"); }}
                className="hidden h-11 w-56 items-center gap-2 rounded-full border border-white/10 bg-white/[0.07] px-4 text-white/70 transition focus-within:border-violet-400/60 focus-within:bg-white/10 md:flex xl:w-64"
              >
                <Search className="h-4 w-4 shrink-0" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events..." aria-label="Search events" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/45" />
              </form>
            )}
            {isStaff && tab !== "welcome" && (
              <Btn v="accent" onClick={openCreate}>
                <Plus className="h-4 w-4" /><span className="hidden sm:inline">Host event</span>
              </Btn>
            )}
            <button
              onClick={() => setDark(!dark)} aria-label="Toggle theme"
              className={cx(
                "rounded-full border p-2.5 transition",
                tab === "welcome" ? "border-white/10 bg-white/[0.07] text-white hover:bg-white/15" : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              )}
            >{dark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</button>

            {tab === "welcome" && !user && (
              <button onClick={() => goLogin("signin")} className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-700/30 transition hover:-translate-y-0.5 hover:shadow-violet-500/40">
                Sign In
              </button>
            )}
            {tab === "welcome" && user && (
              <button onClick={() => setTab("dashboard")} className="hidden rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-700/30 transition hover:-translate-y-0.5 sm:inline-flex">
                Dashboard
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setMenu(!menu)} aria-label="Open menu" aria-expanded={menu}
                className={cx(
                  "flex items-center gap-2.5 rounded-full border py-1.5 pl-3.5 pr-1.5 transition",
                  tab === "welcome" ? "border-white/10 bg-white/[0.07] hover:bg-white/15" : "border-white/20 bg-white/10 hover:bg-white/20"
                )}
              >
                <span className="flex flex-col gap-[3px]">{[0, 1, 2].map((i) => <i key={i} className="block h-0.5 w-4 rounded bg-current" />)}</span>
                {user
                  ? <Avatar u={user} size="h-8 w-8 text-sm !bg-white/20" />
                  : <span className="grid h-8 w-8 place-items-center rounded-full bg-white/20"><User className="h-4 w-4" /></span>}
              </button>
              {menu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
                  <div className="anim-pop absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-line bg-surface text-ink shadow-2xl">
                    {user ? (
                      <>
                        <div className="flex items-center gap-3 border-b border-line bg-sunken p-4">
                          <Avatar u={user} size="h-11 w-11 text-base" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{user.full_name || user.username}</p>
                            <p className="truncate text-xs text-mute">@{user.username} · <span className="capitalize">{user.role}</span></p>
                            {user.email && <p className="truncate text-xs text-mute">{user.email}</p>}
                          </div>
                        </div>
                        <div className="p-2">
                          <MenuItem icon={Calendar} onClick={pick(() => setTab("welcome"))}>Home</MenuItem>
                          <MenuItem icon={Sparkles} onClick={pick(() => setTab("dashboard"))}>Dashboard</MenuItem>
                          <MenuItem icon={CheckCircle2} badge={mine.length} onClick={pick(() => setTab("registrations"))}>My bookings</MenuItem>
                          {isStaff && <MenuItem icon={MapPin} onClick={pick(() => setTab("venues"))}>Venues</MenuItem>}
                          {isAdmin && <MenuItem icon={Users} badge={pending} onClick={pick(() => setTab("users"))}>Members</MenuItem>}
                          <MenuItem icon={User} onClick={pick(() => setTab("profile"))}>Account info</MenuItem>
                          {isAdmin && <MenuItem icon={Shield} onClick={pick(() => window.open(`${API_BASE}/admin/`, "_blank", "noopener"))}>Admin panel</MenuItem>}
                        </div>
                        <div className="border-t border-line p-2">
                          <MenuItem icon={LogOut} danger onClick={pick(logout)}>{isDemo ? "Exit demo" : "Sign out"}</MenuItem>
                        </div>
                      </>
                    ) : (
                      <div className="space-y-4 p-4">
                        <div>
                          <p className="font-display text-lg font-bold">Welcome</p>
                          <p className="mt-1 text-sm text-mute">Log in to register for events, see your bookings and get QR passes.</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Btn onClick={pick(() => goLogin("signin"))}>Log in</Btn>
                          <Btn v="ghost" onClick={pick(() => goLogin("signup"))}>Register</Btn>
                        </div>
                        <MenuItem icon={Calendar} onClick={pick(() => setTab("welcome"))}>Home</MenuItem>
                        <MenuItem icon={Sparkles} onClick={pick(browseEvents)}>Browse events</MenuItem>
                        <div className="rounded-xl bg-sunken p-3">
                          <p className="text-xs font-semibold">Try the demo</p>
                          <p className="mt-0.5 text-xs text-mute">Do anything, nothing is saved.</p>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <Btn v="ghost" className="!px-2 !py-2 !text-xs" onClick={pick(() => startDemo("participant"))}>Participant</Btn>
                            <Btn v="ghost" className="!px-2 !py-2 !text-xs" onClick={pick(() => startDemo("organizer"))}>Organizer</Btn>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ===== WELCOME (landing page) ===== */}
      {tab === "welcome" && (
        <div className="anim-fade">
          {/* Reference-inspired first-screen hero */}
          <section className="relative isolate min-h-[780px] overflow-hidden bg-[#070817] text-white sm:min-h-[850px]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -left-48 -top-56 h-[560px] w-[560px] rounded-full bg-violet-700/35 blur-[130px]" />
              <div className="absolute -right-44 top-20 h-[520px] w-[520px] rounded-full bg-indigo-700/30 blur-[130px]" />
              <div className="absolute bottom-[-340px] left-[28%] h-[520px] w-[900px] rounded-full bg-fuchsia-700/20 blur-[120px]" />
              <div className="absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "radial-gradient(rgba(139,92,246,.9) 1px, transparent 1px)", backgroundSize: "17px 17px", maskImage: "linear-gradient(to bottom, transparent 48%, black 100%)" }} />
              <div className="absolute -bottom-20 left-[-8%] h-44 w-[116%] rotate-[-2deg] rounded-[50%] border-t border-violet-500/60 bg-gradient-to-t from-violet-950/50 to-transparent shadow-[0_-20px_80px_rgba(124,58,237,.18)]" />
              <div className="absolute right-[6%] top-[20%] h-3 w-3 rounded-full bg-violet-500 shadow-[0_0_25px_8px_rgba(139,92,246,.45)]" />
              <div className="absolute bottom-[20%] left-[49%] h-3 w-3 rounded-full bg-violet-500 shadow-[0_0_25px_8px_rgba(139,92,246,.45)]" />
            </div>

            <div className="relative mx-auto grid min-h-[780px] max-w-[1480px] items-center gap-10 px-6 pb-24 pt-32 sm:min-h-[850px] sm:px-8 lg:grid-cols-[0.94fr_1.06fr] lg:gap-5 lg:px-10 lg:pt-28">
              {/* Left copy */}
              <div className="relative z-10 max-w-[700px] text-left">
                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-600/25 px-4 py-2 text-sm font-medium text-violet-100 shadow-[0_0_30px_rgba(124,58,237,.16)]">
                  <span>🎉</span> Campus Event Management
                </div>
                <h1 className="font-display text-[clamp(3.2rem,6.5vw,6.4rem)] font-extrabold leading-[.98] tracking-[-.055em] text-white">
                  Campus events
                  <span className="relative mt-1 block w-fit bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-400 bg-clip-text pb-2 text-transparent">
                    made effortless
                    <span className="absolute -bottom-2 left-[58%] h-5 w-36 -rotate-3 rounded-[50%] border-t-[3px] border-fuchsia-400/80 sm:w-52" />
                  </span>
                </h1>
                <p className="mt-8 max-w-[590px] text-base leading-8 text-slate-300 sm:text-lg sm:leading-9">
                  From workshops and hackathons to cultural nights and career fairs, discover what’s on, register in one tap and walk in with a QR pass.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button onClick={browseEvents} className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-orange-400 px-7 py-4 text-base font-bold text-white shadow-xl shadow-violet-900/40 transition hover:-translate-y-1 hover:shadow-fuchsia-700/30 active:translate-y-0">
                    Browse Events <ArrowRight className="h-5 w-5" />
                  </button>
                  <button onClick={() => scrollHomeSection("eh-about")} className="inline-flex items-center gap-3 rounded-full px-2 py-3 text-sm font-semibold text-white/90 transition hover:text-fuchsia-200">
                    <span className="grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-white/5 shadow-lg shadow-black/20"><Play className="ml-0.5 h-4 w-4 fill-current" /></span>
                    Watch Intro
                  </button>
                </div>

                <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-white/10 pt-7 sm:gap-x-10">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500/15 text-violet-400"><Calendar className="h-6 w-6" /></span>
                    <span><strong className="block text-xl font-bold leading-none">{events.length}</strong><small className="mt-1 block text-xs text-slate-400">Events</small></span>
                  </div>
                  <span className="hidden h-11 w-px bg-white/10 sm:block" />
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500/15 text-violet-400"><Users className="h-6 w-6" /></span>
                    <span><strong className="block text-xl font-bold leading-none">{totalBookings}</strong><small className="mt-1 block text-xs text-slate-400">Registrations</small></span>
                  </div>
                  <span className="hidden h-11 w-px bg-white/10 sm:block" />
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-500/15 text-violet-400"><Landmark className="h-6 w-6" /></span>
                    <span><strong className="block text-xl font-bold leading-none">{venues.length}</strong><small className="mt-1 block text-xs text-slate-400">Venues</small></span>
                  </div>
                </div>

                {!user && (
                  <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>Try a demo account:</span>
                    <button onClick={() => startDemo("participant")} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-white/80 transition hover:bg-white/10">Participant</button>
                    <button onClick={() => startDemo("organizer")} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-semibold text-white/80 transition hover:bg-white/10">Organizer</button>
                  </div>
                )}
              </div>

              {/* Right photo collage */}
              <div className="relative mx-auto hidden h-[610px] w-full max-w-[690px] lg:block xl:h-[660px]">
                <div className="absolute left-[8%] top-[4%] h-[250px] w-[43%] -rotate-[8deg] overflow-hidden rounded-[30px] border border-fuchsia-400/70 bg-slate-900 shadow-[0_20px_60px_rgba(0,0,0,.55)] ring-1 ring-white/10">
                  <img src={HERO_PHOTOS.concert} alt="Students enjoying a campus concert" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = assetOf("cultural"); }} />
                </div>
                <div className="absolute right-[3%] top-[8%] h-[220px] w-[38%] rotate-[7deg] overflow-hidden rounded-[28px] border border-violet-400/70 bg-slate-900 shadow-[0_20px_60px_rgba(0,0,0,.55)] ring-1 ring-white/10">
                  <img src={HERO_PHOTOS.hackathon} alt="Students collaborating at a hackathon" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = assetOf("workshop"); }} />
                </div>
                <div className="absolute left-[18%] top-[31%] z-20 h-[310px] w-[64%] -rotate-[5deg] overflow-hidden rounded-[32px] border border-cyan-300/70 bg-slate-900 shadow-[0_30px_80px_rgba(0,0,0,.65)] ring-1 ring-white/15">
                  <img src={HERO_PHOTOS.campus} alt="University campus building surrounded by trees" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = assetOf("general"); }} />
                </div>
                <div className="absolute bottom-[3%] left-[3%] z-20 h-[175px] w-[38%] rotate-[8deg] overflow-hidden rounded-[26px] border border-fuchsia-400/70 bg-slate-900 shadow-[0_20px_55px_rgba(0,0,0,.6)] ring-1 ring-white/10">
                  <img src={HERO_PHOTOS.cultural} alt="Cultural dance performance" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = assetOf("cultural"); }} />
                </div>
                <div className="absolute bottom-[18%] right-[1%] z-10 h-[220px] w-[34%] rotate-[7deg] overflow-hidden rounded-[26px] border border-violet-400/70 bg-slate-900 shadow-[0_20px_55px_rgba(0,0,0,.6)] ring-1 ring-white/10">
                  <img src={HERO_PHOTOS.auditorium} alt="Campus auditorium event" className="h-full w-full object-cover" onError={(e) => { e.currentTarget.src = assetOf("techtalk"); }} />
                </div>

                {/* Decorative orbital line */}
                <div className="pointer-events-none absolute left-[1%] top-[27%] h-[310px] w-[96%] rotate-[-12deg] rounded-[50%] border border-fuchsia-500/70 opacity-80" />
                <div className="pointer-events-none absolute left-[2%] top-[61%] h-3 w-3 rounded-full bg-violet-500 shadow-[0_0_25px_8px_rgba(139,92,246,.45)]" />
                <div className="pointer-events-none absolute right-[4%] top-[3%] h-3 w-3 rounded-full bg-violet-500 shadow-[0_0_25px_8px_rgba(139,92,246,.45)]" />

                {/* Floating callouts */}
                <div className="absolute left-[-1%] top-[28%] z-30 flex items-center gap-3 rounded-2xl border border-white/15 bg-[#17182d]/90 px-4 py-3 text-sm font-semibold text-white shadow-2xl shadow-black/40 backdrop-blur-xl">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-teal-400 text-white"><Check className="h-5 w-5" /></span>
                  Register in One Tap
                </div>
                <div className="absolute bottom-[11%] right-[12%] z-30 flex -rotate-[7deg] items-center gap-3 rounded-2xl border border-white/15 bg-[#17182d]/90 px-4 py-3 text-sm font-semibold text-white shadow-2xl shadow-black/40 backdrop-blur-xl">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-500/20 text-violet-200"><QrCode className="h-5 w-5" /></span>
                  Get Your QR Pass
                </div>
              </div>

              {/* Mobile visual strip: keep the first screen visual on small screens too */}
              <div className="grid grid-cols-3 gap-3 pb-8 lg:hidden">
                {[HERO_PHOTOS.concert, HERO_PHOTOS.campus, HERO_PHOTOS.hackathon].map((src, i) => (
                  <div key={src} className={cx("overflow-hidden rounded-2xl border border-white/15 shadow-xl", i === 1 ? "-translate-y-3" : "translate-y-2")}>
                    <img src={src} alt={["Campus concert", "University campus", "Student hackathon"][i]} className="h-28 w-full object-cover sm:h-40" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <div id="eh-venues">
            <div id="eh-about">
              <HomeSections events={events} venues={venues} loading={loading} user={user} isStaff={isStaff}
                onOpen={setDetail} onCategory={(c) => { setCat(c); setTab("home"); }} onGo={setTab}
                onSignup={() => goLogin("signup")} onCreate={openCreate} />
            </div>
          </div>

          <footer id="eh-contact" className="border-t border-line">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-mute sm:flex-row sm:px-6">
              <span>© {new Date().getFullYear()} Event Management System</span>
              <div className="flex gap-5">
                <button onClick={() => setTab("home")} className="hover:text-ink">Events</button>
                <button onClick={() => goLogin("signin")} className="hover:text-ink">Sign in</button>
              </div>
            </div>
          </footer>
        </div>
      )}

      <main className={cx("mx-auto max-w-7xl px-4 pb-14 pt-6 sm:px-6", tab === "welcome" && "hidden")}>
        <div className={cx(shell && "lg:flex lg:gap-8")}>
          {shell && <Sidebar tab={tab} onGo={setTab} user={user} isStaff={isStaff} isAdmin={isAdmin} badges={{ bookings: mine.length, pending }} onCreate={openCreate} />}
          <div className="min-w-0 flex-1">
            {tab === "dashboard" && user && (
              <Dashboard user={user} events={events} regs={regs} users={users} pending={pending} loading={loading}
                onOpen={setDetail} onCreate={openCreate} onEdit={openEdit} onGo={setTab} />
            )}

            {/* ===== EXPLORE ===== */}
            {tab === "home" && (
              <div className="space-y-8">
                <section className="space-y-4">
                  <p className="text-sm font-semibold text-brand">{user ? `Welcome back, ${first}` : "Browse and book events"}</p>
                  <div className="relative max-w-2xl">
                    <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
                    <input
                      value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events…"
                      className={cx(inputCls, "!rounded-2xl !bg-surface py-3.5 pl-11 shadow-sm")}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {CATS.map((c) => (
                      <button
                        key={c} onClick={() => setCat(c)}
                        className={cx("rounded-full border px-4 py-1.5 text-sm font-semibold transition",
                          cat === c ? "border-brand bg-brand text-white" : "border-line bg-surface text-mute hover:text-ink")}
                      >{c}</button>
                    ))}
                  </div>
                </section>

                {isStaff && (
                  <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <Stat icon={Calendar} value={events.length} label="Events" />
                    <Stat icon={CheckCircle2} value={events.reduce((a, e) => a + (e.registered_count || 0), 0)} label="Total registrations" />
                    <Stat icon={MapPin} value={venues.length} label="Venues" />
                    {isAdmin ? <Stat icon={Shield} value={pending} label="Pending approvals" />
                      : <Stat icon={Users} value={events.reduce((a, e) => a + Math.max(0, left(e)), 0)} label="Open seats" />}
                  </section>
                )}

                <div className="flex items-end justify-between">
                  <h2 className="font-display text-2xl font-extrabold">Upcoming events</h2>
                  <span className="text-sm text-mute">{filtered.length} found</span>
                </div>

                {loading && !events.length ? (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2].map((i) => <div key={i} className="skeleton h-80 rounded-3xl" />)}
                  </div>
                ) : !filtered.length ? (
                  <Empty icon={Search} title="No events found" text="Try a different keyword or category, or check back soon.">
                    <Btn v="ghost" onClick={() => { setQ(""); setCat("All"); }}>Clear filters</Btn>
                  </Empty>
                ) : (
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((e) => (
                      <article
                        key={e.id} onClick={() => setDetail(e)}
                        className="group flex cursor-pointer flex-col overflow-hidden rounded-3xl border border-line bg-surface transition duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/10"
                      >
                        <Banner e={e} className="h-40" />
                        <div className="flex flex-1 flex-col gap-4 p-5">
                          <div>
                            <h3 className="font-display text-xl font-bold leading-snug transition group-hover:text-brand">{e.title}</h3>
                            <p className="mt-1.5 line-clamp-2 text-sm text-mute">{e.description}</p>
                          </div>
                          <div className="space-y-2">
                            <Meta icon={Clock}>{e.date} · {hm(e.time)}</Meta>
                            <Meta icon={MapPin}>{e.venue_name || "Main Campus Venue"}</Meta>
                          </div>
                          <div className="mt-auto space-y-4">
                            <Seats e={e} />
                            <div className="flex gap-2" onClick={(ev) => ev.stopPropagation()}>{actions(e, true)}</div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ===== AUTH / PROFILE ===== */}
            {tab === "profile" && (user ? (
              <div className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] border border-line bg-surface">
                <div className="dots h-32 bg-gradient-to-br from-blue-700 to-sky-600" />
                <div className="px-6 pb-8 sm:px-8">
                  <div className="-mt-12 mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="flex items-end gap-4">
                      <Avatar u={user} size="h-24 w-24 border-4 border-surface text-4xl" />
                      <div className="pb-1">
                        <h2 className="font-display text-2xl font-extrabold">{user.full_name || user.username}</h2>
                        <p className="text-sm text-mute">@{user.username} · <span className="capitalize">{user.role}</span></p>
                      </div>
                    </div>
                    <Btn v="danger" onClick={logout}><LogOut className="h-4 w-4" />Sign out</Btn>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[[Mail, "Email", user.email], [Phone, "Phone", user.phone], [Building2, "Department", user.department], [GraduationCap, "Batch", user.batch]].map(([I, l, v]) => (
                      <div key={l} className="flex items-center gap-3 rounded-2xl border border-line bg-sunken p-4">
                        <I className="h-5 w-5 text-brand" />
                        <div><p className="text-xs text-mute">{l}</p><p className="text-sm font-semibold">{v || "Not provided"}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-surface lg:grid-cols-5">
                <aside className="dots hidden flex-col justify-between bg-gradient-to-br from-blue-700 to-sky-600 p-10 text-white lg:col-span-2 lg:flex">
                  <div className="flex items-center gap-2.5 font-display text-xl font-extrabold"><Calendar className="h-6 w-6" />EventHub</div>
                  <div>
                    <h2 className="font-display text-4xl font-extrabold leading-tight">Your campus, one calendar.</h2>
                    <ul className="mt-6 space-y-3 text-sm text-indigo-100">
                      <li className="flex gap-3"><Shield className="h-5 w-5 shrink-0" />Verified student & organizer profiles</li>
                      <li className="flex gap-3"><QrCode className="h-5 w-5 shrink-0" />Instant QR entry passes</li>
                      <li className="flex gap-3"><Calendar className="h-5 w-5 shrink-0" />One-click Google Calendar sync</li>
                    </ul>
                  </div>
                </aside>
                <div className="p-6 sm:p-10 lg:col-span-3">
                  <Seg value={authMode} onChange={setAuthMode} items={[["signin", "Sign in"], ["signup", "Sign up"]]} />
                  <h2 className="font-display mt-6 text-3xl font-extrabold">
                    {authMode === "signin" ? "Welcome back" : "Create your account"}
                  </h2>
                  <p className="mb-6 mt-1 text-sm text-mute">
                    {authMode === "signin" ? "Sign in to register for events and access your passes." : "Join to attend events or apply as an organizer."}
                  </p>

                  {authMode === "signin" ? (
                    <form onSubmit={onLogin} className="space-y-4">
                      <Field label="Username" required autoComplete="username" placeholder="Your username" value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} />
                      <Field label="Password" required type="password" autoComplete="current-password" placeholder="••••••••" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
                      <Btn type="submit" disabled={busy} className="w-full py-3">{busy ? "Signing in…" : "Sign in"}</Btn>
                      <div className="flex flex-wrap items-center gap-2 pt-2">
                        <span className="text-xs text-mute">Just looking? Try the demo:</span>
                        <button type="button" onClick={() => startDemo("participant")} className="rounded-full border border-line px-3 py-1 text-xs font-semibold transition hover:bg-sunken">Demo participant</button>
                        <button type="button" onClick={() => startDemo("organizer")} className="rounded-full border border-line px-3 py-1 text-xs font-semibold transition hover:bg-sunken">Demo organizer</button>
                      </div>
                    </form>
                  ) : (
                    <form onSubmit={onRegister} className="grid gap-4 sm:grid-cols-2">
                      <Field label="Full name" required placeholder="e.g. Sayed Obidul" value={reg.full_name} onChange={(e) => setReg({ ...reg, full_name: e.target.value })} />
                      <Field label="Username" required placeholder="Choose a username" value={reg.username} onChange={(e) => setReg({ ...reg, username: e.target.value })} />
                      <Field label="Email" required type="email" placeholder="you@university.edu" value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} />
                      <Field label="Phone" placeholder="+880 1XXX-XXXXXX" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} />
                      <Field label="Department" value={reg.department} onChange={(e) => setReg({ ...reg, department: e.target.value })}
                        options={["CSE", "FMRT", "FES", "MGT", "THM"].map((d) => <option key={d}>{d}</option>)} />
                      <Field label="Batch" placeholder="e.g. 2022-26" value={reg.batch} onChange={(e) => setReg({ ...reg, batch: e.target.value })} />
                      <Field className="sm:col-span-2" label="Password" required type="password" placeholder="At least 4 characters" value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} />
                      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-sunken p-3.5 text-sm sm:col-span-2">
                        <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--brand))]" checked={reg.apply_organizer} onChange={(e) => setReg({ ...reg, apply_organizer: e.target.checked })} />
                        Request organizer privileges (needs admin approval)
                      </label>
                      <Btn type="submit" disabled={busy} className="w-full py-3 sm:col-span-2">{busy ? "Creating account…" : "Create account"}</Btn>
                    </form>
                  )}
                </div>
              </div>
            ))}

            {/* ===== MY PASSES ===== */}
            {tab === "registrations" && user && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl font-extrabold">My bookings</h2>
                  <p className="text-sm text-mute">{mine.length} active registration{mine.length === 1 ? "" : "s"}</p>
                </div>
                {!regs.length ? (
                  <Empty icon={QrCode} title="No passes yet" text="Register for an event and your QR pass will show up here.">
                    <Btn onClick={() => setTab("home")}>Explore events<ArrowRight className="h-4 w-4" /></Btn>
                  </Empty>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {regs.map((r) => {
                      const e = events.find((x) => x.id === r.event) || { id: r.event, title: r.event_title };
                      const on = r.status === "registered";
                      return (
                        <div key={r.id} className="flex overflow-hidden rounded-2xl border border-line bg-surface">
                          <img src={imgOf(e)} alt="" className="hidden w-24 object-cover sm:block" />
                          <div className="flex-1 space-y-3 p-5">
                            <div className="flex items-start justify-between gap-3">
                              <h3 className="font-display text-lg font-bold">{e.title || "Event registration"}</h3>
                              <span className={cx("rounded-full px-2.5 py-1 text-[11px] font-bold capitalize",
                                on ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-sunken text-mute")}>{r.status}</span>
                            </div>
                            <Meta icon={Clock}>{e.date} · {hm(e.time)}</Meta>
                            <Meta icon={MapPin}>{e.venue_name || "Campus"}</Meta>
                            <div className="flex flex-wrap gap-2 pt-1">
                              <Btn className="!px-3 !py-2" disabled={!on} onClick={() => setPass(e)}><QrCode className="h-4 w-4" />QR pass</Btn>
                              <Btn v="ghost" className="!px-3 !py-2" onClick={() => gcal(e)}><Calendar className="h-4 w-4" />Calendar</Btn>
                              {on && <Btn v="danger" className="!px-3 !py-2" onClick={() => eventAction(e.id ?? r.event, "cancel")}>Cancel</Btn>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ===== VENUES ===== */}
            {tab === "venues" && isStaff && (
              <div className="space-y-6">
                <h2 className="font-display text-3xl font-extrabold">Venues</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {venues.map((v) => {
                    const n = events.filter((e) => e.venue === v.id).length;
                    return (
                      <div key={v.id} className="rounded-3xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
                        <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand"><MapPin className="h-5 w-5" /></div>
                        <h4 className="font-display text-lg font-bold">{v.name}</h4>
                        <p className="text-sm text-mute">{v.location}</p>
                        <div className="mt-4 flex justify-between border-t border-line pt-3 text-xs font-semibold">
                          <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-brand" />{v.capacity} seats</span>
                          <span className="text-mute">{n} event{n === 1 ? "" : "s"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===== ADMIN ===== */}
            {tab === "users" && isAdmin && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-3xl font-extrabold">Members</h2>
                  <p className="text-sm text-mute">{users.length} total · {pending} awaiting organizer approval</p>
                  <Btn v="ghost" className="mt-3" onClick={() => window.open(`${API_BASE}/admin/`, "_blank", "noopener")}>
                    <Shield className="h-4 w-4" />Open Django admin panel
                  </Btn>
                </div>
                <div className="overflow-x-auto rounded-3xl border border-line bg-surface">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line bg-sunken text-xs uppercase tracking-wide text-mute">
                      <tr>{["Member", "Contact", "Dept · Batch", "Role", ""].map((h) => <th key={h} className="p-4 font-semibold">{h}</th>)}</tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {users.map((u) => (
                        <tr key={u.id} className="transition hover:bg-sunken/60">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <Avatar u={u} />
                              <div><div className="font-semibold">{u.full_name || u.username}</div><div className="text-xs text-mute">@{u.username}</div></div>
                            </div>
                          </td>
                          <td className="p-4 text-mute"><div>{u.email || "—"}</div><div className="text-xs">{u.phone || "—"}</div></td>
                          <td className="p-4 text-mute">{u.department} · {u.batch}</td>
                          <td className="p-4">
                            <span className={cx("rounded-full px-2.5 py-1 text-[11px] font-bold capitalize",
                              u.role === "admin" ? "bg-purple-500/10 text-purple-500" : u.role === "organizer" ? "bg-brand/10 text-brand" : "bg-sunken text-mute")}>{u.role}</span>
                          </td>
                          <td className="p-4">
                            <div className="flex justify-end gap-2">
                              {u.requested_role === "organizer" && u.role !== "organizer" && (
                                <>
                                  <Btn className="!px-3 !py-1.5" onClick={() => setRole(u.id, true)}>Approve</Btn>
                                  <Btn v="ghost" className="!px-3 !py-1.5" onClick={() => setRole(u.id, false)}>Decline</Btn>
                                </>
                              )}
                              {u.id !== user.id && <Btn v="danger" className="!px-3 !py-1.5" onClick={() => removeUser(u)}>Remove</Btn>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Event detail drawer */}
      {detail && (
        <Modal side onClose={() => setDetail(null)}>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface/90 px-6 py-3 backdrop-blur">
            <span className="text-sm font-semibold">Event details</span>
            <CloseBtn onClick={() => setDetail(null)} />
          </div>
          <Banner e={detail} className="h-48" />
          <div className="space-y-6 p-6">
            <div>
              <h2 className="font-display text-3xl font-extrabold leading-tight">{detail.title}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-mute">{detail.description || "No description provided."}</p>
            </div>
            <div className="space-y-3 rounded-2xl border border-line bg-sunken p-4">
              <Meta icon={Clock}>{detail.date} at {hm(detail.time)}</Meta>
              <Meta icon={MapPin}>{detail.venue_name || "Main Campus Venue"}{venueOf(detail)?.location ? ` · ${venueOf(detail).location}` : ""}</Meta>
              <Meta icon={Calendar}>Registration closes {detail.registration_deadline || "—"}</Meta>
              <Meta icon={Sparkles}>Registration fee: {fee(detail)}</Meta>
              <Meta icon={Users}>Capacity {detail.capacity}</Meta>
            </div>
            <Seats e={detail} />
            <div className="flex gap-2">{actions(detail, true)}</div>
            <div className="grid grid-cols-2 gap-2">
              <Btn v="ghost" onClick={() => gcal(detail)}><Calendar className="h-4 w-4" />Add to calendar</Btn>
              <Btn v="ghost" onClick={() => setQr(detail)}><QrCode className="h-4 w-4" />Share QR</Btn>
            </div>
            {canManage(detail) && (
              <div className="space-y-4 border-t border-line pt-5">
                <div className="grid grid-cols-2 gap-2">
                  <Btn v="ghost" onClick={() => openEdit(detail)}>Edit event</Btn>
                  <Btn v="danger" onClick={() => deleteEvent(detail)}>Delete event</Btn>
                </div>
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mute">Participants ({detail.participants?.length || 0})</p>
                  <ul className="divide-y divide-line rounded-2xl border border-line text-sm">
                    {(detail.participants || []).map((p) => (
                      <li key={p.id} className="flex justify-between gap-3 px-4 py-2.5">
                        <span className="font-medium">{p.username}</span><span className="truncate text-mute">{p.email || p.registered_at}</span>
                      </li>
                    ))}
                    {!detail.participants?.length && <li className="px-4 py-3 text-mute">No registrations yet.</li>}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Share QR */}
      {qr && (
        <Modal onClose={() => setQr(null)}>
          <div className="space-y-4 p-6 text-center">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-brand">Share event</span><CloseBtn onClick={() => setQr(null)} />
            </div>
            <h4 className="font-display text-xl font-bold">{qr.title}</h4>
            <div className="mx-auto w-fit rounded-2xl bg-white p-4 shadow-inner">
              <img alt="Event QR" className="h-44 w-44"
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(`${window.location.origin}/?event=${qr.id}`)}`} />
            </div>
            <p className="text-xs text-mute">Scan to view event details. Sign-in is required to register.</p>
            <Btn v="ghost" className="w-full" onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/?event=${qr.id}`); notify("success", "Link copied."); }}>Copy link</Btn>
          </div>
        </Modal>
      )}

      {/* Ticket */}
      {pass && user && (
        <Modal onClose={() => setPass(null)} panel="max-w-xs">
          <div className="p-6 text-white" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.78)),url(${imgOf(pass)})`, backgroundSize: "cover", backgroundPosition: "center" }}>
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5"><Check className="h-4 w-4" />Verified pass</span>
              <button onClick={() => setPass(null)} aria-label="Close"><X className="h-4 w-4" /></button>
            </div>
            <h4 className="font-display mt-5 text-2xl font-extrabold leading-tight">{pass.title}</h4>
            <p className="mt-1 text-sm text-white/80">{pass.date} · {hm(pass.time)}</p>
          </div>
          <div className="relative border-t-2 border-dashed border-line px-6 pb-6 pt-8 text-center">
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-black/55" />
            <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-black/55" />
            <div className="mx-auto w-fit rounded-2xl bg-white p-3">
              <img alt="Ticket QR" className="h-36 w-36"
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(`PASS:${pass.id}:${user.username}`)}`} />
            </div>
            <p className="mt-4 font-mono text-xs tracking-wider text-mute">PASS #{pass.id}-{(user.username || "").toUpperCase()}</p>
            <p className="mt-1 text-sm font-semibold">{user.full_name || user.username}</p>
          </div>
        </Modal>
      )}

      {/* Create / edit event */}
      {creating && <EventForm key={editing?.id ?? "new"} editing={editing} venues={venues} busy={busy} onClose={closeForm} onSubmit={saveEvent} />}
    </div>
  );
}
