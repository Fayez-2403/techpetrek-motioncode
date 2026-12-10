"""SCRATCH voice for v2 (ElevenLabs is out of characters until 13 Dec 2026): Microsoft edge-tts hi-IN-MadhurNeural, one take
per line in scripts/audio/vo_lines.json, with word timings. Writes audio/vo/<id>.wav (48 kHz mono) + audio/vo/words.json
({id: [{w, start, end}]}, seconds from the line start). Swap to Liam later: same files, same ids (scripts/audio/vo.py).
    python scripts/audio/vo_scratch.py [--rate +6%]
"""
import asyncio, json, pathlib, subprocess, sys
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parents[2]
LINES = json.loads((ROOT / "scripts/audio/vo_lines.json").read_text(encoding="utf-8"))["lines"]
OUT = ROOT / "audio/vo"; OUT.mkdir(parents=True, exist_ok=True)
VOICE = "hi-IN-MadhurNeural"
RATE = sys.argv[sys.argv.index("--rate") + 1] if "--rate" in sys.argv else "+6%"


async def one(line):
    com = edge_tts.Communicate(line["text"], VOICE, rate=RATE, boundary="WordBoundary")
    mp3, words = bytearray(), []
    async for ch in com.stream():
        if ch["type"] == "audio": mp3 += ch["data"]
        elif ch["type"] == "WordBoundary":
            s = ch["offset"] / 1e7; words.append({"w": ch["text"], "start": round(s, 3), "end": round(s + ch["duration"] / 1e7, 3)})
    src = OUT / f"{line['id']}.mp3"; src.write_bytes(bytes(mp3))
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src), "-ar", "48000", "-ac", "1", str(OUT / f"{line['id']}.wav")], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(OUT / f"{line['id']}.wav")], capture_output=True, text=True).stdout)
    return line["id"], words, dur


async def main():
    res = await asyncio.gather(*[one(l) for l in LINES])
    meta = {i: {"words": w, "dur": round(d, 3)} for i, w, d in res}
    (OUT / "words.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    for l in LINES:
        m = meta[l["id"]]; print(f"{l['id']:9s} {m['dur']:.2f} s (speech ends {m['words'][-1]['end']:.2f})  |", " ".join(x["w"] for x in m["words"]))

asyncio.run(main())
