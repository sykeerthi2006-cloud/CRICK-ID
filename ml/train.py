import argparse, json
from pathlib import Path
import numpy as np
import tensorflow as tf
from tensorflow.keras import layers as L
from evaluate import evaluate
ROOT = Path(__file__).resolve().parents[1]

def load(split, batch, shuffle=False):
    return tf.keras.utils.image_dataset_from_directory(ROOT/"dataset"/split, image_size=(224, 224),
        batch_size=batch, shuffle=shuffle, label_mode="int")

def main():
    a = argparse.ArgumentParser()
    a.add_argument("--epochs", type=int, default=20)
    a.add_argument("--batch", type=int, default=16)
    a = a.parse_args()
    train, val = load("train", a.batch, True), load("validation", a.batch)
    names = train.class_names
    base = tf.keras.applications.MobileNetV2(include_top=False, weights="imagenet", input_shape=(224, 224, 3))
    base.trainable = False
    x = inp = tf.keras.Input((224, 224, 3))
    for layer in (L.RandomFlip("horizontal"), L.RandomRotation(.05), L.RandomZoom(.1),
                  L.RandomTranslation(.05, .05), L.RandomBrightness(.15), L.Rescaling(1/127.5, offset=-1)):
        x = layer(x)
    x = L.GlobalAveragePooling2D()(base(x, training=False))
    model = tf.keras.Model(inp, L.Dense(len(names), activation="softmax")(L.Dropout(.3)(x)))
    model.compile("adam", "sparse_categorical_crossentropy", ["accuracy"])
    out = ROOT/"trained_models"; out.mkdir(exist_ok=True)
    hist = model.fit(train, validation_data=val, epochs=a.epochs, callbacks=[
        tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True)])
    model.save(out/"model.keras")
    (out/"classes.json").write_text(json.dumps(names))
    evaluate(model, names, {k: [float(v) for v in vs] for k, vs in hist.history.items()})

if __name__ == "__main__":
    main()
