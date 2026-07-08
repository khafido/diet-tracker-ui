# Diet Tracker UI

A calorie and macro tracking PWA built with React, TypeScript, Tailwind CSS, and TanStack Query. Tracks daily food entries against personalized TDEE-calculated goals.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Build | Vite + TypeScript |
| UI | React 19 + Tailwind CSS v4 |
| Server state | TanStack Query |
| Client state | Zustand |
| Routing | React Router v7 |
| Dates | date-fns |
| PWA | vite-plugin-pwa |

## Prerequisites

- Node.js 18+
- Backend API running (see [diet-tracker-api](../diet-tracker-api))

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` to point `VITE_API_URL` at your backend:

```
VITE_API_URL=http://localhost:3000
```

## Development

```bash
npm run dev
```

Opens at `http://localhost:5173`.

## Build

```bash
npm run build
```

Output in `dist/`. Preview locally:

```bash
npm run preview
```

## Project Structure

```
src/
  api/          # API client (apiFetch), query client, types
  components/   # Reusable UI components
  hooks/        # TanStack Query hooks (entries, goals, history, presets)
  screens/      # Page-level components
  store/        # Zustand stores (auth, entry form)
```

## Screens

| Screen | Route | Description |
|--------|-------|-------------|
| Login | `/login` | Username + password authentication |
| Daily Log | `/` | Date navigation, entries by meal type, daily summary |
| History | `/history` | Week or month view of past days with calorie totals |
| Presets | `/presets` | Quick-add saved foods, pre-fills entry form |
| Goals | `/goals` | TDEE calculator + manual macro override |

## Deployment

This project includes SPA rewrite configs for both platforms:

- **Vercel:** `vercel.json` (auto-detected)
- **Netlify:** `netlify.toml`

Deploy the `dist/` folder after building:

```bash
npm run build
npx vercel --prod          # Vercel
npx netlify-cli deploy --prod --dir=dist  # Netlify
```

## PWA

The app is installable on mobile and desktop via the browser's "Add to Home Screen" prompt. The service worker auto-updates on new deployments.
