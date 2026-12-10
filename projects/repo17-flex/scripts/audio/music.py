"""The flex track: an ORIGINAL instrumental from ElevenLabs Music (music_v1, composition plan), 120 bpm, so one bar (2 s) =
one repo station. Writes audio/music/flex.mp3 (+ .plan.json). Key from HKCU (never printed); cached unless --force.

    python scripts/audio/music.py [--force]
"""
import json, os, pathlib, sys, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "audio/music"
OUT.mkdir(parents=True, exist_ok=True)


def key():
    k = None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h:
            k = winreg.QueryValueEx(h, "ELEVENLABS_API_KEY")[0]
    except OSError:
        pass
    k = k or os.environ.get("ELEVENLABS_API_KEY")
    if not k:
        sys.exit("ELEVENLABS_API_KEY is not set")
    return k.strip()


G_POS = ["cinematic electronic", "tech product flex", "punchy modern drums", "glossy synth arps", "deep sub bass", "hype but polished",
         "120 bpm", "instrumental", "clean mix for voice-over"]
G_NEG = ["vocals", "singing", "lyrics", "lo-fi", "acoustic guitar", "orchestra only", "dubstep wobble"]
plan = {"positive_global_styles": G_POS, "negative_global_styles": G_NEG, "sections": [
    {"section_name": "Hook", "positive_local_styles": ["a tense riser", "filtered synth pulse", "a big hit at the end of the section"],
     "negative_local_styles": ["vocals"], "duration_ms": 4000, "lines": []},
    {"section_name": "Run", "positive_local_styles": ["driving four-on-the-floor groove", "a fresh synth accent on every bar", "energy lifting every 8 bars",
                                                      "tight and bright"], "negative_local_styles": ["vocals", "breakdown"], "duration_ms": 34000, "lines": []},
    {"section_name": "Finale", "positive_local_styles": ["the biggest drop", "wide anthemic synth chords", "triumphant"], "negative_local_styles": ["vocals"],
     "duration_ms": 8000, "lines": []},
    {"section_name": "Outro", "positive_local_styles": ["a confident button ending", "a final hit then a short tail"], "negative_local_styles": ["vocals", "fade-out"],
     "duration_ms": 4000, "lines": []}]}
mp3 = OUT / "flex.mp3"
(OUT / "flex.plan.json").write_text(json.dumps(plan, indent=1))
if mp3.exists() and "--force" not in sys.argv:
    sys.exit(f"{mp3} exists (pass --force to spend credits regenerating)")
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
                             data=json.dumps({"model_id": "music_v1", "composition_plan": plan}).encode(),
                             headers={"xi-api-key": key(), "Content-Type": "application/json"})
try:
    with urllib.request.urlopen(req, timeout=600) as r:
        mp3.write_bytes(r.read())
except urllib.error.HTTPError as e:
    sys.exit(f"music failed: {e.code} {e.read().decode(errors='replace')[:400]}")
print("wrote", mp3)
