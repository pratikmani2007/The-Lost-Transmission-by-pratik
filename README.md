# THE LAST TRANSMISSION

> *"Somewhere beyond the last known signal, a station continues to broadcast."*

## 1. Introduction

**THE LAST TRANSMISSION** is an atmospheric, mobile-first interactive web experience built around a forgotten shortwave radio station stranded on a fog-bound ridge. It combines subtle horror-inspired storytelling on its valid homepage (`HTTP 200`) with a genuinely functional custom `HTTP 404` experience featuring an analog shortwave radio receiver, dynamic URL recognition, procedural Web Audio soundscapes, three-language localization, hidden signal fragments, a secret chaotic sixth frequency, and an endless-running escape mini-game hidden further down the ridge.

---

## 2. Project Overview

Most modern single-page applications accidentally return `HTTP 200 OK` even for broken or nonexistent URLs because of catch-all SPA rewrites. **THE LAST TRANSMISSION** turns a real `HTTP 404 Not Found` response into the heart of an interactive narrative:

- Visiting `/` serves the genuine homepage (`200 OK`) and introduces the mystery of Relay Outpost 09.
- Visiting any nonexistent URL (such as `/random-station-92841`, `/lost-frequency`, or `/some/nonexistent/page`) returns a genuine **`404 Not Found`** response while keeping the requested URL in the address bar and intercepting the visitor inside the abandoned radio station.

---

## 3. The Concept Behind the Abandoned Radio Station

Constructed in 1974 as a remote coastal relay, Station 09 was evacuated in a single night without an official shutdown order. Although power lines were severed decades ago, the crooked rusted tower above the fog continues drawing current and answering unmapped addresses. Visitors who stray off charted paths are picked up by the old MK-IV shortwave cabinet, where five continuous bands still cycle—and five scattered signal fragments conceal a sixth, forbidden override.

---

## 4. Main Features

- **Genuine HTTP 200 Homepage & HTTP 404 Experience** (Vercel static `dist/404.html` + Vite dev/preview 404 middleware)
- **Interactive Vintage Shortwave Radio** with 5 distinct continuous procedural Web Audio frequencies
- **Dynamic URL Recognition** that safely decodes and displays arbitrary nonexistent URL paths
- **Three-Language Support**: English, हिन्दी (Hindi), and ଓଡ଼ିଆ (Odia) with persistent local storage
- **Interactive Following Fireflies** on Canvas 2D with organic motion, smooth cursor/touch attraction, and reduced-motion support
- **Subtle Glowing Eyes Near the Tower** on the 404 scene (atmospheric blinking detail, never a jumpscare)
- **5 Hidden Signal Fragments** embedded across the 404 landscape with local progress persistence
- **6th Secret Chaotic Frequency (`00.0 MHz`)** unlocked via fragment recovery, featuring controlled 10-second audio/visual interference
- **Real Navigation Controls**: *Return to the Station* (`/`, HTTP 200) and *Get Lost Further* (random nonexistent path, HTTP 404)
- **Hidden Endless-Running Mini-Game (`ESCAPE THE STATION`)** integrated directly into the lower 404 ridge
- **Mobile-First Responsive Architecture** engineered for 320px phones through desktop widescreens

---

## 5. Homepage and Custom 404 Experience

- **Homepage (`/`)**: Opens with a midnight-navy atmospheric hero section and unfolds the station's history across three scroll-revealed chapters (*01. The Outpost*, *02. The Silence*, *03. The Broadcast*) before inviting the visitor to drift into an unmapped frequency.
- **Custom 404 Experience (`/*`)**: Presents a large `404` readout, the localized explanation directly below `404` and above the receiver, the central vintage shortwave console, hidden signal clues across the ridge, navigation controls, and the hidden escape mini-game below.

---

## 6. Genuine HTTP 200 and HTTP 404 Architecture

### Why Genuine HTTP Status Codes Matter

Returning `HTTP 200` for nonexistent URLs causes search engines to index soft-404 pages, breaks automated link checkers, and violates standard web semantics. **THE LAST TRANSMISSION** guarantees real status codes without needing a custom backend database or server:

1. Vite builds the production bundle into `dist/` using root-relative asset paths (`base: '/'`) so JavaScript, CSS, and local image assets resolve properly from deeply nested 404 paths such as `/some/nonexistent/page`.
2. Immediately after `vite build`, `package.json` executes the Node.js post-build script **`scripts/generate-404.mjs`**:
   - Reads `dist/index.html`.
   - Ensures all asset links remain root-relative.
   - Injects `data-route-mode="404"` on `<html>` and `<meta name="robots" content="noindex, nofollow" />`.
   - Writes **`dist/404.html`**.
3. `vercel.json` intentionally omits any catch-all SPA rewrite rule. Vercel therefore natively serves:
   - `dist/index.html` with **`HTTP 200 OK`** for `/`.
   - `dist/404.html` with **`HTTP 404 Not Found`** for every nonexistent route while preserving the requested URL in the address bar.
4. During local development (`npm run dev`) and local preview (`npm run preview`), a lightweight Vite middleware plugin in `vite.config.ts` mirrors this exact behavior so nonexistent routes genuinely return `HTTP 404` locally as well.

---

## 7. Dynamic URL Recognition

When on a nonexistent path, `src/utils/urlFormatter.ts` reads `window.location.pathname` dynamically (never from a hardcoded preset list):

- Strips leading and trailing slashes.
- Safely decodes percent-encoded segments without throwing on malformed sequences (e.g., `%ZZ` or truncated UTF-8).
- Converts hyphens (`-`), underscores (`_`), and plus signs (`+`) into readable spaces.
- Formats nested paths cleanly (e.g., `/sector-7/lost-frequency-92841` → `SECTOR 7 / LOST FREQUENCY 92841`).
- Truncates excessively long paths gracefully while preserving the full decoded label on tooltip inspection.
- Renders strictly via React text nodes (never raw HTML injection).
- Keeps the displayed URL untranslated across language switches.

---

## 8. Three-Language Support

A compact, touch-friendly language selector in the top bar switches seamlessly between:

1. **English** (default)
2. **हिन्दी** (Hindi)
3. **ଓଡ଼ିଆ** (Odia)

Every user-facing string—including the 404 explanation, homepage chapters, radio labels, channel broadcasts, discovery messages, final transmission, game prompts, and retry controls—updates immediately. The selected language is saved locally in `localStorage` and restored on subsequent visits.

---

## 9. Radio Frequencies and Audio System

All audio is generated procedurally in real time using the **Web Audio API** (`src/audio/RadioAudioEngine.ts`) with zero third-party audio dependencies:

- **Ambient Layer**: Subtle windswept ridge ambience.
- **Five Distinct Continuous Channels**:
  1. **64.2 MHz — The Hollow Carrier**: Resonant sub-harmonic wind drone.
  2. **79.8 MHz — Ghost Beacon**: Muffled shortwave telegraph pulses repeating `4-0-4`.
  3. **93.5 MHz — Numbers Broadcast**: Haunting lo-fi interval chimes through a vintage bandpass filter.
  4. **101.7 MHz — Night Ionosphere**: Sweeping atmospheric whistler waves and static drift.
  5. **108.4 MHz — Empty Broadcast Room**: Analog 60Hz/120Hz transformer hum paired with a slow mechanical relay tick.
- **Sound Effects**: Tuning switch click and static sweep on channel changes, discovery chime, final transmission chord, and mini-game jump/collision SFX.
- **Autoplay & Cleanup**: Audio unlocks only after user interaction; global Mute silences every layer (including mini-game audio); previous channel oscillators and timers are cleanly torn down on switch and unmount to prevent overlapping loops.

---

## 10. Hidden Signal Fragments

Five subtle crimson glint markers are tucked across the 404 environment (upper tower horizon, receiver chassis, buried conduit, mist horizon, and lower bunker ridge). Each target is at least `44 × 44px` for effortless touch discovery without relying on hover:

- Tapping a marker plays a discovery sound, logs its fragment message in the selected language, and prevents duplicate collection.
- Progress (`0 / 5` → `5 / 5`) is persisted locally in `localStorage`.
- Recovering all 5 fragments unlocks the **Final Recovered Transmission** and activates access to the sixth secret frequency.

---

## 11. Sixth Secret Frequency

Once all 5 fragments are recovered, the **Forbidden Override (`00.0 MHz`)** becomes available on the receiver and in the recovered transmission panel:

- Triggers a distorted, unstable procedural shortwave transmission with controlled visual scanline drift and frequency scrambling (strictly non-strobing).
- Runs for **10 seconds** with a visible countdown, then cleanly stops all distortion nodes and returns the receiver to its regular channel.

---

## 12. Endless-Running Mini-Game (`ESCAPE THE STATION`)

Scrolling further down the 404 page reveals a glowing pixel-art **Lost Signal Creature** waiting on the dark ridge beside the prompt **`TAP TO ESCAPE THE STATION`**:

- Remains completely idle until the visitor intentionally taps or clicks to start.
- Runs endlessly across the abandoned station landscape over 5 dynamically generated station hazards: fallen transmission antennas, broken shortwave stacks, live electrical spark arcs, twisted steel girders, and abandoned cable/battery equipment.
- Features responsive single-jump physics, progressive speed scaling with mathematically guaranteed jumpable spacing, forgiving AABB collision detection, and locally persisted personal-best distance scores.
- On collision, plays a subtle impact sound, displays **`SIGNAL LOST`** with final and best scores, and provides an instant **`RETRY`** button without reloading the page.
- Automatically pauses when the browser tab becomes hidden and cleans up `requestAnimationFrame` loops and listeners on unmount.

---

## 13. Desktop and Mobile Controls

| Feature | Desktop Controls | Mobile / Touch Controls |
| :--- | :--- | :--- |
| **Radio Tuning** | Click Left/Right buttons, band buttons, or press `ArrowLeft` / `ArrowRight` | Tap Left/Right buttons or direct band tabs |
| **Audio Control** | Click Mute/Unmute in header or receiver | Tap Mute/Unmute in header or receiver |
| **Signal Fragments** | Click subtle crimson glint markers | Tap subtle crimson glint markers (`≥ 44×44px`) |
| **Escape Mini-Game** | Click prompt/canvas to start; press **`Spacebar`** to jump (captured only while playing) | Tap prompt/canvas to start; **tap game area** to jump (page scrolling remains unaffected outside gameplay) |
| **Fireflies** | Gently follow mouse movement | Gently respond to touch/pointer movement |

---

## 14. Mobile Responsiveness and Supported Screen Sizes

Built mobile-first and tested across narrow and wide viewports:

- **320px** small phones
- **360px & 375px** compact smartphones
- **390px & 414px** modern phones
- **Portrait & landscape** mobile orientations
- **Tablets** (`768px`–`1024px`)
- **Desktop & widescreen** monitors (`1280px`–`1440px+`)

Key mobile engineering choices:
- `100svh` viewport height strategy with `100vh` fallback and safe-area notch insets (`viewport-fit=cover`, `env(safe-area-inset-*)`).
- Touch targets sized at `≥ 44 × 44px` (`48px` for primary controls).
- Adaptive portrait/landscape station imagery and DPR-scaled game canvas with portrait-friendly logical aspect ratio.
- Scoped `touch-action` so normal page scrolling works everywhere outside active gameplay.
- Reduced particle budgets on smaller/lower-core devices and full `prefers-reduced-motion` support.

---

## 15. Technology Stack

- **React 19** + **TypeScript**
- **Vite 8** (build tooling + genuine 404 dev/preview middleware)
- **Tailwind CSS v4**
- **HTML5 Canvas 2D** (interactive fireflies & endless-running mini-game)
- **Web Audio API** (procedural ambient & shortwave synthesis)
- **Lucide React** (functional UI icons) & **Motion** (subtle scroll chapter reveals)

---

## 16. Project Folder Structure

```text
.
├── index.html                        # Root HTML template & fonts
├── metadata.json                     # App metadata
├── package.json                      # Scripts & dependencies
├── vercel.json                       # Vercel static deployment config (no 200 catch-all)
├── vite.config.ts                    # Vite config + genuine 404 dev/preview plugin
├── scripts/
│   └── generate-404.mjs              # Post-build script generating dist/404.html
└── src/
    ├── main.tsx                      # React entry point
    ├── App.tsx                       # Root route/language/audio coordinator
    ├── index.css                     # Tailwind v4 + atmospheric animations & reduced-motion
    ├── assets/images/                # Local bundled station landscape & mobile backdrops
    ├── audio/
    │   └── RadioAudioEngine.ts       # Procedural Web Audio API synthesizer
    ├── components/
    │   ├── EscapeStationGame.tsx     # Hidden endless-runner Canvas mini-game
    │   ├── FirefliesCanvas.tsx       # Interactive following red fireflies layer
    │   ├── HeaderBar.tsx             # Compact top bar (brand, language switcher, mute)
    │   ├── HomePage.tsx              # HTTP 200 atmospheric storytelling homepage
    │   ├── NotFoundExperience.tsx    # HTTP 404 experience coordinator
    │   ├── SignalFragments.tsx       # 5 hidden clues, progress log & final transmission
    │   ├── StationBackground.tsx     # Consistent midnight station scenery & blinking eyes
    │   └── VintageRadio.tsx          # Shortwave receiver MK-IV + 6th chaotic frequency
    ├── i18n/
    │   └── translations.ts           # Complete English, Hindi, and Odia copy
    ├── types/
    │   └── index.ts                  # Shared TypeScript interfaces
    └── utils/
        ├── routeDetection.ts         # Distinguishes `/` from custom 404 document
        ├── storage.ts                # LocalStorage persistence helpers
        └── urlFormatter.ts           # Safe dynamic pathname parser & random lost URL builder
```

---

## 17. Local Installation Instructions

Prerequisites: **Node.js 18+** and **npm**.

```bash
git clone <YOUR-GITHUB-REPOSITORY-URL>
cd <YOUR-PROJECT-FOLDER>
npm install
```

---

## 18. Development Command

Start the local development server on port `3000`:

```bash
npm run dev
```

Visit `http://localhost:3000/` for the HTTP 200 homepage, or any nonexistent path such as `http://localhost:3000/lost-frequency-92841` to experience the genuine HTTP 404 custom station locally.

---

## 19. Production Build Command

Build the production bundle and automatically generate `dist/404.html`:

```bash
npm run build
```

This runs `vite build && node scripts/generate-404.mjs`, producing both `dist/index.html` and `dist/404.html` with verified root-relative asset paths. You can also test the built output locally with:

```bash
npm run preview
```

---

## 20. GitHub Deployment Instructions

1. Create a new repository on GitHub (replace `<YOUR-GITHUB-REPOSITORY-URL>` with your repository URL).
2. Push your local project:

```bash
git init
git add .
git commit -m "Initial release: THE LAST TRANSMISSION"
git branch -M main
git remote add origin <YOUR-GITHUB-REPOSITORY-URL>
git push -u origin main
```

---

## 21. Vercel Deployment Instructions

1. Go to [Vercel](https://vercel.com/) and import your GitHub repository.
2. Confirm the project settings match `vercel.json`:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. **Important**: Do **not** add a catch-all rewrite rule (such as `/(.*) -> /index.html`), because that would turn nonexistent URLs into `HTTP 200` and break genuine `404` status responses.
4. Click **Deploy**. Vercel will serve `dist/index.html` at `/` (`200 OK`) and `dist/404.html` for all nonexistent routes (`404 Not Found`) while preserving the visitor's requested URL in the address bar.

---

## 22. How to Verify the Real HTTP Status Codes

After deploying to Vercel, replace `https://YOUR-DEPLOYMENT-URL.vercel.app` with your actual deployment URL and run the following PowerShell commands:

```powershell
$base = "https://YOUR-DEPLOYMENT-URL.vercel.app"

curl.exe -sS -o NUL -w "Homepage: %{http_code}`n" "$base/"

curl.exe -sS -o NUL -w "Invalid URL: %{http_code}`n" "$base/random-page-92841"

curl.exe -sS -o NUL -w "Second Invalid URL: %{http_code}`n" "$base/unknown-station-72639"
```

### Expected Results

- `Homepage: 200`
- `Invalid URL: 404`
- `Second Invalid URL: 404`

You can also test nested paths such as `"$base/some/nonexistent/page"` to confirm it returns `404` and loads all bundled CSS, JS, and images cleanly.

---

## 23. Credits and Disclosure

THE TOTAL PROJECT WAS BUILT WITH THE HELP OF CHATGPT FOR BRAINSTORMING PURPOSE AND GOOGLE AI STUDIO FOR CODE ASSISTANCE, HOWEVER FULL CONCEPT AND DESIGN IDEA MADE BY PRATIK
