"""dataset/raw/<Player_Name>/* -> dataset/{train,validation,test}/<Player_Name>/"""
import json, random, shutil
from pathlib import Path
import cv2
import numpy as np
from preprocessing import detect_faces, crop
ROOT = Path(__file__).resolve().parents[1] / "dataset"

def dhash(face):
    g = cv2.resize(cv2.cvtColor(face, cv2.COLOR_BGR2GRAY), (9, 8))
    return (g[:, 1:] > g[:, :-1]).flatten()

def main():
    players = sorted(p for p in (ROOT/"raw").glob("*") if p.is_dir())
    if len(players) < 2:
        raise SystemExit("Add at least two player folders to dataset/raw")
    for s in ("train", "validation", "test"):
        shutil.rmtree(ROOT/s, ignore_errors=True)
    seen, summary = [], {}
    for p in players:
        faces, rejected = [], 0
        for f in sorted(p.iterdir()):
            img = cv2.imread(str(f))
            boxes = detect_faces(img) if img is not None else []
            if len(boxes) != 1:  # ambiguous or no face
                rejected += 1
                continue
            face = crop(img, boxes[0])
            h = dhash(face)
            if any(np.count_nonzero(h != o) <= 4 for o in seen):
                rejected += 1
                continue
            seen.append(h); faces.append(face)
        if len(faces) < 10:
            raise SystemExit(f"{p.name}: only {len(faces)} usable images, need 10+")
        random.Random(42).shuffle(faces)
        n = max(2, int(.15 * len(faces)))
        splits = {"test": faces[:n], "validation": faces[n:2*n], "train": faces[2*n:]}
        for s, items in splits.items():
            out = ROOT/s/p.name; out.mkdir(parents=True)
            for i, face in enumerate(items):
                cv2.imwrite(str(out/f"{i:04d}.jpg"), face)
        summary[p.name] = {**{s: len(v) for s, v in splits.items()}, "rejected": rejected}
    (ROOT/"summary.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary, indent=2))

if __name__ == "__main__":
    main()
