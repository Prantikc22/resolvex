const $ = (id) => document.getElementById(id);
let context = { selection: "", app: null, title: null, meeting: null };
const QUICK = ["What should I say?", "Summarise so far", "What questions should I ask?", "What have I committed to?"];
let screenshot = null;
let conversationId = null;

function chips() {
  const el = $("ctx");
  el.innerHTML = "";
  if (context.selection) {
    const c = document.createElement("span");
    c.className = "chip";
    c.innerHTML = `Selected text · ${context.selection.length} chars <button aria-label="Remove">×</button>`;
    c.querySelector("button").onclick = () => { context.selection = ""; chips(); };
    el.appendChild(c);
  }
  if (context.meeting) {
    const c = document.createElement("span");
    c.className = "chip live";
    c.innerHTML = `<span class="live-dot"></span> Using live transcript · ${context.meeting.title}`;
    el.appendChild(c);
  }
  const quick = $("quick");
  quick.innerHTML = "";
  if (context.meeting) {
    for (const q of QUICK) {
      const b = document.createElement("button");
      b.textContent = q;
      b.onclick = () => { $("input").value = q; send(); };
      quick.appendChild(b);
    }
  }
  if (screenshot) {
    const c = document.createElement("span");
    c.className = "chip screen";
    c.innerHTML = `<span class="live-dot"></span> Screen attached — sent only with your next question <button aria-label="Remove">×</button>`;
    c.querySelector("button").onclick = () => { screenshot = null; chips(); };
    el.appendChild(c);
  }
}

function renderAnswer(container, message) {
  const p = document.createElement("div");
  p.className = "a";
  const parts = message.content.split(/(\[\d{1,2}\])/g);
  for (const part of parts) {
    const m = /^\[(\d{1,2})\]$/.exec(part);
    if (m) {
      const s = document.createElement("span");
      s.className = "cite";
      s.textContent = m[1];
      p.appendChild(s);
    } else p.appendChild(document.createTextNode(part));
  }
  container.appendChild(p);
  if (message.citations?.length) {
    const src = document.createElement("div");
    src.className = "sources";
    src.textContent = message.citations.map((c) => `[${c.ref}] ${c.title}`).join(" · ");
    container.appendChild(src);
  }
  const row = document.createElement("div");
  row.className = "row";
  const insert = document.createElement("button");
  insert.className = "btn btn-ink";
  insert.textContent = "Insert at cursor";
  insert.onclick = () => window.rx.insert(message.content.replace(/\s*\[\d{1,2}\]/g, ""));
  const copy = document.createElement("button");
  copy.className = "btn btn-line";
  copy.textContent = "Copy";
  copy.onclick = () => navigator.clipboard.writeText(message.content.replace(/\s*\[\d{1,2}\]/g, ""));
  row.append(insert, copy);
  if (message.plan_id) {
    const open = document.createElement("button");
    open.className = "btn btn-line";
    open.textContent = "Review steps";
    open.onclick = () => window.rx.openWeb(`/app/tasks?tab=actions&plan=${message.plan_id}`);
    row.append(open);
  }
  container.appendChild(row);
}

async function send() {
  const message = $("input").value.trim();
  if (!message) return;
  $("empty")?.remove();
  const q = document.createElement("div");
  q.className = "q";
  q.textContent = message;
  $("thread").appendChild(q);
  const a = document.createElement("div");
  a.innerHTML = '<span class="label">Thinking…</span>';
  $("thread").appendChild(a);
  $("thread").scrollTop = 1e9;
  $("input").value = "";
  const result = await window.rx.ask({ message, conversationId, selection: context.selection, screenshot, app: context.app, title: context.title, meetingCaptureId: context.meeting?.captureId });
  a.innerHTML = "";
  if (result.error) {
    a.innerHTML = `<p class="err"></p>`;
    a.querySelector(".err").textContent = result.error;
    return;
  }
  conversationId = result.conversationId;
  screenshot = null;
  chips();
  renderAnswer(a, result.message);
  $("thread").scrollTop = 1e9;
}

window.rx.onAssistant((payload) => {
  context = { selection: payload.selection, app: payload.app, title: payload.title, meeting: payload.meeting };
  conversationId = null;
  screenshot = null;
  $("app").textContent = payload.app || "your screen";
  $("thread").innerHTML = '<div class="empty" id="empty"><span class="serif">What do you need?</span>Ask about the selected text, share your screen, or ask your memory. Nothing is captured until you choose.</div>';
  chips();
  $("input").focus();
});

$("share").onclick = async () => {
  const r = await window.rx.captureScreen();
  if (r.error) {
    const e = document.createElement("p");
    e.className = "err";
    e.textContent = r.error;
    $("thread").appendChild(e);
    return;
  }
  screenshot = r.image;
  chips();
};
$("send").onclick = send;
$("close").onclick = () => window.rx.closeAssistant();
$("input").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    send();
  }
});
document.addEventListener("keydown", (e) => e.key === "Escape" && window.rx.closeAssistant());
