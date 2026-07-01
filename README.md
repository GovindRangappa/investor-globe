# Investor Globe

A live, interactive 3D Earth for investors. Rotate the globe, explore global events, and open AI-generated investor briefs for each headline.

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in your keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_CESIUM_ION_TOKEN` | Recommended | [Cesium Ion](https://ion.cesium.com/tokens) token for high-quality globe imagery. Without it, OpenStreetMap fallback is used. |
| `GEMINI_API_KEY` | Recommended | [Google AI Studio](https://aistudio.google.com/apikey) key for live investor briefs. Without it, template briefs are used. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-3.5-flash`. |

Cesium static assets are copied automatically on `npm install` and `npm run build` via `scripts/copy-cesium.mjs`.

## Deploy to Vercel (production)

The app is a standard Next.js 16 project and deploys cleanly to [Vercel](https://vercel.com).

### 1. Push to GitHub

```bash
git add .
git commit -m "Investor Globe MVP"
git remote add origin https://github.com/YOUR_USER/investor-globe.git
git push -u origin master
```

### 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repo.
2. Framework preset: **Next.js** (auto-detected).
3. Build command: `npm run build` (default).
4. Install command: `npm install` (default — runs `postinstall` → copies Cesium assets).

### 3. Set environment variables

In the Vercel project → **Settings → Environment Variables**, add:

- `NEXT_PUBLIC_CESIUM_ION_TOKEN` — Production + Preview
- `GEMINI_API_KEY` — Production + Preview (server-only, no `NEXT_PUBLIC_` prefix)
- `GEMINI_MODEL` — optional

Redeploy after adding env vars.

### 4. Verify production

- Globe loads with imagery (Ion token) or OSM fallback
- Feed card shows **Live GDELT feed** (not Mock)
- Click an event → **Gemini AI brief** or Template with reason
- **Regions on** toggle highlights land-fitted regions

### Notes

- **GDELT** may rate-limit; the server caches for 5 minutes and falls back gracefully.
- **Gemini** briefs are generated on-demand and cached in server memory (resets on cold start).
- `/api/events` and `/api/analysis` are dynamic server routes — no extra config needed on Vercel.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run start` | Run production build locally |
| `npm run build:regions` | Regenerate land-fitted region polygons (`src/data/regionLand.json`) |

## Stack

- Next.js 16, React 19, TypeScript, Tailwind CSS 4
- CesiumJS — 3D globe
- GDELT Doc API — live news
- Google Gemini — investor briefs

Educational market context only. Not financial advice.
