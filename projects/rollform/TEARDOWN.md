# From Oasis to Rollform

Chetan Ankola’s 15.6-second clip follows a small motorboat through a palm-lined channel. Water curls away from the hull as it turns. Pale rock and sand frame the turquoise water, so the channel is readable even on a phone. The camera starts low behind the boat and rises enough to reveal the route. The post credits the Oasis kit, Three.js, Blender, WebGPU and GPT-6.2 Astra. [Original post](https://x.com/chetanankola/status/2129635211759816825)

| What the clip shows | What Rollform does with it |
| --- | --- |
| The wake makes a turn visible after the boat has changed heading. | The marble’s orange stripe shows rotation. The board leans under input, and the marble keeps moving when the player lets go. Braking before a gate becomes a skill. |
| The coast tells the viewer where the boat can travel. | Gold posts and raised rails define passages. Orange identifies the next numbered gate, green confirms a clear, and a red dashed rim marks a drop well. |
| The rising camera reveals how the channel bends. | During play the whole table stays in view, so players can plan their line. The reel cuts close to the marble, then pulls back after the finish to show the course they just crossed. |
| The clip ends while the boat is underway. The viewer gets a feel for steering, but the clip doesn’t establish a finish condition. | Three ordered gates unlock the checkered pad. A drop adds three seconds and returns the marble to the last cleared gate. Finishing saves a personal best in the browser. |

## The playable build

Rollform is an original Three.js/WebGL table modeled in code. Keyboard, mouse drag and touch drag control the same inertia and collision simulation. The short course makes a second attempt worthwhile immediately. The table uses local geometry, fonts and renderer files, so gameplay has no external asset or model-service dependency.

## The reel

The 15-second vertical cut follows a programmed steering run through the shipped physics. It clears all three gates without a fall in 14.67 displayed game seconds. The edit fits the run into 12.5 seconds, then holds the full table for the challenge. Close-up cameras belong to the reel. The playable view keeps the whole board visible. The score is original synthesized audio.

## Run it locally

From this directory, run `python -m http.server 8276 --directory site/dist` and visit `http://localhost:8276`. Start with Enter or the on-screen button. Tilt with the arrow keys or WASD and brake with Space. On a phone, drag across the board and lift to brake.

The editable film is in `reel/index.html`. The deterministic capture is in `reel/capture.cjs`, and `reel/soundtrack.py` rebuilds the score.
