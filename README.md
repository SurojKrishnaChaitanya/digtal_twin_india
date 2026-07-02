# MP Climate Twin — Deployable Bundle

Your React frontend and a new Python backend that actually serves the trained model, packaged and
ready to deploy. Full instructions are in **[DEPLOY.md](./DEPLOY.md)**.

## Why the backend was rebuilt

Your original backend was Node/Express and printed "Climate-Twin Mock Engine" — it served
`Math.sin()` fake data and had no model in it. Your model is a Python LightGBM pickle, which Node
can't load. So the backend here is a **Python FastAPI service** that keeps the *exact same API the
frontend already speaks*, but serves the **real 0.25° dataset** and runs the **real forecaster**. The
frontend barely changed — just the API URL and the metric list.

## What the deployed app does

- Click any 0.25° cell over Madhya Pradesh → see the real **June–Sep 2020** daily series.
- Metrics are the ones the model actually produces: **Max Temp, Min Temp, Rainfall**, plus
  **Wind (850 hPa)** as observed-only. (Drought Index and SST were dropped — the model doesn't
  produce them, and SST is meaningless for a landlocked state.)
- The lower chart shows a genuine **7-day model forecast** from the selected day. The source hourly
  data was corrupt, so rather than fake an hourly curve, that panel now shows the forecaster.
- **What-if** sliders shift the series and re-run the forecast: ΔTemp shifts temperature; ΔRain is
  routed through the model's humidity fields so it's model-driven, not arithmetic. The free-text box
  and "AI templates" work as lightweight keyword triggers (heatwave / cloudburst / drought) — labeled
  as such, since there's no LLM wired in yet.

## Folder guide

```
backend/            Python FastAPI service  ->  deploy to Hugging Face Spaces
  app.py            API endpoints (same contract as the old Node backend)
  inference.py      model loading + forecast + what-if logic
  Dockerfile        HF Spaces build
  requirements.txt  pinned to the versions the model was trained with
  data/             mp_inference_daily.csv.gz (41MB, LFS), mp_feature_meta.json
  models/           forecaster_grid.pkl
frontend/           React/Vite app  ->  deploy to Vercel
  src/config.js     reads VITE_API_URL (your Space URL)
  .env.example      copy to .env for local dev
  vercel.json       Vercel build config
DEPLOY.md           step-by-step deployment guide
```

## Local quick start

```bash
# backend
cd backend && pip install -r requirements.txt && uvicorn app:app --port 8000
# frontend (new terminal)
cd frontend && npm install && echo "VITE_API_URL=http://localhost:8000" > .env && npm run dev
```

## API summary

| Method | Path | Purpose |
|--------|------|---------|
| GET  | `/api/health` | service info, grid bounds, metrics |
| POST | `/api/climate/climate-data` | observed series + per-day 7-day forecast + what-if |
| GET  | `/api/climate/templates` | scenario prompts for the what-if panel |
| POST | `/api/climate/forecast` | 7-day forecast for a cell (baseline vs scenario) |
| POST | `/api/language/translate` | Bhashini-compatible echo stub |

## Honest notes

- One monsoon season (2020), daily resolution. Temperature is downscaled from 1°; rainfall is native
  0.25°. See the model repo's README for the full validation story.
- This is a PoC deployment meant to go live now and be updated as you add data and retrain. Swapping in
  a new model is a two-file replace in the Space (see DEPLOY.md).
