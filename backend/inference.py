"""
inference.py — model + data loading and the prediction logic behind the API.

Loads the trained gridded forecaster and the observed 0.25deg dataset once at startup, then
exposes helpers the FastAPI layer calls:

    observed_series(lat, lon, metric)              -> real JJAS-2020 daily series for a cell
    forecast_matrix(cell_df, target, perturb)      -> model 7-day forecast from every day (n x 7)
    nearest_cell(lat, lon)                          -> snap a clicked/searched point to a real grid cell

Metrics exposed to the UI:
    MaxTemp  -> tmax        (forecastable)
    MinTemp  -> tmin        (forecastable)
    Rainfall -> rainfall    (forecastable)
    Wind850  -> wspd850     (observed only; the model does not forecast wind)
"""
import json, pickle
from pathlib import Path
import numpy as np
import pandas as pd

BASE = Path(__file__).resolve().parent
DATA, MODELS = BASE / "data", BASE / "models"

# ---- metric wiring ----
METRIC_COL = {"MaxTemp": "tmax", "MinTemp": "tmin", "Rainfall": "rainfall", "Wind850": "wspd850"}
FORECASTABLE = {"MaxTemp": "tmax", "MinTemp": "tmin", "Rainfall": "rainfall"}
METRIC_UNIT = {"MaxTemp": "\u00b0C", "MinTemp": "\u00b0C", "Rainfall": " mm", "Wind850": " m/s"}
TEMP_TARGETS = {"tmax", "tmin"}

# driver columns perturbed by the what-if sliders
HUMIDITY_COLS = ["rh_lowmid", "r850", "r700", "r500"]
TEMP_DRIVER_COLS = ["imdaa_2t_c", "imdaa_tsurf_c", "t850", "t700", "t500"]

_meta = json.load(open(DATA / "mp_feature_meta.json"))
_pack = pickle.load(open(MODELS / "forecaster_grid.pkl", "rb"))
FEATURES = _pack["features"]
HOR = _pack["horizons"]
_models = _pack["models"]

# load observed + feature table once
_df = pd.read_csv(DATA / "mp_inference_daily.csv.gz", parse_dates=["date"])
_df = _df.sort_values(["lat", "lon", "date"]).reset_index(drop=True)

# unique grid points that actually have data
_cells = _df[["lat", "lon"]].drop_duplicates().to_numpy()
_CELL_LAT = _cells[:, 0]
_CELL_LON = _cells[:, 1]

# per-cell frames for fast lookup
_cell_groups = {(float(la), float(lo)): g.reset_index(drop=True)
                for (la, lo), g in _df.groupby(["lat", "lon"], sort=False)}

MONTH_LABEL = {6: "06", 7: "07", 8: "08", 9: "09"}
DATE_RANGE = (str(_df.date.min().date()), str(_df.date.max().date()))
GRID_BOUNDS = dict(lat=[float(_CELL_LAT.min()), float(_CELL_LAT.max())],
                   lon=[float(_CELL_LON.min()), float(_CELL_LON.max())])


def parse_grid_id(grid_id: str):
    """'23.25_77.25' -> (23.25, 77.25)."""
    try:
        la, lo = grid_id.split("_")
        return float(la), float(lo)
    except Exception:
        raise ValueError(f"bad gridId '{grid_id}', expected 'lat_lon'")


def nearest_cell(lat: float, lon: float):
    """Snap any point to the nearest grid cell that actually has data."""
    d = (_CELL_LAT - lat) ** 2 + (_CELL_LON - lon) ** 2
    i = int(np.argmin(d))
    return float(_CELL_LAT[i]), float(_CELL_LON[i])


def get_cell_df(lat: float, lon: float):
    la, lo = nearest_cell(lat, lon)
    return _cell_groups[(la, lo)], la, lo


def forecast_matrix(cell_df: pd.DataFrame, target: str, perturb: dict | None = None):
    """Model 7-day forecast issued from every day in the cell frame.
    Returns array (n_days, n_horizons). Temperature = persistence anchor + learned correction;
    rainfall = Tweedie model, clipped at 0. perturb = {'temp_delta': float, 'rain_pct': float}."""
    X = cell_df[FEATURES].copy()
    anchor = cell_df[target].to_numpy(dtype=float).copy()

    if perturb:
        td = float(perturb.get("temp_delta", 0.0) or 0.0)
        rp = float(perturb.get("rain_pct", 0.0) or 0.0)
        if rp:
            f = 1.0 + rp / 100.0
            for c in HUMIDITY_COLS:
                if c in X.columns:
                    X[c] = np.clip(X[c] * f, 0, 100)
        if td and target in TEMP_TARGETS:
            for c in TEMP_DRIVER_COLS:
                if c in X.columns:
                    X[c] = X[c] + td
            anchor = anchor + td

    n = len(cell_df)
    out = np.zeros((n, len(HOR)), dtype=float)
    for j, h in enumerate(HOR):
        spec = _models[(target, h)]
        if spec["method"] == "persistence":
            out[:, j] = anchor
        else:
            pred = spec["model"].predict(X)
            if spec["is_rain"]:
                out[:, j] = np.maximum(pred, 0.0)
            else:
                out[:, j] = anchor + pred
    return out


def observed_value(cell_df: pd.DataFrame, metric: str):
    """Observed daily values for the metric (numpy array aligned to cell_df rows)."""
    return cell_df[METRIC_COL[metric]].to_numpy(dtype=float)
