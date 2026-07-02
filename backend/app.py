"""
app.py — FastAPI backend for the MP Climate Digital Twin.

Serves the REAL 0.25deg dataset and the trained forecaster behind the same API contract the
existing React frontend already speaks, so the frontend only needs its base URL pointed here.

Endpoints
    GET  /                         health / info
    GET  /api/health               health
    POST /api/climate/climate-data observed JJAS-2020 daily series for a cell + 7-day model
                                   forecast per day (in `hourly`) + what-if
    GET  /api/climate/templates    scenario prompt templates for the what-if panel
    POST /api/climate/forecast     model 7-day forecast for one cell + origin day (baseline vs scenario)
    POST /api/language/translate   Bhashini-compatible echo stub (real keys can be wired later)
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any

import inference as inf

app = FastAPI(title="MP Climate Digital Twin API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten to your Vercel domain in production if you like
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- request models ----------
class ClimateRequest(BaseModel):
    gridId: str
    metric: Optional[str] = "MaxTemp"
    simulationConfig: Optional[Dict[str, Any]] = None

class ForecastRequest(BaseModel):
    gridId: str
    originDate: Optional[str] = None
    metric: Optional[str] = "Rainfall"
    simulationConfig: Optional[Dict[str, Any]] = None

class TranslateRequest(BaseModel):
    text: str
    targetLang: str
    sourceLang: Optional[str] = "en"


# ---------- helpers ----------
def parse_sim(sim: Optional[dict]):
    """Turn the UI's simulationConfig into a {temp_delta, rain_pct} perturbation.
    Slider values plus lightweight keyword triggers from the free-text box."""
    if not sim:
        return None
    td = float(sim.get("tempSlider", 0) or 0)
    rp = float(sim.get("rainfallSlider", 0) or 0)
    q = (sim.get("customQuery") or "").lower()
    if "heatwave" in q:
        td += 5.5
    if "cloudburst" in q:
        rp += 40
    if "drought" in q:
        rp -= 30
    if td == 0 and rp == 0:
        return None
    return {"temp_delta": td, "rain_pct": rp}


def apply_obs_shift(values, metric, perturb):
    """Transparent scenario shift applied to the OBSERVED series for display."""
    if not perturb:
        return values
    out = values.copy()
    if metric in ("MaxTemp", "MinTemp"):
        out = out + perturb["temp_delta"]
    elif metric == "Rainfall":
        out = out * (1.0 + perturb["rain_pct"] / 100.0)
        out = out.clip(min=0)
    return out


# ---------- endpoints ----------
@app.get("/")
@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "MP Climate Digital Twin API",
        "date_range": inf.DATE_RANGE,
        "grid_bounds": inf.GRID_BOUNDS,
        "n_cells": int(len(inf._CELL_LAT)),
        "metrics": list(inf.METRIC_COL.keys()),
    }


@app.post("/api/climate/climate-data")
def climate_data(req: ClimateRequest):
    metric = req.metric if req.metric in inf.METRIC_COL else "MaxTemp"
    try:
        lat, lon = inf.parse_grid_id(req.gridId)
    except ValueError as e:
        return {"success": False, "error": str(e)}

    cell_df, cla, clo = inf.get_cell_df(lat, lon)
    perturb = parse_sim(req.simulationConfig)

    obs = inf.observed_value(cell_df, metric)
    obs = apply_obs_shift(obs, metric, perturb)

    # per-day 7-day model forecast (only for forecastable metrics)
    fc = None
    if metric in inf.FORECASTABLE:
        fc = inf.forecast_matrix(cell_df, inf.FORECASTABLE[metric], perturb)

    records = []
    months = cell_df["date"].dt.month.to_numpy()
    dates = cell_df["date"].dt.strftime("%Y-%m-%d").to_numpy()
    for i in range(len(cell_df)):
        hourly = []
        if fc is not None:
            hourly = [{"time": f"+{h}d", "value": round(float(fc[i, j]), 2)}
                      for j, h in enumerate(inf.HOR)]
        records.append({
            "date": str(dates[i]),
            "monthLabel": inf.MONTH_LABEL.get(int(months[i]), "00"),
            "avgValue": round(float(obs[i]), 2),
            "hourly": hourly,
        })

    vals = [r["avgValue"] for r in records]
    aggregates = {
        "mean": round(sum(vals) / len(vals), 2) if vals else 0,
        "max": round(max(vals), 2) if vals else 0,
        "min": round(min(vals), 2) if vals else 0,
    }
    return {
        "success": True,
        "gridId": req.gridId,
        "resolvedCell": f"{cla:.2f}_{clo:.2f}",
        "metric": metric,
        "unit": inf.METRIC_UNIT[metric],
        "isForecastable": metric in inf.FORECASTABLE,
        "regionalMonthlyAggregate": aggregates,
        "data": records,
    }


@app.get("/api/climate/templates")
def templates():
    return {
        "success": True,
        "templates": [
            "Simulate a +2.0\u00b0C regional heatwave anomaly over the Bhopal core grid.",
            "Model a monsoon failure: reduce rainfall and evaluate the dry-down.",
            "Project a cloudburst scenario with a sharp increase in low-level humidity.",
            "Evaluate a wetter-than-normal week by raising mid-tropospheric moisture.",
        ],
    }


@app.post("/api/climate/forecast")
def forecast(req: ForecastRequest):
    """Model 7-day forecast for one cell issued from a chosen origin day (baseline vs scenario)."""
    metric = req.metric if req.metric in inf.FORECASTABLE else "Rainfall"
    target = inf.FORECASTABLE[metric]
    try:
        lat, lon = inf.parse_grid_id(req.gridId)
    except ValueError as e:
        return {"success": False, "error": str(e)}

    cell_df, cla, clo = inf.get_cell_df(lat, lon)
    dates = cell_df["date"].dt.strftime("%Y-%m-%d").tolist()
    origin = req.originDate if req.originDate in dates else dates[-8]  # default: 8th-from-last (full 7d ahead)
    idx = dates.index(origin)

    base = inf.forecast_matrix(cell_df, target, None)[idx]
    perturb = parse_sim(req.simulationConfig)
    scen = inf.forecast_matrix(cell_df, target, perturb)[idx] if perturb else base

    return {
        "success": True,
        "gridId": req.gridId,
        "resolvedCell": f"{cla:.2f}_{clo:.2f}",
        "metric": metric,
        "unit": inf.METRIC_UNIT[metric],
        "originDate": origin,
        "baseline": [{"lead": f"+{h}d", "value": round(float(base[j]), 2)} for j, h in enumerate(inf.HOR)],
        "scenario": [{"lead": f"+{h}d", "value": round(float(scen[j]), 2)} for j, h in enumerate(inf.HOR)],
    }


@app.post("/api/language/translate")
def translate(req: TranslateRequest):
    # Bhashini-compatible stub. Wire real ULCA keys here later; the frontend contract stays the same.
    return {
        "success": True,
        "originalText": req.text,
        "translatedText": f"[{req.targetLang}] {req.text}",
    }
