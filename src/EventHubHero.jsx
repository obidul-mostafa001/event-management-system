import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Landmark,
  Menu,
  Moon,
  Play,
  QrCode,
  Search,
  Sun,
  Users,
  X,
} from "lucide-react";
import "./EventHubHero.css";

const HERO_PHOTOS = {
  concert:
    "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=900&q=88",
  hackathon:
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=88",
  campus:
    "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1100&q=88",
  auditorium:
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=88",
  cultural:
    "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=900&q=88",
};

/**
 * First-screen-only EventHub landing hero.
 * Wire the callbacks and live counts to your existing EventHub state.
 */
export default function EventHubHero({
  onBrowseEvents = () => {},
  onSignIn = () => {},
  onWatchIntro,
  onToggleTheme = () => {},
  darkMode = true,
  searchValue = "",
  onSearchChange = () => {},
  eventsCount = "500+", // Replace these visual defaults with real backend counts.
  studentsCount = "10K+",
  venuesCount = "20+",
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const goToSection = (id) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const browse = () => {
    setMobileMenuOpen(false);
    onBrowseEvents(searchValue);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    browse();
  };

  return (
    <section className="eh-landing" aria-label="EventHub campus events">
      <div className="eh-bg-glow eh-bg-glow-left" />
      <div className="eh-bg-glow eh-bg-glow-right" />

      <header className="eh-navbar-wrap">
        <div className="eh-navbar">
          <button className="eh-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="EventHub home">
            <span className="eh-brand-icon"><CalendarDays size={25} strokeWidth={2.4} /></span>
            <span>EventHub</span>
          </button>

          <nav className={`eh-nav-links ${mobileMenuOpen ? "is-open" : ""}`} aria-label="Main navigation">
            <button onClick={browse}>Events</button>
            <button onClick={() => goToSection("eh-venues")}>Venues</button>
            <button onClick={() => goToSection("eh-about")}>About</button>
            <button onClick={() => goToSection("eh-contact")}>Contact</button>
          </nav>

          <div className="eh-nav-actions">
            <form className="eh-search" onSubmit={handleSearch} role="search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={searchValue}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search events..."
                aria-label="Search events"
              />
            </form>
            <button className="eh-icon-button" onClick={onToggleTheme} aria-label={darkMode ? "Switch to light theme" : "Switch to dark theme"}>
              {darkMode ? <Moon size={21} /> : <Sun size={21} />}
            </button>
            <button className="eh-signin" onClick={onSignIn}>Sign In</button>
            <button className="eh-menu-button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}>
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>

      <div className="eh-hero-inner">
        <div className="eh-hero-copy">
          <div className="eh-eyebrow"><span>🎉</span> Campus Event Management</div>
          <h1>
            Campus events
            <span className="eh-gradient-title">made effortless</span>
          </h1>
          <p className="eh-hero-description">
            From workshops and hackathons to cultural nights and career fairs,
            discover what’s on, register in one tap and walk in with a QR pass.
          </p>

          <div className="eh-hero-ctas">
            <button className="eh-primary-cta" onClick={browse}>Browse Events <ArrowRight size={19} /></button>
            {onWatchIntro ? (
              <button className="eh-video-cta" onClick={onWatchIntro}><span><Play size={17} fill="currentColor" /></span> Watch Intro</button>
            ) : (
              <a className="eh-video-cta" href="#how-it-works"><span><Play size={17} fill="currentColor" /></span> Watch Intro</a>
            )}
          </div>

          <div className="eh-stats" aria-label="EventHub community statistics">
            <div className="eh-stat-item">
              <span className="eh-stat-icon"><CalendarDays size={25} /></span>
              <span className="eh-stat-copy"><strong>{eventsCount}</strong><small>Events</small></span>
            </div>
            <div className="eh-stat-item">
              <span className="eh-stat-icon"><Users size={27} /></span>
              <span className="eh-stat-copy"><strong>{studentsCount}</strong><small>Students</small></span>
            </div>
            <div className="eh-stat-item">
              <span className="eh-stat-icon"><Landmark size={27} /></span>
              <span className="eh-stat-copy"><strong>{venuesCount}</strong><small>Venues</small></span>
            </div>
          </div>
        </div>

        <div className="eh-hero-art" aria-label="Photos of campus events">
          <div className="eh-orbit eh-orbit-one" />
          <div className="eh-orbit eh-orbit-two" />
          <span className="eh-orbit-dot eh-dot-one" />
          <span className="eh-orbit-dot eh-dot-two" />
          <span className="eh-orbit-dot eh-dot-three" />

          <figure className="eh-photo eh-photo-concert"><img src={HERO_PHOTOS.concert} alt="Students enjoying a campus concert" /></figure>
          <figure className="eh-photo eh-photo-hackathon"><img src={HERO_PHOTOS.hackathon} alt="Students collaborating at a technology event" /></figure>
          <figure className="eh-photo eh-photo-campus"><img src={HERO_PHOTOS.campus} alt="University campus building surrounded by trees" /></figure>
          <figure className="eh-photo eh-photo-auditorium"><img src={HERO_PHOTOS.auditorium} alt="Audience attending a university presentation" /></figure>
          <figure className="eh-photo eh-photo-cultural"><img src={HERO_PHOTOS.cultural} alt="Performers on stage at a cultural event" /></figure>

          <div className="eh-floating-card eh-register-card">
            <span className="eh-floating-icon eh-check-icon"><Check size={18} strokeWidth={3} /></span>
            <strong>Register in One Tap</strong>
          </div>
          <div className="eh-floating-card eh-qr-card">
            <span className="eh-floating-icon"><QrCode size={22} /></span>
            <strong>Get Your QR Pass</strong>
          </div>
        </div>
      </div>
      <div className="eh-bottom-wave" />
    </section>
  );
}
