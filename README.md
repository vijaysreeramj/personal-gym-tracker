# Gym Tracker

Full documentation: **[DOCS.md](DOCS.md)** — features, versions, formulas, deployment.

Three tabs. Log workouts by muscle group, track BMI and nutrition, switch between users.
Everything is stored in the browser — no backend.

## Run

Needs Node 20.19+ (`.nvmrc` pins 24):

```bash
nvm use          # picks up .nvmrc
npm install
npm run dev      # http://localhost:5173
```

Open on your phone at `http://<your-ip>:5173` — the dev server listens on the network.

## Deploy to Vercel

```bash
npx vercel        # first run: links the project
npx vercel --prod
```

`vercel.json` sets the framework, build command and asset caching. Free tier is enough —
it is a static site.

## Tabs

**Workouts** — Eight muscle-group tiles (Chest, Back, Legs, Shoulders, Arms, Core, Full
body, Cardio) each showing sets logged this week. Tap one, pick an exercise, set reps and
weight per set. Tap any history row to edit or delete. Cardio and planks log in seconds.

**Nutrition** — BMI on a banded scale, healthy weight range, estimated body fat, weight
trend. Daily calorie target and protein / carbs / fat / fibre / water, recalculated from
your logged training and corrected against what the scale actually did.

**Profile** — Age, sex, height, weight, activity, goal. Theme (light / dark / auto), units
(kg or lb), switch user, export JSON, delete user.

## Numbers

| | |
| --- | --- |
| BMI | `kg / m²`, WHO bands |
| Body fat | Deurenberg from BMI, age, sex |
| Resting metabolism | Mifflin-St Jeor |
| Maintenance | BMR × activity factor (1.2–1.6) + 7-day average training burn |
| Calories per exercise | `MET × 3.5 × kg / 200` per minute over work time and rest, ×1.07 afterburn for lifting |
| Fat burned | Fat's share of fuel by intensity (55% under 4 MET → 22% above 10) ÷ 9 kcal/g |
| Weight trend | Least-squares slope over 28 days, kg/week |
| Calorie correction | ±150 kcal when the trend is off goal by >0.15 kg/wk, ±250 when >0.4 |

Training energy comes from the log, not the activity multiplier, so it is never
double-counted. Targets hold above a 1500 / 1200 kcal floor. These are population-formula
estimates, not measurements — the trend matters, not a single number. Not medical advice.

## Users

Profiles are local to the device, with no passwords. Anyone with the phone can pick any
profile — it separates people's data, it does not secure it. Real accounts would need a
backend (Vercel + Supabase or similar).

## Layout

```
src/
  lib/         types, exercise library, calc (BMI/energy/macros), selectors, storage, format
  state/       store (reducer + localStorage), theme, hash router
  components/  ui primitives, icons, bar chart, log sheet
  pages/       Login, Workouts, Nutrition, Profile
  styles/      global.css — tokens and all styling
```

React 19 and React DOM are the only dependencies; charts, routing, theming and storage are
hand-written. ~74 kB gzipped.

Data lives in `localStorage` under `gym-tracker/state`. A v1 backup (single profile,
session-shaped workouts) is migrated automatically on load.
