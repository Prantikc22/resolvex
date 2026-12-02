const pill = document.getElementById("pill");
const icon = document.getElementById("icon");
const msg = document.getElementById("msg");
const barsEl = document.getElementById("bars");
const N = 16;
const bars = Array.from({ length: N }, () => barsEl.appendChild(document.createElement("i")));
let level = 0;
let listening = false;
let t = 0;

function frame() {
  t += 1;
  bars.forEach((bar, i) => {
    const center = 1 - Math.abs(i - N / 2) / (N / 2);
    const jitter = 0.55 + 0.45 * Math.sin(t / 4 + i * 1.7);
    const h = listening ? 3 + Math.min(1, level * 1.4) * 22 * (0.35 + 0.65 * center) * jitter : 3;
    bar.style.height = `${h.toFixed(1)}px`;
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.rx.onHudLevel((v) => (level = level * 0.4 + v * 0.6));

// Soft, short cues — the "satisfying click" of starting and finishing.
let audio = null;
function tone(freqs, duration = 0.09, gain = 0.05) {
  try {
    audio = audio || new AudioContext();
    const t = audio.currentTime;
    freqs.forEach((f, i) => {
      const osc = audio.createOscillator();
      const g = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.06);
      g.gain.linearRampToValueAtTime(gain, t + i * 0.06 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + duration);
      osc.connect(g).connect(audio.destination);
      osc.start(t + i * 0.06);
      osc.stop(t + i * 0.06 + duration + 0.02);
    });
  } catch {}
}
let lastStatus = "hidden";
window.rx.onHud(({ status, message, words, app, sounds = true }) => {
  if (sounds && status !== lastStatus) {
    if (status === "listening") tone([660, 880]);
    if (status === "inserted") tone([880, 1320], 0.12, 0.04);
    if (status === "error") tone([330, 247], 0.14, 0.04);
  }
  lastStatus = status;
  if (status === "hidden") {
    pill.classList.remove("show");
    listening = false;
    return;
  }
  listening = status === "listening";
  barsEl.style.display = status === "listening" || status === "working" ? "flex" : "none";
  icon.innerHTML =
    status === "listening" ? '<span class="live-dot"></span>'
    : status === "working" ? '<span class="spinner"></span>'
    : status === "inserted" ? '<span class="ok">✓</span>'
    : status === "error" ? '<span class="err">!</span>'
    : '<span>·</span>';
  msg.textContent =
    message ??
    (status === "listening" ? `Listening${app ? ` · ${app}` : ""}`
      : status === "working" ? "Writing…"
      : status === "inserted" ? `Inserted${words ? ` · ${words} words` : ""} · ${window.rx?.os === "darwin" ? "⌘Z" : "Ctrl+Z"} to undo`
      : "");
  requestAnimationFrame(() => pill.classList.add("show"));
});
