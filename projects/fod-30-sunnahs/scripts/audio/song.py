"""The nasheed: an ORIGINAL a cappella piece from ElevenLabs Music (music_v1), sections cut to web/public/timeline.json:
a sung salawat line before the hook, wordless humming under the narration, a sung salawat over the finished dial, humming under
the closing line, a held final note. Voices only: no instruments, no percussion. Writes audio/song/nasheed_<n>.mp3 + plan.
    python -X utf8 -P scripts/audio/song.py [--dry] [--take N] [--tl web/public/timeline_ur_m.json]
Key: HKCU ELEVENLABS_API_KEY, never printed. Spends music credits; an existing take is never overwritten.
"""
import json, os, pathlib, sys, urllib.request, urllib.error
ROOT = pathlib.Path(__file__).resolve().parents[2]


def key():
    k = None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, "Environment") as h: k = winreg.QueryValueEx(h, "ELEVENLABS_API_KEY")[0]
    except OSError: pass
    return (k or os.environ.get("ELEVENLABS_API_KEY") or "").strip()


if __name__ == "__main__":
    tlp = sys.argv[sys.argv.index("--tl") + 1] if "--tl" in sys.argv else "web/public/timeline.json"   # e.g. web/public/timeline_ur_m.json
    TL = json.loads((ROOT / tlp).read_text(encoding="utf-8")); B = TL["beats"]; DUR = TL["duration"]
    GPOS = ["islamic nasheed", "a cappella", "voices only", "warm solo male vocal with a soft male choir", "gentle, devotional, peaceful",
            "slow, 72 bpm", "D minor (hijaz flavour)", "intimate room reverb", "clear Arabic pronunciation"]
    GNEG = ["instruments", "drums", "percussion", "daf", "piano", "strings", "synth", "guitar", "oud", "bass", "beat", "electronic", "autotune"]
    HUM_NEG = ["lyrics", "words", "singing words", "arabic words", "english words"]
    cuts = [0.0, B["hook"] - 0.05, B["salawat"], B["end"] - 0.1, DUR]
    SECTIONS = [
        ("Opening salawat", ["solo male voice sings this line slowly and clearly", "soft choir hum underneath"], [], ["Sallallahu ala Muhammad"]),
        ("Hum under the narration", ["wordless humming only, mmm and aah", "soft choir pad", "very calm, steady", "leaves space for a spoken voice"], HUM_NEG, []),
        ("Salawat", ["solo male voice sings this line clearly, then the choir answers it", "warm and full"], [],
         ["Sallallahu alayhi wa sallam"]),
        ("Hum under the close", ["wordless humming only", "soft, settling", "ends on one long held choir note fading out"], HUM_NEG, []),
    ]
    plan = {"positive_global_styles": GPOS, "negative_global_styles": GNEG, "sections": [
        {"section_name": n, "positive_local_styles": p, "negative_local_styles": ng, "duration_ms": int(round((b - a) * 1000)), "lines": ln}
        for (n, p, ng, ln), a, b in zip(SECTIONS, cuts[:-1], cuts[1:])]}
    for s, a in zip(plan["sections"], cuts): print(f"{a:6.2f}s {s['duration_ms']/1000:6.2f}s  {s['section_name']}  {s['lines']}")
    out = ROOT / "audio/song"; out.mkdir(parents=True, exist_ok=True)
    n = int(sys.argv[sys.argv.index("--take") + 1]) if "--take" in sys.argv else 1
    mp3 = out / f"nasheed_{n}.mp3"
    (out / f"nasheed_{n}.plan.json").write_text(json.dumps({"cuts": cuts, "plan": plan}, indent=1), encoding="utf-8")
    if "--dry" in sys.argv: sys.exit(0)
    if mp3.exists(): sys.exit(f"{mp3.name} exists: pass a new --take")
    req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", data=json.dumps({"model_id": "music_v1", "composition_plan": plan}).encode(),
                                 headers={"xi-api-key": key(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r: mp3.write_bytes(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"music failed: {e.code} {e.read().decode(errors='replace')[:600]}")
    print("wrote", mp3)
