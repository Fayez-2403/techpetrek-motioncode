"""v3: each gharana's sung verse as its own short ElevenLabs Music piece (lead-in 3 s, the verse, a 3 s tail), in the main song's
key and tempo (F# minor, 99 bpm, measured on song_v3), so the lead sings exactly the lyric (one long song placed lyrics badly).
The verse is later cut into its reserved window by song_bed.py. Writes audio/song/verse_<id>.mp3 (cached; --force to redo one).

    python scripts/audio/verses.py --version v3 [--only g_bhejo] [--force]
"""
import json, pathlib, sys, urllib.request, urllib.error
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from vo import key, ROOT  # noqa: E402
from version import SCRIPT_PATH  # noqa: E402

SCR = json.loads(SCRIPT_PATH.read_text(encoding="utf-8"))
only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
G_POS = ["qawwali", "sufi qawwali mehfil", "harmonium", "tabla", "dholak", "group hand claps", "acoustic live room", "in F sharp minor",
         "99 bpm", "warm and smooth"]
G_NEG = ["electronic drums", "edm", "trap", "rock", "electric guitar", "western pop", "autotune", "synth bass", "english lyrics"]
for l in SCR["reel"]:
    if l.get("who") != "song" or l["id"] == "s1" or (only and l["id"] != only):
        continue
    out = ROOT / "audio" / "song" / f"verse_{l['id']}.mp3"
    if out.exists() and "--force" not in sys.argv:
        print("cached", out.name)
        continue
    plan = {"positive_global_styles": G_POS, "negative_global_styles": G_NEG, "sections": [
        {"section_name": "Lead-in", "positive_local_styles": ["instrumental", "harmonium phrase", "tabla", "claps"],
         "negative_local_styles": ["vocals", "singing", "humming"], "duration_ms": 3000, "lines": []},
        {"section_name": "Verse", "positive_local_styles": l["style"] + ["the lead starts singing at the very start of this section"],
         "negative_local_styles": ["english words"], "duration_ms": int(l["dur"] * 1000), "lines": l["lyric"]},
        {"section_name": "Tail", "positive_local_styles": ["instrumental", "harmonium and tabla", "claps"],
         "negative_local_styles": ["vocals", "singing", "humming"], "duration_ms": 3000, "lines": []}]}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
                                 data=json.dumps({"model_id": "music_v1", "composition_plan": plan}, ensure_ascii=False).encode(),
                                 headers={"xi-api-key": key(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            out.write_bytes(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"music failed: {e.code} {e.read().decode(errors='replace')[:400]}")
    print("wrote", out.name)
