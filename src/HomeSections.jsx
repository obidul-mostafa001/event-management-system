import { ArrowRight, Calendar, Check, MapPin, Users } from "lucide-react";
import { assetOf } from "./imageAssets";
import { Btn, EventImg, EventTile, SectionHead, STEPS, FEATURES, IMG, today, imgOf, fee } from "./ui";

const CATS4 = ["Workshop", "Competition", "Cultural", "Career"];
const Section = ({ children, className = "" }) => <section className={`mx-auto max-w-7xl px-4 py-16 sm:px-6 ${className}`}>{children}</section>;
const Soon = ({ text }) => <p className="rounded-3xl border border-dashed border-line px-6 py-12 text-center text-sm text-mute">{text}</p>;

export default function HomeSections({ events, venues, loading, user, isStaff, onOpen, onCategory, onGo, onSignup, onCreate }) {
  const upcoming = events.filter((e) => (e.date || "") >= today()).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const byFill = (list) => [...list].sort((a, b) => (b.registered_count || 0) - (a.registered_count || 0));
  const featured = byFill(upcoming).slice(0, 3);
  const popular = byFill(events).slice(0, 5);
  const byVenue = venues.map((v) => ({ v, list: upcoming.filter((e) => e.venue === v.id) })).filter((x) => x.list.length).slice(0, 4);
  const collage = [0, 1, 2].map((i) => (events[i] ? imgOf(events[i]) : assetOf(["workshop", "cultural", "career"][i])));
  const skeleton = loading && !events.length;

  return (
    <>
      {/* Featured events */}
      <Section>
        <SectionHead kicker="Featured events" title="Hot right now" text="The upcoming events people are signing up for the most." />
        {skeleton ? <div className="grid gap-5 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-96 rounded-3xl" />)}</div>
          : featured.length ? (
            <div className="grid gap-5 md:grid-cols-3">
              {featured.map((e) => (
                <article key={e.id} onClick={() => onOpen(e)} className="group relative h-96 cursor-pointer overflow-hidden rounded-3xl bg-sunken">
                  <EventImg e={e} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 space-y-2 p-6 text-white">
                    <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">{e.category}</span>
                    <h3 className="font-display text-2xl font-extrabold leading-tight">{e.title}</h3>
                    <p className="flex items-center gap-2 text-sm text-white/80"><Calendar className="h-4 w-4" />{e.date} · {e.venue_name}</p>
                    <div className="flex items-center justify-between pt-2 text-sm font-semibold"><span>{fee(e)}</span><span className="flex items-center gap-1 text-accent">View details<ArrowRight className="h-4 w-4" /></span></div>
                  </div>
                </article>
              ))}
            </div>
          ) : <Soon text="No upcoming events yet. Check back soon." />}
      </Section>

      {/* Upcoming events */}
      <section className="border-y border-line bg-sunken">
        <Section>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-3">
            <div><p className="text-sm font-semibold text-brand">Upcoming events</p><h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Mark your calendar</h2></div>
            <button onClick={() => onGo("home")} className="flex items-center gap-1 text-sm font-semibold text-brand">See all events<ArrowRight className="h-4 w-4" /></button>
          </div>
          {upcoming.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{upcoming.slice(0, 6).map((e) => <EventTile key={e.id} e={e} onOpen={onOpen} />)}</div>
            : <Soon text="Nothing scheduled yet." />}
        </Section>
      </section>

      {/* Popular events */}
      <Section>
        <SectionHead kicker="Popular events" title="Most registered" />
        {popular.length ? (
          <ol className="mx-auto max-w-3xl space-y-3">
            {popular.map((e, i) => (
              <li key={e.id} onClick={() => onOpen(e)} className="flex cursor-pointer items-center gap-4 rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-0.5 hover:shadow-lg">
                <span className="font-display w-8 text-center text-2xl font-extrabold text-brand/40">{i + 1}</span>
                <EventImg e={e} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{e.title}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunken"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, ((e.registered_count || 0) / (e.capacity || 1)) * 100)}%` }} /></div>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold"><Users className="h-4 w-4 text-brand" />{e.registered_count || 0}</span>
              </li>
            ))}
          </ol>
        ) : <Soon text="Popular events will show up once people start registering." />}
      </Section>

      {/* Categories */}
      <section className="border-y border-line bg-sunken">
        <Section>
          <SectionHead kicker="Explore by category" title="Find your kind of event" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATS4.map((c) => {
              const n = events.filter((e) => e.category === c).length;
              return (
                <button key={c} onClick={() => onCategory(c)} className="group relative h-52 overflow-hidden rounded-3xl text-left">
                  <img src={assetOf(IMG[c])} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                  <div className="absolute bottom-4 left-4 text-white"><p className="font-display text-xl font-extrabold">{c}</p><p className="text-xs text-white/80">{n} event{n === 1 ? "" : "s"}</p></div>
                </button>
              );
            })}
          </div>
        </Section>
      </section>

      {/* How it works */}
      <Section>
        <SectionHead kicker="How EventHub works" title="From sign-up to front row in three steps" />
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map(([I, t, d], i) => (
            <div key={t} className="relative rounded-3xl border border-line bg-surface p-6">
              <span className="font-display absolute right-6 top-4 text-5xl font-extrabold text-brand/10">{i + 1}</span>
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/25"><I className="h-6 w-6" /></div>
              <h3 className="font-display text-lg font-bold">{t}</h3><p className="mt-2 text-sm text-mute">{d}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Why choose */}
      <section className="border-y border-line bg-sunken">
        <Section>
          <SectionHead kicker="Why choose EventHub" title="Everything an event needs, in one place" text="No more spreadsheets, paper lists or group-chat chaos." />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([I, t, d]) => (
              <div key={t} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand"><I className="h-5 w-5" /></div>
                <div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-mute">{d}</p></div>
              </div>
            ))}
          </div>
        </Section>
      </section>

      {/* Happening around you */}
      <Section>
        <SectionHead kicker="Events happening around you" title="Right on campus" text="Upcoming events at each venue." />
        {byVenue.length ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {byVenue.map(({ v, list }) => (
              <article key={v.id} onClick={() => onOpen(list[0])} className="group relative h-64 cursor-pointer overflow-hidden rounded-3xl bg-sunken">
                <EventImg e={list[0]} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <p className="flex items-center gap-2 font-display text-xl font-extrabold"><MapPin className="h-5 w-5 text-accent" />{v.name}</p>
                  <p className="text-sm text-white/70">{v.location}</p>
                  <p className="mt-2 text-sm">{list.length} upcoming · Next: <b>{list[0].title}</b> on {list[0].date}</p>
                </div>
              </article>
            ))}
          </div>
        ) : <Soon text="Venue schedules will appear here once events are published." />}
      </Section>

      {/* Become an organizer */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 to-sky-600 p-8 text-white sm:p-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold text-sky-100">Become an event organizer</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold sm:text-4xl">Host events people remember</h2>
            <ul className="mt-6 space-y-3 text-sm text-white/90">
              {["Publish events with your own cover image", "Set capacity, deadline and registration fee", "See every participant as they register"].map((x) => (
                <li key={x} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{x}</li>
              ))}
            </ul>
            <div className="mt-8">
              {isStaff ? <Btn v="accent" onClick={onCreate}>Host an event</Btn>
                : user ? <Btn v="accent" onClick={() => onGo("dashboard")}>Go to my dashboard</Btn>
                : <Btn v="accent" onClick={onSignup}>Register as an organizer</Btn>}
            </div>
          </div>
          <div className="relative mx-auto h-64 w-full max-w-md sm:h-72">
            {collage.map((src, i) => (
              <img key={i} src={src} alt="" loading="lazy" onError={(ev) => { ev.currentTarget.onerror = null; ev.currentTarget.src = "/general.svg"; }}
                className="absolute aspect-square w-44 rounded-3xl border-4 border-white/20 object-cover shadow-2xl sm:w-52"
                style={{ left: `${i * 26}%`, top: `${[6, 22, 0][i]}%`, transform: `rotate(${[-8, 4, 10][i]}deg)`, zIndex: i }} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
