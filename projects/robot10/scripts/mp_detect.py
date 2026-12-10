"""MediaPipe Tasks object detector (EfficientDet-Lite0, float32) on our own frames. Our run, not the repo's code.
    python -I robot10/scripts/mp_detect.py <model.tflite> <image> [<image> ...] [--out file.json]"""
import json, sys
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
a = sys.argv[1:]; out = a[a.index('--out') + 1] if '--out' in a else None; a = [x for i, x in enumerate(a) if x != '--out' and (i == 0 or a[i - 1] != '--out')]
det = vision.ObjectDetector.create_from_options(vision.ObjectDetectorOptions(base_options=BaseOptions(model_asset_path=a[0]), score_threshold=0.25, max_results=8))
res = {}
for f in a[1:]:
    im = mp.Image.create_from_file(f); r = det.detect(im)
    res[f] = {'w': im.width, 'h': im.height, 'mediapipe': mp.__version__, 'model': 'efficientdet_lite0 float32',
              'detections': [{'label': d.categories[0].category_name, 'score': round(d.categories[0].score, 3), 'box': [d.bounding_box.origin_x, d.bounding_box.origin_y, d.bounding_box.width, d.bounding_box.height]} for d in r.detections]}
    print(f, [(d['label'], d['score']) for d in res[f]['detections']])
if out: open(out, 'w').write(json.dumps(res, indent=1))
