#!/usr/bin/env bash
# Usage:
#   ./build.sh narration.mp3                (uses ./captions.vtt automatically)
#   ./build.sh narration.mp3 custom.vtt     (uses a custom VTT path)
set -e

AUDIO="$1"
VTT="${2:-captions.vtt}"

if [ -z "$AUDIO" ]; then
  echo "Usage: ./build.sh <audio.mp3> [captions.vtt]"
  exit 1
fi

for req in "$AUDIO" "$VTT" "index_full.html"; do
  if [ ! -f "$req" ]; then
    echo "Error: required file '$req' not found in $(pwd)"
    exit 1
  fi
done

mkdir -p out

# 1. Measure exact audio duration and total frame count (30 fps)
DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$AUDIO")
N=$(python3 -c "import math; print(math.ceil(float('$DUR') * 30))")

# 2. Render all frames (0 -> N) directly from index.html into out/video_only.mp4
python3 - "$N" <<'PY'
import sys, subprocess, pathlib
from playwright.sync_api import sync_playwright

total_frames = int(sys.argv[1])
ff = subprocess.Popen(
    ['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30',
     '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast',
     '-crf', '18', '-pix_fmt', 'yuv420p', 'out/video_only.mp4'],
    stdin=subprocess.PIPE
)

url = pathlib.Path('index_full.html').resolve().as_uri()
with sync_playwright() as p:
    br = p.chromium.launch()
    pg = br.new_page(viewport={'width': 1920, 'height': 1080})
    pg.goto(url)
    pg.evaluate('document.fonts.ready')
    pg.wait_for_timeout(300)
    for f in range(total_frames):
        pg.evaluate(f'frame({f / 30})')
        ff.stdin.write(pg.screenshot(type='jpeg', quality=93))
    ff.stdin.close()
    ff.wait()
    br.close()
PY

# 3. Mux rendered video + MP3 audio + embedded WebVTT subtitle track into final.mp4
ffmpeg -v error -y -i out/video_only.mp4 -i "$AUDIO" -i "$VTT" \
  -filter_complex "[1:a]aresample=24000,apad[a]" \
  -map 0:v -map "[a]" -map 2:s \
  -c:v copy -c:a aac -b:a 128k -c:s mov_text \
  -metadata:s:s:0 language=eng -disposition:s:0 default \
  -t "$DUR" final.mp4

echo "Done: final.mp4 (${DUR}s, ${N} frames, with embedded $VTT)"