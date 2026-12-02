const $ = (id) => document.getElementById(id);
let items = [];
let active = 0;
let busy = false;

function render() {
  $("list").innerHTML = "";
  items.forEach((t, i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.className = i === active ? "active" : "";
    b.innerHTML = `<span><span class="name"></span><br><span class="hint"></span></span><span class="tag ${t.local ? "local" : ""}">${t.local ? "on device" : "AI"}</span>`;
    b.querySelector(".name").textContent = `${i < 9 ? `${i + 1}  ` : ""}${t.label}`;
    b.querySelector(".hint").textContent = t.hint;
    b.onclick = () => apply(t.id);
    li.appendChild(b);
    $("list").appendChild(li);
  });
}

async function apply(id, instruction) {
  if (busy) return;
  busy = true;
  $("err").textContent = "";
  $("go").textContent = "…";
  const result = await window.rx.applyTransform({ id, instruction });
  busy = false;
  $("go").textContent = "Paste";
  if (result?.error) $("err").textContent = result.error;
}

window.rx.onPalette(({ text, app, kind, suggestions }) => {
  $("app").textContent = app || "this app";
  $("kind").textContent = kind;
  $("preview").textContent = text.slice(0, 600);
  items = suggestions.filter((s) => s.id !== "custom");
  active = 0;
  $("instruction").value = "";
  $("err").textContent = "";
  render();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") return window.rx.closePalette();
  if (document.activeElement === $("instruction")) {
    if (e.key === "Enter" && $("instruction").value.trim()) apply("custom", $("instruction").value.trim());
    return;
  }
  if (e.key === "ArrowDown") { active = Math.min(items.length - 1, active + 1); render(); }
  if (e.key === "ArrowUp") { active = Math.max(0, active - 1); render(); }
  if (e.key === "Enter" && items[active]) apply(items[active].id);
  const n = Number(e.key);
  if (n >= 1 && n <= 9 && items[n - 1]) apply(items[n - 1].id);
});

$("go").onclick = () => ($("instruction").value.trim() ? apply("custom", $("instruction").value.trim()) : items[active] && apply(items[active].id));

// Hold the mic to speak an instruction; released → applied.
const mic = $("mic");
async function stopListening() {
  if (!mic.classList.contains("on")) return;
  mic.classList.remove("on");
  const r = await window.rx.listen("stop");
  if (r.error) return ($("err").textContent = r.error);
  if (r.text) {
    $("instruction").value = r.text;
    apply("custom", r.text);
  }
}
mic.onpointerdown = async () => {
  const r = await window.rx.listen("start");
  if (r.error) return ($("err").textContent = r.error);
  mic.classList.add("on");
};
mic.onpointerup = stopListening;
mic.onpointerleave = stopListening;
