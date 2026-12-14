# Van Ginneken DP Lite · Buffer Insertion (`buffer_l6`)

Interactive Clock Tree Synthesis (CTS) & Dynamic Programming Buffer Insertion lesson module (`module02-05-van-ginneken`). Includes a bilingual (`English` / `中文`) interactive web page (`index.html`), narrated lesson video, WebVTT subtitles, downloadable PDF slides, an interactive SVG buffer-insertion lab (`D → S0 → {S1, S2}`), in-video checkpoints, and a standalone 5-question quiz.

---

## Quick Start (Serving Locally)

Because `index.html` uses `fetch()` and `<track>` elements to load `.vtt` subtitles and `slides.pdf`, serve the directory over HTTP rather than opening via `file://`:

```bash
cd ~/lab3/buffer_l6
python3 -m http.server 8000
# Open http://localhost:8000/index.html (or http://localhost:8000/lesson/index.html)
```

*(Note: Ensure the video filename matches `final1.mp4` or `final.mp4` as configured in `index.html`.)*

---

## File Audit: What `index.html` Actually Uses vs. Unused Files

The standalone bilingual `index.html` is **self-contained** (all CSS, SVG lab logic, checkpoint modals, translations, and quiz data are embedded inline). At runtime in the browser, it only fetches **4 external media files**:

### 1. Directly Used by `index.html` at Runtime (KEEP)

| File | Location | Role in `index.html` |
| :--- | :--- | :--- |
| **`index.html`** | Root (`buffer_l6/index.html`) or `lesson/index.html` | Main bilingual interactive lesson page (hero, video player, SVG lab, quiz, pitfalls). |
| **`final.mp4`** | `lesson/final.mp4` | Primary lesson video loaded by `<video id="lesson-video">` (checked after `final1.mp4`). |
| **`van_ginneken.en.vtt`** | `lesson/van_ginneken.en.vtt` | English WebVTT subtitle track (`srclang="en"`). |
| **`van_ginneken.zh.vtt`** | `lesson/van_ginneken.zh.vtt` | Simplified Chinese WebVTT subtitle track (`srclang="zh"`). |
| **`slides.pdf`** | `lesson/slides.pdf` | Linked by the header **Slides** icon and video toolbar **Download Slides** button. |

---

### 2. Build-Time & Pipeline Scripts (Useful for Regenerating Media, Not Needed at Runtime)

These files generate the audio, subtitles, slides, and video during authoring, so keep them in your source repo if you plan to edit the script or re-render:

| Path | Purpose |
| :--- | :--- |
| `lesson/van_ginneken_script.txt` | Master timestamped narration script (`[M:SS.ss]`) used to synthesize audio and captions. |
| `lesson/tts.py` | Synthesizes timed TTS audio lines (`edge-tts` + `ffmpeg`) and outputs `out/timings.json`. |
| `lesson/vtt.py` | Generates `.en.vtt` / `.zh.vtt` subtitle files from script/timings. |
| `slides.py` | Exports the presentation deck to `lesson/slides.pdf`. |
| `scripts/render.py`, `scripts/mix.py` | Renders visual frames and mixes narration + background audio into the final `.mp4`. |
| `build_full.sh`, `render_full.py` | End-to-end build pipeline scripts for rendering the full lesson package. |
| `lesson/serve.py`, `scripts/serve.py` | Local Python HTTP development server helpers. |

---

### 3. Unused / Legacy / Intermediate Artifacts (Safe to Archive or Remove for Deployment)

`index.html` **never loads or references** any of the following files:

| Path | Why It Is Not Needed by `index.html` |
| :--- | :--- |
| `assets/*` (`example_cong.html`, `example_main.js`, `head_helpers.html`, `player.tpl.html`) | Template/reference files from an earlier multi-file player scaffold; `index.html` has its own built-in player and styles. |
| `source/*` (`build.py`, `captions.zh.json`, `labs.js`, `lesson.json`, `model.js`, `pronounce.json`, `ptest.py`, `scenes.js`, `timeline.js`, `templates/`) | Old modular template generator sources; superseded by the self-contained `index.html`. |
| `index_full.html`, `index_full_run.html` | Previous full-build HTML snapshots/variants replaced by `index.html`. |
| `quiz.json` | Standalone JSON copy of the quiz; `index.html` embeds the full bilingual `QUIZ_BANK` directly in `<script>`. |
| `SKILL.md` | Authoring/agent documentation guide, not part of the web app. |
| `buffer_insertion.mp4`, `lesson/van_ginneken_narrated.mp4` | Intermediate/alternate video renders (`index.html` specifically looks for `final1.mp4` or `final.mp4`). |
| `lesson/narration.wav`, `lesson/transcript.md`, `lesson/transcript.txt` | Intermediate audio and plain-text transcripts used before muxing `final.mp4` and `.vtt`. |
| `lesson/out/`, `scripts/out/`, `scripts/fonts.txt` | Temporary build output folders and font cache from TTS/rendering runs. |

---

## Minimal Deployment Bundle

If you are packaging this lesson for production hosting or an LMS, you only need these **5 files**:

```text
buffer_l6/
├── index.html
└── lesson/
    ├── final.mp4
    ├── slides.pdf
    ├── van_ginneken.en.vtt
    └── van_ginneken.zh.vtt
```# buffer_insertion
