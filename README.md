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

## Libraries & Assets Used

- **React 19** & **React DOM** — UI state and rendering
- **TypeScript** — static types for shift data, triage evaluation, and decisions
- **Vite** — dev server and static production bundler
- **Lucide React** — icons across navigation, status badges, and actions
- **Vitest** — unit test runner for triage logic and JSON validation
- **Uiverse.io UI elements (MIT License)** — adapted button/icon animations by Codecite (`modern-pig-84`), Felipe Santos (`yellow-robin-29`), and mrhyddenn (`slippery-bear-64`)
- **Typography:** Configured for **Braden Soft** (`@font-face` in `src/styles/design-tokens.css`; place licensed font files in `public/fonts/` to activate) with **Dosis** (Google Fonts) as the open-source rounded condensed fallback.

## AI Tools Used

- **Google Antigravity (Gemini)** — used for scaffolding, triage logic, responsive CSS, Uiverse adaptation, and unit tests.

## Design Note

**Riskiest decision:** Computing all nine slot times via deterministic UTC millisecond arithmetic shifted by `+06:00` instead of local `Date` getters or `Intl` timezone formatting. I rejected local `Date` methods because devices outside Bangladesh would show wrong slot times, and rejected `Intl` timezone strings to avoid browser tzdata differences.

**Problem found & fix:** While scrolling the desktop board, `overflow-x: hidden` on `html` and `body` disabled `position: sticky`, causing the `100vh` navy sidebar to stop halfway down the page. Commit `9248d6a` switched to `overflow-x: clip`, set `.desktop-sidebar` to `align-self: stretch; min-height: 100vh`, and made `.sidebar-top` sticky.

**AI suggestion refused:** I refused putting HTML `maxLength={200}` on the decision note textarea because silent truncation hides over-length input instead of rejecting it. The form allows typing past 200 characters and blocks saving with a live counter and error message.

**Known gap:** Decisions are saved only in browser `localStorage`, so clearing site storage or switching phones loses them, and there is no print/CSV export for Selina's handover.
