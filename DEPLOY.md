# Deploying the MP Climate Twin

This is a step-by-step guide to get the whole thing live. Read it top to bottom the first time.

## What goes where

- **Backend** (FastAPI + your trained LightGBM model) → **Hugging Face Spaces** (Docker). Free, made
  for ML, and it rebuilds automatically when you push a new model — which is exactly what you want for
  "keep retraining and updating."
- **Frontend** (React/Vite map) → **Vercel**. Free, connects to a GitHub repo, auto-deploys on push.
- **Code** → **GitHub**.

The flow at runtime is: browser → Vercel (frontend) → Hugging Face Space (backend API + model).

## Before you start

- Free accounts: **GitHub**, **Hugging Face**, **Vercel**.
- Installed locally: **git**, **git-lfs**, **Node ≥ 18**. Python ≥ 3.10 only if you want to run the
  backend locally first (recommended).
- The backend carries a 41 MB data file, so Hugging Face needs **Git LFS** for it. That's the one
  step people forget — don't skip it.

---

## Step 0 — run it locally once (recommended)

This proves everything works before you touch the cloud.

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app:app --port 8000
```
Open http://localhost:8000/api/health — you should see grid info and the metric list.

**Frontend** (new terminal):
```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:8000" > .env
npm run dev
```
Open the printed localhost URL. Click a grid cell over MP. You should see the real June–Sep 2020
series, a 7-day forecast in the lower chart, and working what-if sliders.

---

## Step 1 — deploy the backend to Hugging Face Spaces

1. Go to huggingface.co → **New** → **Space**. Name it e.g. `mp-climate-twin-backend`.
   **SDK = Docker**, blank template, visibility Public. Create it.

2. Clone the (empty) Space repo and copy your backend into it:
   ```bash
   git lfs install
   git clone https://huggingface.co/spaces/<your-hf-username>/mp-climate-twin-backend
   cd mp-climate-twin-backend

   # copy everything from this bundle's backend/ folder into here
   cp -r /path/to/climate-twin-deploy/backend/. .

   # tell LFS to handle the big model + data files (do this BEFORE git add)
   git lfs track "*.gz" "*.pkl"
   git add .gitattributes
   git add .
   git commit -m "Deploy climate twin backend + model"
   git push
   ```
   When git asks for a password, paste a **Hugging Face access token** (huggingface.co/settings/tokens,
   with *write* permission) — not your account password.

3. Back on the Space page, watch it build the Docker image (a few minutes the first time). When the
   status shows **Running**, your API is live at:
   ```
   https://<your-hf-username>-mp-climate-twin-backend.hf.space
   ```
   Test it: open `.../api/health` on that URL.

> If the push is rejected or the build can't find the data file, you almost certainly missed the
> `git lfs track` + committing `.gitattributes` step. Fix that and push again.

---

## Step 2 — deploy the frontend to Vercel

1. Put the frontend in its own GitHub repo:
   ```bash
   cd /path/to/climate-twin-deploy/frontend
   git init
   git add .
   git commit -m "MP climate twin frontend"
   git branch -M main
   git remote add origin https://github.com/<you>/mp-climate-twin-frontend.git
   git push -u origin main
   ```

2. Go to vercel.com → **Add New** → **Project** → import that GitHub repo. Vercel auto-detects Vite.

3. **Before clicking Deploy**, expand **Environment Variables** and add:
   - Name: `VITE_API_URL`
   - Value: your Hugging Face Space URL, e.g. `https://<you>-mp-climate-twin-backend.hf.space`
     (no trailing slash)

4. Deploy. You'll get a URL like `https://mp-climate-twin-frontend.vercel.app`.

> `VITE_API_URL` is baked in **at build time**. If you ever change it, go to Vercel →
> Deployments → **Redeploy**, or it won't take effect.

---

## Step 3 — end-to-end check

Open the Vercel URL and click a cell inside MP. You should see:
- the observed 2020 daily series for the selected metric,
- a **7-day model forecast** in the lower chart,
- what-if sliders that shift both the series and the forecast.

If the charts stay empty, open the browser console (F12). An error there usually means `VITE_API_URL`
is wrong or missing — it must be the full `https://...hf.space` URL with no trailing slash.

---

## Updating the model later (your main workflow)

1. Retrain in the model repo: `python src/build_dataset.py` then `python src/train_forecaster.py`.
   That produces a fresh `forecaster_grid.pkl` and dataset.
2. Make the slim inference file the backend uses (drop the `y__*` target columns from
   `mp_supervised_daily.csv.gz` → `mp_inference_daily.csv.gz`; the snippet is in the model repo notes).
3. In your local clone of the Hugging Face Space, replace `models/forecaster_grid.pkl` and
   `data/mp_inference_daily.csv.gz`, then:
   ```bash
   git add .
   git commit -m "Update model"
   git push
   ```
   The Space rebuilds itself. The frontend doesn't change at all.

---

## Troubleshooting

- **Space build fails / big file rejected** — you skipped LFS. Run `git lfs track "*.gz" "*.pkl"`,
  commit `.gitattributes`, then `git add . && git commit && git push`.
- **Frontend charts empty** — `VITE_API_URL` wrong/missing, or has a trailing slash. Fix and redeploy.
- **CORS error in console** — the backend allows all origins by default, so this almost always means
  the API URL is wrong, not an actual CORS problem.
- **First request is slow** — free Spaces sleep after inactivity and take ~30 s to wake. Normal.
- **Model won't unpickle on the Space** — the `lightgbm==4.6.0` and `scikit-learn==1.8.0` pins in
  `requirements.txt` must match the versions you trained with. If you retrain on newer versions,
  update those pins to match.
