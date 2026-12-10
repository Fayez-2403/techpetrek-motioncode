# Receipts: what we ran ourselves (9 Dec 2026)

**MediaPipe station (r07).** We rendered the robot's eye view from our own Three.js bench
(`frames.mjs --stills 70.5 --query eye=1 --w 960 --h 720` → assets/eye_view.png). We then ran MediaPipe's ObjectDetector on it with
`python -P scripts/mp_detect.py ../_dl_mediapipe/efficientdet_lite0.tflite assets/eye_view.png --out docs/mp_detect.json`.
- MediaPipe: the pip package `mediapipe` 1.1.1, already installed.
- Model: EfficientDet-Lite0 float32, from storage.googleapis.com/mediapipe-models.
- Score threshold: 0.25.
- Result: **cup 0.676, laptop 0.417.** The boxes are drawn on web/public/shots/mp_detect.jpg exactly as returned.

**Not run (said plainly):**
- MuJoCo: not installed, and the pip install was not allowed. The ghost twin that drops onto the checker tile is our own
  illustration, not a MuJoCo simulation.
- Pigweed, TFLite Micro, arduino-esp32, ROS 2, Cartographer, Gemini CLI, Gemini Robotics ER 2: not run. They are shown by
  their real pages only, and every effect around them is illustrative.
