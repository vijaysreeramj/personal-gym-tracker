# Gym Tracker — Project Documentation

Version 2.0.0 · last updated 18 August 2026

---

## 1. What it is

A mobile-first web app for logging gym work and turning it into useful numbers. You record
the exercises you did with their sets, reps and weight; the app estimates the calories and
fat you burned, tracks your BMI and weight trend, and produces daily nutrition targets that
adjust themselves as your weight actually moves.

It runs entirely in the browser. There is no server, no account, no network request after
the page loads. Data is stored in the device's `localStorage` and can be exported as JSON.
Several people can share one install through local user profiles.

### Who it's for

One person (or a family / gym buddies sharing a phone or laptop) who wants a fast log
without signing up for anything, and who cares more about the trend over weeks than about
lab-grade precision.

### Scope boundaries

- **Not** a social or coaching platform: no feed, no sharing, no messaging.
- **Not** secured: local profiles separate data, they do not protect it. Anyone holding the
  device can open any profile. There are no passwords because there is no backend to check
  them against.
- **Not** medical software. Every calorie, fat and macro figure is an estimate from public
  population formulas.

---

## 2. Features

### Tab 1 — Workouts

- Eight muscle-group tiles: **Chest, Back, Legs, Shoulders, Arms, Core, Full body, Cardio.**
  Each shows the sets logged for that group in the last 7 days.
- Tap a group → searchable exercise list for that group → tap an exercise → set the reps
  and weight for each set with +/− steppers.
- **51 built-in exercises** (Chest 6, Back 6, Legs 9, Shoulders 5, Arms 6, Core 6, Full
  body 5, Cardio 8). 40 are counted in reps, 11 in seconds (planks, battle ropes and the
  cardio machines).
- **Anything not in the library can be typed in**, from the "Type your own exercise" button
  or from inside any group sheet. You give it a name, a muscle group, and choose reps or
  time; it is then logged and costed like any other exercise, and its name stays editable.
- Header strip: calories, sets and day-streak for the last 7 days, plus a 7-day bar chart.
- History grouped by day, newest first. Tap any row to edit its sets or delete it.

### Tab 2 — Nutrition

- BMI on a banded scale (Under / Healthy / Over / Obese) with a position marker.
- Healthy weight range for your height, estimated body-fat percentage, and your measured
  weight trend in kg per week.
- One-tap weigh-in.
- Goal switch: **Lose fat / Maintain / Build muscle.**
- Daily calorie target with the maintenance figure beside it, and a one-line explanation of
  any correction the app made.
- Protein, carbohydrate and fat in grams, each with its share of intake; fibre and water.
- Compact food lists with per-portion protein/carb/fat content.

### Tab 3 — Profile

Name, age, sex, height, weight, activity level, goal; resting metabolism read-out; theme
(Light / Dark / Auto); units (kg/cm or lb/in); switch user; export JSON; delete user.

### Cross-cutting

- **Multiple users.** A login screen lists profiles; each has its own workouts and
  weigh-ins. Add and delete profiles there, switch from the Profile tab.
- **Light / dark / auto themes.** Auto follows the OS setting and changes live. The header
  sun/moon button flips the theme instantly.
- **Installable PWA.** Manifest plus a service worker; works offline once loaded.
- **Mobile-shaped.** Bottom tab bar, bottom sheets, safe-area insets for notched phones,
  44px minimum touch targets, and 16px inputs so iOS Safari does not zoom on focus.

---

## 3. Technology

### Runtime dependencies — 3 packages

| Package | Version | Why |
| --- | --- | --- |
| `react` | 19.2.8 | UI |
| `react-dom` | 19.2.8 | DOM renderer |
| `scheduler` | 0.27.0 | transitive, pulled in by react-dom |

### Build dependencies

| Package | Version | Why |
| --- | --- | --- |
| `vite` | 8.2.1 | dev server and bundler |
| `@vitejs/plugin-react` | 6.0.5 | JSX transform + hot reload |
| `typescript` | 7.0.2 | type checking |
| `@types/react` | 19.2.18 | React types |
| `@types/react-dom` | 19.2.4 | React DOM types |

**25 packages in total** including everything transitive. `npm audit` reports 0
vulnerabilities.

### Deliberately not used

State manager, router, UI kit, CSS framework, chart library, date library, icon package.
Each is hand-written instead:

| Need | Implementation | Location |
| --- | --- | --- |
| State | `useReducer` + context, persisted on change | `src/state/store.tsx` |
| Routing | hash-based (`#/workouts`) | `src/state/useRoute.ts` |
| Theming | CSS custom properties + `data-theme` | `src/state/useTheme.ts`, `global.css` |
| Styling | plain CSS with design tokens | `src/styles/global.css` |
| Charts | inline SVG / flex bars | `src/components/charts.tsx` |
| Icons | 26 inline SVG components | `src/components/Icons.tsx` |
| Dates | `YYYY-MM-DD` strings, local-time parsing | `src/lib/calc.ts` |
| Storage | `localStorage` + validation on read | `src/lib/storage.ts` |

The point is a small dependency surface that will not rot or need migrating, at the cost of
writing the primitives once.

### Environment

- **Node.js ≥ 20.19** — required by Vite 8. `.nvmrc` pins **24**, and `package.json`
  declares the same in `engines`. Verified on Node 24.19.0 / npm 11.17.0.
- **Browsers:** any current Chrome, Safari, Firefox or Edge. Uses `color-mix()` (Chrome
  111+, Safari 16.2+, Firefox 113+) with plain-colour fallbacks declared before each use,
  so older browsers lose translucency but stay readable.

---

## 4. Running it

```bash
nvm use            # reads .nvmrc → Node 24; skip if your node is already ≥20.19
npm install        # ~9 s, 25 packages
npm run dev        # http://localhost:5173
```

The dev server binds to all interfaces, so a phone on the same Wi-Fi can open
`http://<your-computer-ip>:5173` — the startup banner prints the exact URL. Hot reload is
on; edits appear without a refresh.

### Scripts

| Command | Does |
| --- | --- |
| `npm run dev` | Vite dev server with hot reload, port 5173, network-exposed |
| `npm run build` | `tsc -b` then `vite build` → `dist/` |
| `npm run preview` | serves the built `dist/` on port 4173, network-exposed |
| `npm run typecheck` | types only, no output |

### Build output

`npm run build` takes about **1.2 s** cold (Vite's own bundling step is ~150 ms) and writes:

| File | Raw | Gzipped |
| --- | --- | --- |
| `index.html` | 1.0 kB | 0.5 kB |
| `assets/index-*.js` | 238 kB | **73 kB** |
| `assets/index-*.css` | 21 kB | **5 kB** |
| total `dist/` | 284 kB | — |

`dist/` is a plain static folder: no server-side runtime, so any static host works.

---

## 5. Deploying to Vercel

The repo carries `vercel.json`, so there is nothing to configure in the dashboard:

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [{ "source": "/(.*)", "destination": "/" }],
  "headers": [
    { "source": "/assets/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }] },
    { "source": "/sw.js", "headers": [{ "key": "Cache-Control", "value": "no-cache" }] }
  ]
}
```

Hashed asset filenames are cached for a year; the service worker is never cached, so an
update always reaches the browser.

### From the CLI

```bash
npx vercel          # first run links the project and asks a few questions
npx vercel --prod   # deploy to the production URL
```

The first run opens a browser to log in to your Vercel account.

### From Git

Push the repo to GitHub, then "Add New Project" in Vercel and pick it. Framework preset
**Vite** is detected automatically; Build Command `npm run build`, Output Directory `dist`.
Every push to `main` then deploys, and pull requests get preview URLs.

Set the project's Node version to 20.x or later in **Settings → General → Node.js Version**
if it defaults to something older.

The free Hobby tier covers this comfortably — it is a static bundle with no functions, no
database and no server-side compute. There are no environment variables to set.

---

## 6. How the numbers are produced

All of this lives in `src/lib/calc.ts`.

| Quantity | Method |
| --- | --- |
| BMI | `kg / m²`, banded per WHO (18.5 / 25 / 30) |
| Healthy weight range | the weights giving BMI 18.5–24.9 at your height |
| Body fat % | Deurenberg: `1.20·BMI + 0.23·age − 10.8·(1 if male) − 5.4` |
| Resting metabolism (BMR) | Mifflin-St Jeor |
| Maintenance calories | BMR × activity factor (1.2 sedentary → 1.6 athlete) **+** 7-day average training burn |
| Calories per exercise | `MET × 3.5 × bodyweight_kg / 200` kcal per minute, applied to work time and rest time separately |
| Work time | reps × tempo seconds, or the logged duration for timed exercises |
| Rest time | the exercise's typical rest × number of sets, charged at 1.8 MET |
| Load adjustment | MET × up to 1.25, scaled by average load ÷ body weight |
| Afterburn (EPOC) | ×1.07 for resistance work, ×1.02 for cardio |
| Fat burned | fat's share of fuel by intensity (55% below 4 MET, 40% to 7, 30% to 10, 22% above) ÷ 9 kcal/g |
| Volume | Σ (reps × load) |
| Weight trend | least-squares slope of weigh-ins over 28 days, expressed in kg/week |
| Protein | 1.8 g/kg maintaining, 1.9 building, 2.2 cutting; +0.1 above 60 sets/week |
| Fat | 0.9 g/kg maintaining, 1.0 building, 0.8 cutting, floor 0.6 |
| Carbohydrate | whatever calories remain ÷ 4, floor 50 g |
| Fibre | 14 g per 1000 kcal |
| Water | 35 ml/kg + 500 ml per hour trained |

MET values are from the Compendium of Physical Activities (Ainsworth et al.) and range from
3.5 (light isolation work) to 12.3 (jump rope) across the library.

### Two things worth knowing

**Training is never double-counted.** The activity multiplier covers daily life *excluding*
the gym; training energy is added separately from what you logged.

**Targets self-correct.** Each goal has an intended rate — lose −0.5 kg/week, maintain 0,
build +0.25. The measured trend is compared against it, and if it is off by more than
0.15 kg/week the calorie target moves by 150 kcal, or by 250 kcal if off by more than
0.4 kg/week. The reason is shown in plain language on the Nutrition tab. Targets never fall
below 1500 kcal for men or 1200 for women regardless of the arithmetic.

**These are estimates.** Real energy cost varies with technique, conditioning, rest and
body composition. The direction of travel over weeks is the trustworthy part, not any one
number. Not medical advice — talk to a doctor or dietitian before large changes.

---

## 7. Code layout

2,650 lines of TypeScript and TSX across 25 files, plus 984 lines of CSS.

```
gym-tracker/
├── index.html                  meta, viewport, manifest link, theme-color
├── package.json                scripts, 3 deps, 5 dev deps, engines
├── vercel.json                 framework, build, rewrites, cache headers
├── vite.config.ts              react plugin, host-exposed dev/preview servers
├── tsconfig.json               project references
├── tsconfig.app.json           strict, ES2022, noUnusedLocals/Parameters
├── .nvmrc                      24
├── public/
│   ├── icon.svg                app icon (blue gradient dumbbell)
│   ├── manifest.webmanifest    PWA manifest
│   └── sw.js                   offline cache: network-first pages, cache-first assets
└── src/
    ├── main.tsx                mount + service-worker registration (production only)
    ├── App.tsx                 shell: login gate, header, tab bar, routing
    ├── lib/
    │   ├── types.ts            User, Entry, LogSet, WeighIn, ExerciseDef, Settings
    │   ├── exercises.ts        51-exercise library + customDef() + group labels
    │   ├── calc.ts             BMI, BMR, energy cost, fat, trend, macro targets, dates
    │   ├── selectors.ts        daily series, period totals, sets per group, streak
    │   ├── storage.ts          load/save, validation, v1 → v2 migration
    │   ├── format.ts           metric ⇄ imperial, number and date formatting
    │   ├── foods.ts            food lists shown as chips
    │   ├── palette.ts          colour per muscle group + tint() helper
    │   └── id.ts               short unique ids
    ├── state/
    │   ├── store.tsx           reducer, actions, context, localStorage persistence
    │   ├── useTheme.ts         applies light/dark/system, syncs browser theme-color
    │   └── useRoute.ts         hash routing over three routes
    ├── components/
    │   ├── ui.tsx              Card, Field, TextInput, NumberInput, Stepper,
    │   │                       Segmented, Sheet, ConfirmDialog, EmptyState, Meter
    │   ├── Icons.tsx           26 inline SVG icons
    │   ├── groups.ts           muscle group → icon
    │   ├── charts.tsx          BarChart
    │   ├── LogSheet.tsx        add/edit one exercise's sets
    │   └── CustomSheet.tsx     type an exercise that isn't in the library
    ├── pages/
    │   ├── Login.tsx           user picker, create/delete profile
    │   ├── Workouts.tsx        group grid, exercise picker, history
    │   ├── Nutrition.tsx       BMI, goal, calorie and macro targets, foods
    │   └── Profile.tsx         user details, theme, units, export, delete
    └── styles/global.css       design tokens, both themes, every component style
```

### Data model

One **entry** is one exercise on one day, owned by a user:

```ts
Entry { id, userId, date: 'YYYY-MM-DD', defId, name, group, tracking, sets[], createdAt }
LogSet { id, reps, weightKg, durationSec }
User { id, name, sex, age, heightCm, weightKg, activityLevel, goal, createdAt }
WeighIn { id, userId, date, weightKg }
```

There is no "session" wrapper: a day's entries displayed together *are* the session. Weight
and height are always stored in kg and cm — the unit setting only affects display and
input, so switching units never migrates data.

### State and persistence

A single reducer in `src/state/store.tsx` owns everything; every dispatch writes the whole
state to `localStorage` under the key `gym-tracker/state`. Reads go through validating
guards, so a corrupt or hand-edited value falls back to a default instead of crashing the
app. A v1 backup (single profile, session-shaped workouts) is converted to the v2
multi-user shape automatically on load.

Editing your weight — in the profile or via the weigh-in button — also records that day's
weigh-in, so the trend stays in step with the profile. One weigh-in per user per day;
logging again replaces it.

### Styling

`global.css` defines the whole palette as custom properties on `:root`, and
`:root[data-theme='dark']` overrides the values. Nothing else in the codebase knows which
theme is active. Colours:

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--brand` | `#1b6ef3` | `#63a4ff` | primary, Chest |
| `--sky` | `#0d9488` | `#2dd4bf` | Back |
| `--lime` | `#3faa4a` | `#6fdd7f` | Legs |
| `--gold` | `#d18700` | `#ffc043` | Shoulders |
| `--flame` | `#ef6820` | `#ff9152` | Arms |
| `--violet` | `#7c5cff` | `#a78bfa` | Core |
| `--danger` | `#dc3a45` | `#ff6b6b` | Cardio, destructive actions |

Group colours are applied as translucent washes via `tint()` rather than solid fills, so
glyphs stay legible against light greens and golds in dark mode.

---

## 8. Verification performed

No test framework is installed. Checks were run by compiling the modules with esbuild and
executing them under Node:

- **Calculations** — a 20-minute run at 80 kg gives 282 kcal (formula predicts ~280); a
  weigh-in series falling 0.7 kg/week returns a −0.670 kg/week slope; protein, carb and fat
  grams reconcile to the calorie target within rounding for all three goals; the 1200 kcal
  floor holds for a small underfed profile; zero height, empty set lists and single-point
  trends return 0 or null rather than `NaN`.
- **Migration** — a v1 backup produces one user with the profile's details, its workouts
  flattened into entries with sets intact, weigh-ins and theme preserved; entries owned by a
  deleted user are dropped; `null` and arbitrary strings produce a valid empty state.
- **Rendering** — every screen and every sheet server-rendered against empty and populated
  state, in both unit systems, scanning the output for `NaN`, `Infinity` and `undefined`.
- **Build** — `tsc -b` clean under `strict`, `noUnusedLocals` and `noUnusedParameters`;
  production build succeeds; `index.html`, `manifest.webmanifest`, `icon.svg` and `sw.js` all
  serve 200 from the preview server.

### Known limitations

- Local profiles are not authenticated.
- Calorie and fat figures are population-formula estimates, not measurements.
- BMI ignores muscle mass, so trained lifters read high; the app says so on the tab.
- Clearing site data in the browser deletes everything — export first.
- Bodyweight exercises record 0 volume unless you enter added load.
