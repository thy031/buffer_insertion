#!/usr/bin/env python3
"""
Generate out/captions.vtt from out/timings.json produced by tts.py.
"""

import json
import re
from pathlib import Path

TIMINGS_PATH = Path("out/timings.json")
VTT_PATH = Path("out/captions.vtt")


def format_ts(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    hrs, rem = divmod(ms, 3_600_000)
    mins, rem = divmod(rem, 60_000)
    secs, millis = divmod(rem, 1000)
    return f"{hrs:02d}:{mins:02d}:{secs:02d}.{millis:03d}"


def split_cues(text: str, max_chars: int = 85) -> list[str]:
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    cues = []
    for sent in sentences:
        if len(sent) <= max_chars:
            cues.append(sent)
        else:
            words = sent.split()
            buf = []
            for w in words:
                if sum(len(x) + 1 for x in buf) + len(w) > max_chars and buf:
                    cues.append(" ".join(buf))
                    buf = [w]
                else:
                    buf.append(w)
            if buf:
                cues.append(" ".join(buf))
    return cues


def main() -> None:
    data = json.loads(TIMINGS_PATH.read_text(encoding="utf-8"))
    lines = ["WEBVTT", ""]
    cue_idx = 1

    for slide in data["slides"]:
        start = slide["start"]
        end = slide.get("speech_end", slide["end"])
        span = max(0.2, end - start)
        cues = split_cues(slide["text"])
        total_chars = max(1, sum(len(c) for c in cues))

        cursor = start
        for cue in cues:
            dur = span * (len(cue) / total_chars)
            cue_end = min(end, cursor + dur)
            lines.append(str(cue_idx))
            lines.append(f"{format_ts(cursor)} --> {format_ts(cue_end)}")
            lines.append(cue)
            lines.append("")
            cursor = cue_end
            cue_idx += 1

    VTT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"Wrote {cue_idx - 1} caption cues to {VTT_PATH}")


if __name__ == "__main__":
    main()