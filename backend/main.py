import base64, json, subprocess, sys
from datetime import datetime, timezone
import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from pydantic import BaseModel, Field
from store import ROOT, q, threshold
sys.path.append(str(ROOT/"ml"))
import predict as ml

app = FastAPI(title="CRICK-ID API")
job = None

def training():
    return job is not None and job.poll() is None

@app.get("/api/health")
def health():
    return {"status": "ok"}

@app.post("/api/identify")
def identify(file: UploadFile = File(...)):
    data = file.file.read(8_000_001)
    if len(data) > 8_000_000:
        raise HTTPException(413, "Image exceeds 8 MB")
    if not data.startswith((b"\xff\xd8", b"\x89PNG")):
        raise HTTPException(415, "Upload a JPG or PNG image")
    img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(400, "The image is corrupt")
    if not ml.trained():
        raise HTTPException(503, "MODEL NOT TRAINED – PLEASE PREPARE DATASET AND TRAIN MODEL.")
    try:
        face, top, count = ml.predict(img)
    except ValueError as e:
        raise HTTPException(422, str(e))
    ok = top[0]["confidence"] >= threshold()
    q("insert into history(filename,player,confidence,status,created) values(?,?,?,?,?)",
      (file.filename, top[0]["player"] if ok else "Unknown", top[0]["confidence"],
       "identified" if ok else "inconclusive", datetime.now(timezone.utc).isoformat()))
    return {"identified": ok, "predictions": top, "faces": count,
            "face": "data:image/jpeg;base64," + base64.b64encode(cv2.imencode(".jpg", face)[1]).decode()}

@app.get("/api/players")
def players():
    d = ROOT/"dataset"
    classes = ROOT/"trained_models"/"classes.json"
    known = json.loads(classes.read_text()) if classes.exists() else []
    names = sorted({p.name for s in ("raw", "train") for p in (d/s).glob("*") if p.is_dir()} | set(known))
    return [{"name": n, "raw": len(list((d/"raw"/n).glob("*"))), "train": len(list((d/"train"/n).glob("*"))),
             "trained": n in known} for n in names]

@app.get("/api/model/status")
def status():
    failed = job is not None and job.poll() not in (None, 0)
    return {"trained": ml.trained(), "training": training(), "failed": failed,
            "threshold": threshold(), "dataset": "dataset/", "model": "MobileNetV2 (transfer learning)"}

@app.get("/api/model/metrics")
def metrics():
    f = ROOT/"results"/"metrics.json"
    return json.loads(f.read_text()) if f.exists() else None

@app.post("/api/model/train", status_code=202)
def train():
    global job
    if training():
        raise HTTPException(409, "Training is already running")
    if not (ROOT/"dataset"/"train").exists():
        raise HTTPException(400, "Dataset missing. Run dataset_preparation.py first.")
    with open(ROOT/"results"/"training.log", "w") as log:
        job = subprocess.Popen([sys.executable, str(ROOT/"ml"/"train.py")], stdout=log, stderr=log)
    return {"started": True}

class Settings(BaseModel):
    threshold: float = Field(ge=0.3, le=0.99)

@app.put("/api/settings")
def save(s: Settings):
    return {"threshold": threshold(s.threshold)}

@app.get("/api/history")
def history():
    return q("select * from history order by id desc")

@app.delete("/api/history")
def clear():
    q("delete from history")
    return {"ok": True}

@app.delete("/api/history/{item}")
def remove(item: int):
    q("delete from history where id=?", (item,))
    return {"ok": True}
