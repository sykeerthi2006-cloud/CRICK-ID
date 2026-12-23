import json
from pathlib import Path
import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix
ROOT = Path(__file__).resolve().parents[1]

def evaluate(model, names, history):
    ds = tf.keras.utils.image_dataset_from_directory(ROOT/"dataset"/"test", image_size=(224, 224), shuffle=False)
    y = np.concatenate([b for _, b in ds])
    pred = model.predict(ds).argmax(1)
    labels = list(range(len(names)))
    res = {"classes": names, "history": history, "test_accuracy": float((y == pred).mean()),
           "confusion_matrix": confusion_matrix(y, pred, labels=labels).tolist(),
           "report": classification_report(y, pred, labels=labels, target_names=names, output_dict=True, zero_division=0)}
    (ROOT/"results").mkdir(exist_ok=True)
    (ROOT/"results"/"metrics.json").write_text(json.dumps(res))
    print("Test accuracy:", res["test_accuracy"])

if __name__ == "__main__":
    m = ROOT/"trained_models"
    old = json.loads((ROOT/"results"/"metrics.json").read_text())
    evaluate(tf.keras.models.load_model(m/"model.keras"), json.loads((m/"classes.json").read_text()), old["history"])
