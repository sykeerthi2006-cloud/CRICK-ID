import cv2
CASCADE = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
SIZE = 224

def detect_faces(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return list(CASCADE.detectMultiScale(gray, 1.1, 6, minSize=(60, 60)))

def crop(img, box):
    x, y, w, h = box
    m = int(.15 * w)
    face = img[max(y-m, 0):y+h+m, max(x-m, 0):x+w+m]
    return cv2.resize(face, (SIZE, SIZE))
