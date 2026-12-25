# Cold Chain Night Desk

A frontend-only triage and morning handover desk for monitoring vaccine fridges across 9 reading slots (15 minutes apart, Bangladesh time `+06:00`), recording night-shift decisions with simulated save failure/recovery, and handing off to the morning lead.

## Run Steps

```bash
npm install
npm run dev
```

Other commands:
- `npm test` — run unit tests for triage rules, `+06:00` slot math, sorting, and JSON validation
- `npm run build` — type-check and build static files into `dist/`
- `npm run preview` — preview the production build locally

## Libraries Used

- **React 19** & **React DOM** — UI state and rendering
- **TypeScript** — static types for shift data, triage evaluation, and decisions
- **Vite** — dev server and static production bundler
- **Lucide React** — consistent stroke icons across navigation, status badges, and actions
- **Vitest** — unit test runner for triage rules and file validation
- Custom CSS design tokens (`src/styles/design-tokens.css`) and inline SVG 9-slot temperature chart.
- **Typography:** Configured for **Braden Soft** (`@font-face` in `src/styles/design-tokens.css`). Place the licensed `braden-soft.woff2` file at `public/fonts/braden-soft.woff2` to activate it; until supplied, the interface uses a clean system sans-serif fallback.

## AI Tools Used

- **Google Antigravity (Gemini)** — used for scaffolding, triage logic, responsive CSS, and test authoring.

## Design Note

**Riskiest decision:** Computing all nine slot times via deterministic UTC millisecond arithmetic shifted by `+06:00` instead of local `Date` getters or `Intl` timezone formatting. I rejected local `Date` methods because any device outside Bangladesh would display wrong slot times, and rejected `Intl` timezone strings to avoid browser tzdata differences.

**Problem found & fix:** Testing at 360 px showed the `Night Board` and `Morning Handover` tabs plus long JSON error strings could exceed the 328 px inner width and cause sideways scrolling. Commit `d037795` reduced mobile tab padding, enabled `flex-wrap`, and added `overflow-wrap: anywhere` to banners and notes.

**AI suggestion refused:** I refused adding HTML `maxLength={200}` to the note textarea because silent truncation hides over-length input instead of rejecting it. The form now lets users type past 200 characters and blocks saving with a live counter and explicit error message.

**Known gap:** Decisions are stored only in browser `localStorage`, so clearing browser storage or switching phones loses them, and there is no print/CSV export for Selina's morning handover.
