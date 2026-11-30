# EventHub first-screen redesign

This adds only the landing-page first screen. It does not replace event browsing, authentication, the dashboard, or the sections below the fold.

## Add the files

Copy `EventHubHero.jsx` and `EventHubHero.css` into the same source folder. The component uses `lucide-react`, which is already used by the EventHub project.

## Mount it in your current landing-page branch

Import it:

```jsx
import EventHubHero from "./EventHubHero";
```

Then replace only the current public header + hero section with:

```jsx
<EventHubHero
  onBrowseEvents={() => setTab("home")}
  onSignIn={() => goToLogin("signin")}
  onToggleTheme={() => setDark((current) => !current)}
  darkMode={dark}
  searchValue={search}
  onSearchChange={setSearch}
  eventsCount={events.length}
  studentsCount={studentsCount}
  venuesCount={venues.length}
/>
```

Use the equivalent state and callback names from your current `EventHub.jsx` if they differ. If you do not currently have a `studentsCount` value, pass a real aggregate from your backend or temporarily omit that prop (the component's visual default is `10K+`).

The section links look for IDs `eh-venues`, `eh-about`, and `eh-contact`; add those IDs to the corresponding existing sections, or change the IDs in the component to match your homepage anchors. The Watch Intro link targets `#how-it-works` unless you provide an `onWatchIntro` callback.

The photo URLs are sample Unsplash images. Replace them with your own approved local assets when ready.
