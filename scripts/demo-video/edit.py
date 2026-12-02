"""Cut the raw session into a ~42s demo. Waiting is sped up and labelled on screen."""
import json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
m = {x["name"]: x["t"] - 0.2 for x in json.load(open("marks.json"))}  # video starts ~0.2s after t0
FONT = "/System/Library/Fonts/Supplemental/Arial.ttf"

# (start, end, speed, label)
segs = [
    (m["record-page"] - 0.4, m["recording"], 1.0, "Start a meeting · No bot joins"),
    (m["recording"], m["stopped"], 4.0, "A real call being recorded · 4× speed"),
    (m["stopped"], m["notes-ready"], 6.0, "Transcribing and writing notes · 6× speed"),
    (m["notes-ready"], m["notes-read"], 1.0, "Decision kept with the exact quote"),
    (m["ask-page"], m["answered"], 1.6, "Ask your memory · 1.6× speed"),
    (m["answered"], m["planned"], 1.0, "Answer cites the meeting it came from"),
    (m["planned"], m["plan-ready"], 3.0, "Ask it to follow up · 3× speed"),
    (m["plan-ready"], m["end"], 1.0, "Reminder approved and created · email stays a draft until you approve"),
]

parts, labels = [], []
for i, (a, b, sp, label) in enumerate(segs):
    parts.append(f"[0:v]trim=start={a:.2f}:end={b:.2f},setpts=(PTS-STARTPTS)/{sp},fps=30[v{i}]")
    labels.append(label)
concat = "".join(f"[v{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0[cat]"

# label timeline in output time
t, draws, timeline = 0.0, [], []
for (a, b, sp, label) in segs:
    d = (b - a) / sp
    safe = label.replace(":", r"\:").replace("'", "’")
    draws.append(
        f"drawtext=fontfile={FONT}:text='{safe}':enable='between(t,{t:.2f},{t + d:.2f})':"
        "x=(w-text_w)/2:y=h-64:fontsize=24:fontcolor=white:box=1:boxcolor=0x141413@0.82:boxborderw=14"
    )
    timeline.append((t, t + d, label))
    t += d
graph = ";".join(parts + [concat, "[cat]format=yuv420p[out]"])
json.dump([{"start": round(x[0],2), "end": round(x[1],2), "label": x[2]} for x in timeline], open("chapters.json","w"), indent=1)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "session.webm", "-filter_complex", graph, "-map", "[out]",
                "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-movflags", "+faststart", "demo.mp4"], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "14", "-i", "demo.mp4", "-frames:v", "1", "-q:v", "3", "poster.jpg"], check=True)
print(f"duration ≈ {t:.1f}s")
