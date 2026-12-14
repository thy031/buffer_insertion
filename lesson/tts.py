#!/usr/bin/env python3
"""
Per-slide TTS fitted to the VIDEO timeline.

Each slide gets a time budget (seconds the scene lasts in the video). The speech is sped up
(never slowed) if it is too long, and padded with silence if it is short, so every slide audio is
EXACTLY its budget long. Result: narration.wav, timings.json and captions VTT line up with the video.

Budgets (first match wins):
  1. --budget budget.json       e.g. [12,18,20,22,26,22,24,20,16,16,14.5]  (one per slide, in order)
  2. --timeline timeline.js     reads  SL=[{s:0,e:12,...},...]  and uses e-s per scene
  3. none -> old behaviour: slide length = speech + PAD_SECONDS

Dependencies: pip install edge-tts ; ffmpeg/ffprobe on PATH.   (TTS_MOCK=1 uses ffmpeg flite instead, for offline tests)
"""
import argparse, asyncio, json, math, os, re, subprocess
from pathlib import Path

TRANSCRIPT_PATH = Path("transcript.txt")  # falls back to transcript.txt
OUT_DIR = Path("out")
AUDIO_DIR = OUT_DIR / "slides_audio"
VOICE = os.getenv("TTS_VOICE", "en-US-AvaMultilingualNeural")
RATE = "+4%"
PITCH = "+2Hz"
PAD_SECONDS = 0.6      # only used when no budget is given
LEAD = 0.30            # silence before speech in each slide
TAIL = 0.40            # minimum silence after speech
MAX_TEMPO = 1.35       # fastest allowed speed-up
FPS = 30

SLIDE_TITLES = ["Van Ginneken", "The idea", "Options", "Prune", "Best edge", "Net delay", "Improved",
                "Browser lab track", "Implement track", "Pitfalls", "Your turn"]


def clean_speech_text(raw: str) -> str:
    text = re.sub(r"<!--.*?-->", " ", raw, flags=re.DOTALL)
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", text)
    text = re.sub(r"^\*\*[^*]+:\*\*.*$", " ", text, flags=re.MULTILINE)
    text = text.replace("≈", " is approximately ").replace("≤", " is less than or equal to ")
    text = text.replace("→", " to ").replace("·", ", ").replace("_", " ").replace("`", "").replace("**", "")
    return re.sub(r"\s+", " ", text).strip()


def parse_slides(path: Path) -> list[dict]:
    if not path.exists() and Path("transcript.txt").exists():
        path = Path("transcript.txt")
    content = path.read_text(encoding="utf-8")
    parts = re.split(r"^##\s+Slide\s+(\d+)\s+[—-]\s+(.+)$", content, flags=re.MULTILINE)
    slides = []
    if len(parts) > 1:
        for i in range(1, len(parts), 3):
            body = clean_speech_text(parts[i + 2])
            if body:
                slides.append({"slide": int(parts[i]), "title": parts[i + 1].strip(), "text": body})
    else:
        paras = [clean_speech_text(p) for p in re.split(r"\n\s*\n", content) if clean_speech_text(p)]
        for idx, body in enumerate(paras, start=1):
            slides.append({"slide": idx, "title": SLIDE_TITLES[idx - 1] if idx <= len(SLIDE_TITLES) else f"Slide {idx}", "text": body})
    return slides


def load_budgets(args):
    if args.budget:
        return [float(x) for x in json.loads(Path(args.budget).read_text())]
    if args.timeline:
        t = Path(args.timeline).read_text(encoding="utf-8")
        dur = float(re.search(r"const DUR=([\d.]+)", t).group(1)) if "const DUR=" in t else None
        return [(dur if e == "DUR" else float(e)) - float(s) for s, e in re.findall(r"\{s:([\d.]+),e:([\w.]+)", t)]
    return None


def get_duration(p: Path) -> float:
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "default=noprint_wrappers=1:nokey=1", str(p)], text=True).strip())


async def synth_slide(text: str, mp3_path: Path) -> None:
    if os.getenv("TTS_MOCK"):   # offline test voice
        Path(str(mp3_path) + ".txt").write_text(text, encoding="utf-8")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                        f"flite=textfile={mp3_path}.txt:voice=slt", "-ar", "24000", "-c:a", "libmp3lame", str(mp3_path)], check=True)
        return
    import edge_tts
    await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(str(mp3_path))


def fit_to_budget(raw_mp3: Path, out_wav: Path, target: float):
    """Make the slide audio exactly `target` seconds. Returns (effective speech end inside slide, overrun?, tempo)."""
    speech = get_duration(raw_mp3)
    room = max(0.5, target - LEAD - TAIL)
    tempo = max(1.0, speech / room)
    over = tempo > MAX_TEMPO
    tempo = min(tempo, MAX_TEMPO)
    af = (f"atempo={tempo:.4f},aresample=24000,adelay={int(LEAD*1000)}|{int(LEAD*1000)},"
          "apad")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw_mp3), "-af", af, "-t", f"{target:.3f}", "-ac", "1", str(out_wav)], check=True)
    return min(target, LEAD + speech / tempo), over, tempo


def ts(x):
    return f"{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{x % 60:06.3f}"


def write_vtt(timings, path: Path):
    """One cue per sentence; each slide's speech window is shared out by sentence length."""
    out = ["WEBVTT", ""]; n = 0
    for t in timings:
        sents = [s for s in re.split(r"(?<=[.!?])\s+", t["text"]) if s]
        a, b = t["start"] + LEAD if "tempo" in t else t["start"], t["speech_end"]
        tot = sum(len(s) for s in sents) or 1; cur = a
        for s in sents:
            d = (b - a) * len(s) / tot; n += 1
            out += [str(n), f"{ts(cur)} --> {ts(cur + d)}", s, ""]; cur += d
    path.write_text("\n".join(out), encoding="utf-8")


async def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--budget"); ap.add_argument("--timeline"); ap.add_argument("--transcript", default=str(TRANSCRIPT_PATH))
    args = ap.parse_args()
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    slides = parse_slides(Path(args.transcript))
    if not slides:
        raise RuntimeError("No spoken slides found")
    budgets = load_budgets(args)
    if budgets and len(budgets) != len(slides):
        raise SystemExit(f"{len(slides)} slides in the transcript but {len(budgets)} time budgets - they must match one to one")

    timings, concat_files, cursor, warn = [], [], 0.0, 0
    for k, item in enumerate(slides):
        idx = item["slide"]
        raw_mp3 = AUDIO_DIR / f"slide_{idx:02d}_raw.mp3"
        wav = AUDIO_DIR / f"slide_{idx:02d}.wav"
        await synth_slide(item["text"], raw_mp3)
        speech_dur = get_duration(raw_mp3)
        rec = {"slide": idx, "title": item["title"], "text": item["text"], "start": round(cursor, 3)}
        if budgets:
            sp_end, over, tempo = fit_to_budget(raw_mp3, wav, budgets[k])
            if over:
                warn += 1; print(f"WARNING slide {idx}: needs more than {MAX_TEMPO}x for a {budgets[k]:.1f}s scene - shorten the text")
            rec.update({"speech_end": round(cursor + sp_end, 3), "tempo": round(tempo, 3), "budget": budgets[k]})
        else:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw_mp3), "-af",
                            f"aresample=24000,apad=pad_dur={PAD_SECONDS}", str(wav)], check=True)
            rec["speech_end"] = round(cursor + speech_dur, 3)
        total = get_duration(wav)
        rec.update({"end": round(cursor + total, 3), "duration": round(total, 3)})
        timings.append(rec); cursor += total; concat_files.append(wav.resolve())

    lst = OUT_DIR / "audio_list.txt"
    lst.write_text("\n".join(f"file '{p}'" for p in concat_files) + "\n", encoding="utf-8")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy",
                    str(OUT_DIR / "narration.wav")], check=True)
    total = round(cursor, 3)
    (OUT_DIR / "timings.json").write_text(json.dumps({"fps": FPS, "total_duration": total, "total_frames": math.ceil(total * FPS), "slides": timings}, indent=2), encoding="utf-8")
    write_vtt(timings, OUT_DIR / "captions.en.vtt")
    print(f"Generated {len(slides)} slides | Duration: {total}s | Frames: {math.ceil(total * FPS)} | warnings: {warn}")


if __name__ == "__main__":
    asyncio.run(main())
