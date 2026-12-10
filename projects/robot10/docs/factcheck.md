# Factcheck: Robot kholo, 10 repos (checked 9 Dec 2026)

Source: an X list post of 10 robotics repos (owner NOT named or credited, channel rule). Every line below was checked
against GitHub's API / the repo README on 9 Dec 2026. Page captures: assets/screenshots/ (+ pages.json, UTC times).

| F | Claim we make | Source | Status |
|---|---|---|---|
| F1 | Gemini CLI: open-source AI agent in the terminal; 109,814 stars, Apache-2.0 | api.github.com/repos/google-gemini/gemini-cli | ✅ |
| F2 | Gemini CLI is now "Enterprise Code Assist only"; free individual access moved to Antigravity CLI on June 18, 2026 | gemini-cli README "Read before installing" box (capture geminicli.png) | ✅ (post says "ask Gemini to write your first code": outdated for individuals) |
| F3 | MuJoCo: "Multi-Joint dynamics with Contact. A general purpose physics simulator", google-deepmind, 18,847 stars, Apache-2.0 | API | ✅ |
| F4 | MuJoCo Menagerie: models for MuJoCo curated by Google DeepMind; 73 models in the README table (each model has its own licence) | README table rows counted | ✅ |
| F5 | Pigweed: "open source collection of embedded-targeted libraries" for microcontrollers; repo now pigweed-project/pigweed (google/pigweed 301-redirects); 570 stars, Apache-2.0 | API + README | ✅ (post link outdated; README does not call it Google's, so we don't) |
| F6 | arduino-esp32: "Arduino core for the ESP32 family of SoCs", Espressif, 17,922 stars, LGPL-2.1; ESP32 has Wi-Fi + Bluetooth | API + README; espressif.com ESP32 product page | ✅ |
| F7 | TFLite Micro runs deep learning models on microcontrollers "with limited memory (tens to hundreds of kilobytes)"; 3,184 stars, Apache-2.0 | README | ✅ |
| F8 | MediaPipe: "On-device machine learning for everyone", google-ai-edge, 38,083 stars, Apache-2.0 | README + API | ✅ |
| F9 | ROS 2: "a set of software libraries and tools that help you build robot applications. From drivers to state-of-the-art algorithms"; 6,434 stars | README + API | ✅ |
| F10 | Cartographer: real-time SLAM in 2D and 3D; "Cartographer is no longer actively maintained"; last push 5 Jan 2024; 8,034 stars | README + API | ✅ (post presents it as current) |
| F11 | Cookbook's Robotics-ER notebook: "This Colab has moved" to google-gemini/robotics-samples; it now covers Gemini Robotics ER 2 (gemini-robotics-er-2-preview), a VLM for robots | cookbook notebook + robotics-samples notebook | ✅ (post says "Robotics-ER 1.5 in the Cookbook": outdated) |
| F12 | 6 of the 10 repos are in Google / DeepMind orgs (google-gemini ×2, tensorflow, google-deepmind ×2, google-ai-edge) | org names | ✅ |

**Not used (unsourced in the post):** "$3M+ to replicate", "startups raise $5-10M", "$250-400K/year",
"Google open-sourced their entire robotics tree" (ROS 2, Espressif and Cartographer are not Google orgs), "$4 chip".
**Illustrative:** the robot, its parts, the ROS wiring, the lidar map and the pointing are our own 3D illustration,
not output of these repos, except the MediaPipe station (our own run, see docs/receipts.md).
