import json
from pathlib import Path
from preprocessing import detect_faces, crop
M = Path(__file__).resolve().parents[1] / "trained_models"
_cache = {}

def trained():
    return (M/"model.keras").exists() and (M/"classes.json").exists()

def predict(img):
    boxes = detect_faces(img)
    if not boxes:
        raise ValueError("No face detected. Use a clear, front-facing photo.")
    face = crop(img, max(boxes, key=lambda b: b[2]*b[3]))
    import tensorflow as tf
    stamp = (M/"model.keras").stat().st_mtime
    if _cache.get("stamp") != stamp:
        _cache.update(stamp=stamp, model=tf.keras.models.load_model(M/"model.keras"),
                      names=json.loads((M/"classes.json").read_text()))
    probs = _cache["model"].predict(face[None, :, :, ::-1].astype("float32"), verbose=0)[0]
    top = [{"player": _cache["names"][i], "confidence": float(probs[i])} for i in probs.argsort()[::-1][:3]]
    return face, top, len(boxes)

if __name__ == "__main__":
    import sys, cv2
    print(predict(cv2.imread(sys.argv[1]))[1])
