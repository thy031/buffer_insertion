---
name: eda-lesson-video-builder
description: Turn a topic, transcript or source video into a formal navy/white/yellow animated lesson: narrated MP4, EN/中文 VTT captions, quiz.json, and a Coursera-style checkpoint player.
---

# EDA lesson video builder

Bundled files (copy them into a working folder first; paths inside the scripts point at the original sandbox, so edit them):
- assets/head_helpers.html – HTML head + SVG helpers (T, rect, circ, card, wrap, meas, FU, easing, colour tokens)
- assets/example_main.js – full worked example (10 scenes, CAP/SL/BUB arrays, Pip mascot, grid/tile/bucket/code/traps scenes). Copy it and replace the scenes. cong.html = head_helpers + example_main.js.
- assets/player.tpl.html – checkpoint quiz player (replace __QUIZ__ with quiz.json text)
- scripts/render.py (frames -> mp4, run two halves), tts.py + mix.py (offline flite voice and timing), vtt.py (EN + zh VTT from CAP), serve.py (Range-capable local server), fonts.txt (font preload)

## Deliverables
narrated mp4 (soft subtitle tracks eng/zho), narration mp3, timestamped script txt, en + zh-Hans VTT, quiz.json (with `at` seconds), index.html player + serve.py, one zip (lesson/ + build/ + README).

## Workflow
1. Inputs: read transcript / source video (extract frames with ffmpeg tile) / quiz. Keep the source's animated figures, restyle them. Silent source: write the script yourself (no speech-to-text). Check the quiz matches the video; rewrite what the video does not teach; vary answer positions; add `explain`.
2. Style: NAVY #0A2A66, BLUE #1F5FE0, light #EAF2FF, border #CFE0FF, GREY #5B6F9C, YELLOW #FFC400, YELLOW-BG #FFF6D6, page #F7FAFF; Poppins titles, Liberation Sans body. Plain background, thin progress bar, white cards, Pip mascot with speech bubble. Blue/yellow heat colours only. No browser-lab/implement-track slides, no sound effects, one 3-line code slide.
3. Storyboard ~10 scenes, ~140 s: title + analogy, real-world analogy, define the term on the figure, formula with 3 worked states, whole-chip walkthrough, what-if slider, "Your turn" with countdown, 3-line code, three beginner traps, recap. Concrete numbers in every scene. Write CAP cues [start,end,text] first.
4. Build one HTML with `frame(t)`; preload fonts; do not call frame(0) at load; captions only when !window.NOCAP (render with NOCAP, captions come from VTT).
5. Render: `python3 render.py 0 N/2 n1` and `N/2 N n2` in parallel (nohup; poll in short loops), concat with ffmpeg.
6. Voice: python3 tts.py then mix.py (flite slt, atempo 1.2 up to 1.5, start = max(cue, prev end+0.25), volume -3 dB). Then vtt.py (uses tts/sched.json). English-only robotic voice; say so. Chinese translation by Claude, flag for native review.
7. Mux: ffmpeg -i nocap.mp4 -i n.wav -i en.vtt -i zh.vtt -map 0:v -map 1:a -map 2 -map 3 -c:v copy -c:a aac -c:s mov_text -metadata:s:s:0 language=eng -metadata:s:s:1 language=zho -movflags +faststart out.mp4
8. Quiz/player: `at` = scene end − 0.4 s, plus one "your turn" checkpoint before the reveal.
9. Test: contact-sheet frames; test the player with Playwright over scripts/serve.py using a low-res webm (Chromium lacks h264); check pause, wrong/right answer, skip blocked; ffprobe + volumedetect (max below -1 dB).
10. Deliver with SendUserFile; state assumptions and how to run (`cd lesson && python3 ../serve.py`, open http://localhost:8765/).

For a new topic change only: slug, CAP/SL/BUB, scene functions, quiz items.
