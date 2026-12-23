# CRICK-ID: Indian Cricket Player Identification System

## Problem and objectives
Identify which of a configured set of Indian cricketers appears in a photograph, using face detection and transfer learning, with honest handling of uncertain results.

## Architecture
React (Vite, Tailwind, Recharts) -> FastAPI -> OpenCV Haar face detector -> MobileNetV2 (ImageNet) + softmax head. SQLite stores history; uploaded images are not stored.

`frontend/` UI, `backend/` API, `ml/` preparation, training, evaluation, inference, `dataset/`, `trained_models/`, `results/`.

## Setup (Windows 11, PowerShell)
Requires Python 3.11 and Node.js 20+.

    powershell -ExecutionPolicy Bypass -File .\run_project.ps1

Manual:

    py -3.11 -m venv .venv
    .\.venv\Scripts\python -m pip install -r backend\requirements.txt
    cd backend; ..\.venv\Scripts\python -m uvicorn main:app
    cd frontend; npm install; npm run dev     # second terminal, from project root

## Data, training, evaluation
See `dataset/README.md`, then from the project root:

    .\.venv\Scripts\python ml\dataset_preparation.py
    .\.venv\Scripts\python ml\train.py --epochs 20 --batch 16
    .\.venv\Scripts\python ml\evaluate.py
    .\.venv\Scripts\python ml\predict.py photo.jpg

The first training run downloads ImageNet weights. The base network is frozen; augmentation is flip, rotation, zoom, shift and brightness; loss is sparse categorical cross-entropy with Adam and early stopping. Evaluation on the test split gives accuracy, precision, recall, F1 and a confusion matrix. No accuracy is claimed before you train.

## API
GET /api/health, /api/players, /api/model/status, /api/model/metrics, /api/history; POST /api/identify, /api/model/train; PUT /api/settings; DELETE /api/history, /api/history/{id}. Interactive docs: http://127.0.0.1:8000/docs

## Testing
Check: non-image upload is rejected; untrained state shows a warning; after training, try known, unknown and faceless photos; delete and export history.

## Private GitHub repository

    git init -b main
    git add .
    git status
    git commit -m "Initial commit: CRICK-ID player identification system"
    git remote add origin YOUR_PRIVATE_REPOSITORY_URL
    git push -u origin main

## Screenshots
Add your own after running.

## Limitations
A softmax threshold cannot reliably reject strangers: an unknown person may be named with high confidence. Haar detection misses profile and occluded faces. Small datasets overfit. Intended for academic use; no authentication, so run locally only.

## Future work
Face embeddings with distance-based rejection, a stronger detector, fine-tuning.

## Author
<Your name, institution>
