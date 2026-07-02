---
title: MP Climate Twin Backend
emoji: 🌦️
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
pinned: false
---

# MP Climate Digital Twin — Backend API

FastAPI service that serves the real 0.25° Madhya Pradesh climate dataset (JJAS 2020) and a
trained LightGBM forecaster for max temp, min temp, and rainfall, plus a model-driven what-if.

This Space is the backend for the React frontend. Point the frontend's `VITE_API_URL` at this
Space's URL (e.g. `https://<user>-mp-climate-twin-backend.hf.space`).

## Endpoints
- `GET  /api/health` — service info, grid bounds, available metrics
- `POST /api/climate/climate-data` — observed daily series for a cell + per-day 7-day forecast + what-if
- `GET  /api/climate/templates` — scenario prompts for the what-if panel
- `POST /api/climate/forecast` — 7-day model forecast for a cell (baseline vs scenario)
- `POST /api/language/translate` — Bhashini-compatible echo stub

## Updating the model later
Retrain with the pipeline in the model repo, then replace `models/forecaster_grid.pkl` and
`data/mp_supervised_daily.csv.gz` in this Space and it redeploys automatically.
