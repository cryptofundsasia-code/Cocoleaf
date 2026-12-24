"""Local-only Cocoleaf service. No uploaded file is used as a checkpoint."""
import base64
import os
import re
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Lock

import cv2
import numpy as np
from flask import Flask, request, send_from_directory

ROOT = Path(__file__).resolve().parent
WEIGHT = Path(os.getenv('COCO_MODEL', ROOT.parent / 'ml/weights/coconut_disease_v5.pt'))
LABELS = ['black_beetle_attack','magnesium_deficiency','potassium_deficiency','yellow_patches']
app = Flask(__name__, static_folder=None)
app.config['MAX_CONTENT_LENGTH'] = 200 * 1024**2
lock = Lock()


def validate(net):
    names = [re.sub('[^a-z0-9]+', '_', net.names[i].lower().strip()) for i in range(len(net.names))]
    if net.task != 'segment' or sorted(names) != LABELS:
        raise ValueError('Expected four coconut disease segmentation classes')
    return [LABELS.index(n) for n in names]


model = None
if WEIGHT.is_file():
    from ultralytics import YOLO
    model = YOLO(str(WEIGHT))
    order = validate(model)


@app.get('/')
@app.get('/<name>')
def page(name='index.html'):
    if name not in ('index.html','style.css','app.js','garden.webp','sample.webp'):
        return '',404
    return send_from_directory(ROOT,name)


@app.get('/api/status')
def status():
    return dict(ai=model is not None, stitch=True)


def stitch(file):
    with TemporaryDirectory() as folder:
        path = str(Path(folder)/'flight.mp4')
        file.save(path)
        stream = cv2.VideoCapture(path,cv2.CAP_FFMPEG)
        try:
            count = int(stream.get(cv2.CAP_PROP_FRAME_COUNT))
            if count < 2 or stream.get(3)*stream.get(4)>17000000:
                raise ValueError
            frames = []
            for frame in np.linspace(0,count-1,min(count,20),dtype=int):
                stream.set(cv2.CAP_PROP_POS_FRAMES,int(frame))
                ok, img = stream.read()
                if ok:
                    s = min(1,960/max(img.shape[:2]))
                    frames.append(cv2.resize(img,None,fx=s,fy=s))
        finally:
            stream.release()
    if len(frames)<2:
        raise ValueError
    engine = cv2.Stitcher_create(cv2.Stitcher_SCANS)
    code, pano = engine.stitch(frames)
    if code or pano is None:
        raise ValueError
    s = min(1,3600/max(pano.shape[:2]))
    return cv2.resize(pano,None,fx=s,fy=s),len(engine.component()),len(frames)


def predict(image):
    regions = []
    h,w = image.shape[:2]
    # Use overlapping tiles and assign each detection to its central tile.
    for y in range(0,h,1024):
        for x in range(0,w,1024):
            left,top = max(0,x-128),max(0,y-128)
            crop = image[top:y+1152,left:x+1152]
            res = model.predict(crop,imgsz=1280,conf=.25,verbose=False)[0]
            if res.masks is None:
                continue
            for box,poly in zip(res.boxes,res.masks.xy):
                cx,cy = box.xywh[0,:2].tolist()
                if len(poly)<3 or not (x<=cx+left<x+1024 and y<=cy+top<y+1024):
                    continue
                regions.append(dict(label=order[int(box.cls.item())], score=round(box.conf.item(),4),
                                    polygon=(poly.astype(int)+[left,top]).tolist()))
    return regions


@app.post('/api/scan')
def scan():
    file = request.files['file']
    with lock:
        try:
            info = ''
            if request.form.get('video')=='1':
                image,used,total = stitch(file)
                info = f'Ảnh ghép tương đối · {used}/{total} khung hình · Không có tọa độ GPS'
            else:
                image = cv2.imdecode(np.frombuffer(file.read(),np.uint8),cv2.IMREAD_COLOR)
                if image is None or max(image.shape[:2])>4096:
                    raise ValueError
        except (ValueError,cv2.error,OverflowError):
            return {'error':'Không đọc được ảnh hoặc thiếu khung hình chồng lấp để ghép bản đồ.'},422
        regions = predict(image) if model is not None else None
        data = cv2.imencode('.jpg',image,[cv2.IMWRITE_JPEG_QUALITY,92])[1]
        return dict(image='data:image/jpeg;base64,'+base64.b64encode(data).decode(),regions=regions,info=info)


if __name__=='__main__':
    app.run(host='127.0.0.1',port=8787)
