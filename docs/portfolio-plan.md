# Portfolio Plan — The Little Engineering Studio 💜

Status as of 2026-12-08: the room is furnished and live at https://little-engineering-studio.vercel.app. The monitor, pinboard notes and books are clickable, but their content is still placeholder.

**Goal:** turn the room into an interactive portfolio where every object means something. Visitors must never have to solve a puzzle to reach the experience. Every object has an equivalent in the HTML navigation, so the 3D room is a way in, not a gate.

**Ground rule:** build on the current room, don't redesign it. Add new furniture only after we've seen how the interactions feel.

---

## 1. Stations: object → content

| Object | Content | Priority | State |
|---|---|---|---|
| **Monitor** | **Selected work**: featured projects with case studies (problem, architecture, decisions, results). The main destination. | 1 | Clickable, placeholder panel |
| **Receipt** (on the desk) | **Asset credits**: every model, its artist, source link, license and what was changed. | 1 (first to build) | ✅ Phase 0 |
| **Pinboard** | **About me**: career milestones, experience, values, the story behind the work. | 2 | Clickable, placeholder notes |
| **Bookshelf** | **How I think**: one book per engineering topic (architecture, design systems, state management, testing, technical decisions). | 2 | Clickable, placeholder books |
| **Laptop** | **Toolbox**: technologies, tools and practices, grouped by purpose, not a wall of logos. | 3 | — |
| **Hanging chair** | **Personal corner**: hobbies, interests, life outside engineering. | 3 | — |
| **Desk lamp** | **Day / night toggle.** A delight, never required for navigation. | 4 | — |

Changes from the first draft:

- **Receipt on the desk.** A receipt model with its own print drawn in code ("The Little Engineering Studio… credits inside"). The notepad stays as decoration.
- **No credits footer.** The receipt replaces it. The CC BY / BY-SA licenses need visible attribution even when WebGL fails, so the HTML "Credits" button (later the nav bar) opens the same panel.
- **No overlaps between stations.** Today the pinboard has an "Off the clock" note (belongs to the hanging chair) and a "Say hi" note (belongs to contact). The pinboard becomes career-only, so each topic has one home.
- **Contact doesn't wait for the phone.** Contact is the point of a portfolio, so it goes in the nav bar now (email, LinkedIn, GitHub). The phone is added later as a fun 3D shortcut to it.
- **The lamp toggle is bigger than it looks.** Daytime also changes the window: day sky instead of the moon, sunlight instead of moonlight, shadows re-tuned. That's why it's planned late.

## 2. Additional objects

Keep additions minimal.

| Object | Purpose | Priority |
|---|---|---|
| Telephone | Shortcut to contact | Medium |
| Polaroid on the pinboard or shelf | Personal storytelling | Low |
| Coffee mug (already on the desk) | Steam or easter egg, no new model | Low |
| Cat figurine | Purely decorative interaction | Low |

## 3. Discoverability and accessibility

Missing from the first draft. Every station must be reachable in three ways:

- **Mouse:** hover shows a pointer, a subtle lift or glow, and a small label with the station name. A one-time hint on the first visit.
- **Touch:** no hover exists, so add a "show hotspots" toggle that pins small labelled markers on each station.
- **Keyboard and screen readers:** the nav bar lists every station. Panels move focus to their heading; Esc and "Back to the studio" return focus to the trigger. *(Already works for monitor, pinboard, bookshelf.)*
- **Deep links:** each station gets a URL hash (`#work`, `#about`, `#credits`…). Links can be shared, and the browser back button closes a panel.
- `prefers-reduced-motion`: camera cuts instead of flying. *(Already works.)*

## 4. UX and visual fixes

Do these before adding objects: they decide the first impression.

- **Heading readability:** ✅ sheer dark-plum curtains across the window (`Curtains.tsx`, `LAYOUT.window.curtains`) calm the window behind the white text. Re-check after the camera change.
- **Camera framing:** try a slightly lower angle so the desk and monitor dominate; the window and hanging chair support them.
- **Navigation bar:** a conventional nav (Work, About, How I think, Toolbox, Contact, Credits) next to the 3D paths.
- **Mobile:** recompose the camera for portrait instead of shrinking the desktop view. Panels become bottom sheets. *(Partly done: every view has a `narrow` pose.)*

## 5. Architecture

Today each station is wired by hand in `Studio.tsx` (view state, panel, nav button). Before adding the fourth station, move to a **station registry**: one entry per station holding id, label, camera view, panel component, hash and nav entry. Adding a station then means adding data and content, not more wiring.

## 6. Phases

| Phase | Scope | Needs from Selene |
|---|---|---|
| **0** | ✅ Receipt → credits: click zooms to the receipt, panel lists credits. Footer removed; HTML "Credits" button opens the same panel. | — |
| **1** | Station registry, URL hashes, nav bar with Contact. Move "Off the clock" and "Say hi" off the pinboard. | Contact links |
| **2** | UX fixes: heading readability, camera angle, mobile composition. | Review screenshots |
| **3** | Monitor → selected work: project list plus case-study pages (semantic HTML, linkable). | 2–3 projects with real copy |
| **4** | Pinboard and bookshelf real content. | Milestones, topics, book picks |
| **5** | Laptop → toolbox. | Tool list, grouped |
| **6** | Hanging chair → personal corner. | Personal copy, maybe photos |
| **7** | Discoverability: hover labels, first-visit hint, touch hotspots. | — |
| **8** | Desk lamp day/night toggle. | — |
| **9** | Extras: phone, polaroid, mug steam, cat. | Pick which |

**Content is the real bottleneck.** The 3D work in phases 3–6 is small; each one waits on copy. Start writing the selected-work case studies now, in parallel with phases 1–2.

## 7. Constraints

- Every new model needs a `credit` in `lib/assets.ts` (feeds the receipt credits). CC BY-NC is rejected (`asset-criteria.md`).
- Triangle budget about 10k per prop; simplify offline (`gltf-transform weld` + `simplify`).
- `frameloop="demand"`: every animation or hover change calls `invalidate()`.
- Deploy only when asked. GitHub auto-deploy isn't connected yet.
