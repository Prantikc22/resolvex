#!/bin/bash
# Builds a short two-person "meeting" from macOS voices, with natural gaps.
set -euo pipefail
cd "$(dirname "$0")"
rm -f part_*.wav list.txt
ffmpeg -y -loglevel error -f lavfi -i anullsrc=r=48000:cl=mono -t 0.7 gap.wav
i=0
while IFS='|' read -r voice text; do
  i=$((i+1))
  say -v "$voice" -r 182 -o "part_$i.aiff" "$text"
  ffmpeg -y -loglevel error -i "part_$i.aiff" -ar 48000 -ac 1 "part_$i.wav"
  rm "part_$i.aiff"
  echo "file 'part_$i.wav'" >> list.txt
  echo "file 'gap.wav'" >> list.txt
done <<'EOF'
Samantha|Thanks for making time. Honestly, the monthly plan is getting expensive for us at Meridian.
Daniel|That makes sense. What if we moved you to the annual plan, starting in March?
Samantha|Let's do annual, starting March. Can you send me a revised quote?
Daniel|Yes. I'll get the revised quote to you by Thursday.
Samantha|Great. One more thing. We need single sign-on, so please check whether annual includes S S O.
Daniel|Good question. I'll confirm S S O by Friday.
EOF
ffmpeg -y -loglevel error -f concat -safe 0 -i list.txt -c copy meeting_raw.wav
# Pad with silence so the fake mic goes quiet after the conversation instead of looping it.
ffmpeg -y -loglevel error -i meeting_raw.wav -af "apad" -t 34 meeting.wav
ffprobe -v error -show_entries format=duration -of csv=p=0 meeting_raw.wav
