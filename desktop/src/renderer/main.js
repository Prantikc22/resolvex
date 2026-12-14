const $ = (id) => document.getElementById(id);
let status = null;
let tab = "home";
let meetTick = null;

const IS_MAC = window.rx.os === "darwin";
const pretty = (a) => IS_MAC
  ? (a || "").replace("CommandOrControl", "⌘").replace("Control", "⌃").replace("Alt", "⌥").replace("Shift", "⇧").replace(/\+/g, " ")
  : (a || "").replace("CommandOrControl", "Ctrl").replace("Control", "Ctrl").replace(/\+/g, " + ");

// Windows: same app, Windows words and keys.
if (!IS_MAC) {
  document.body.classList.add("os-win");
  const swap = [["Right ⌥ Option", "Right Alt"], ["Right ⌘ Command", "Right Windows key"], ["Right ⌃ Control", "Right Ctrl"], ["Right ⌥", "Right Alt"], ["hold ⌥", "hold Right Alt"], ["this Mac", "this PC"], ["On this Mac", "On this PC"], ["not guaranteed on every macOS version", "needs Windows 10 (2004) or later"]];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    let t = n.nodeValue;
    for (const [a, b] of swap) t = t.split(a).join(b);
    if (t !== n.nodeValue) n.nodeValue = t;
  }
  document.querySelectorAll("option").forEach((o) => { for (const [a, b] of swap) o.textContent = o.textContent.split(a).join(b); });
}

function pill(el, state, labels, onClick) {
  el.innerHTML = "";
  const c = document.createElement("button");
  c.className = `chip ${state === "granted" || state === true ? "ok" : state === "denied" ? "bad" : "warn"}`;
  c.textContent = state === "granted" || state === true ? "Allowed" : labels;
  if (!(state === "granted" || state === true)) c.onclick = onClick;
  el.appendChild(c);
}

function show() {
  const signedIn = status?.signedIn;
  $("signin").classList.toggle("hidden", Boolean(signedIn));
  for (const t of ["home", "meeting", "settings"]) $(`tab-${t}`).classList.toggle("hidden", !signedIn || tab !== t);
  document.querySelectorAll("aside [data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
}

async function refresh() {
  status = await window.rx.status();
  if (Date.now() - inboxLoadedAt > 60_000) void loadInbox();
  const s = status.settings;
  $("who").textContent = status.me ? `Signed in · ${status.me.user.email || status.me.user.name || ""} · ${status.me.workspace.plan === "pro" ? "Pro" : "Free"}` : "";
  $("kDict").textContent = pretty(s.dictationShortcut);
  $("kPaste").textContent = pretty(s.smartPasteShortcut);
  $("kAsk").textContent = pretty(s.assistantShortcut);
  $("kNote").textContent = pretty(s.voiceNoteShortcut);
  const p = status.permissions;
  pill($("pMic"), p.microphone, "Allow", () => window.rx.requestPermission("microphone").then(refresh));
  pill($("pAx"), p.accessibility, "Open settings", () => window.rx.requestPermission("accessibility"));
  pill($("pScreen"), p.screen, "Open settings", () => window.rx.openPane("screen"));
  $("sMode").value = s.writingMode;
  $("sEngine").value = s.engine;
  $("sLang").value = s.language;
  $("sPtt").value = s.pushToTalkKey;
  $("sRestore").checked = s.restoreClipboard;
  $("sDict").value = s.dictationShortcut;
  $("sPaste").value = s.smartPasteShortcut;
  $("sAsk").value = s.assistantShortcut;
  $("sNote").value = s.voiceNoteShortcut;
  $("sLogin").checked = s.launchAtLogin;
  $("sDetect").checked = s.meetingDetection !== false;
  $("sPrivate").checked = Boolean(s.privateOverlay);
  $("sSounds").checked = s.sounds !== false;
  $("sCoach").checked = s.liveCoach !== false;
  $("sApi").textContent = s.apiUrl;
  $("sVersion").textContent = status.version;
  $("asrInfo").textContent = status.asr.label;
  [...$("sEngine").options].find((o) => o.value === "local").disabled = !status.asr.supported;
  $("queueNote").textContent = status.pending ? `${status.pending} recording piece(s) waiting to upload.` : "";
  renderMeeting(status.meeting);
  show();
}

function renderMeeting(m) {
  $("meetIdle").classList.toggle("hidden", Boolean(m?.active));
  $("meetLive").classList.toggle("hidden", !m?.active);
  clearInterval(meetTick);
  if (m?.active) {
    $("meetLabel").textContent = m.finishing ? "Finishing — uploading the last section" : `Recording · ${m.title || "Meeting"}`;
    $("meetChannels").textContent = m.system ? "Channels: your mic (You) + meeting audio (Others)" : "Channel: your microphone only";
    const tick = () => {
      const s = Math.floor((Date.now() - m.startedAt) / 1000);
      $("meetTimer").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };
    tick();
    meetTick = setInterval(tick, 1000);
    tab = "meeting";
    show();
  }
}

document.querySelectorAll("aside [data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab; show(); }));
$("openWeb").onclick = () => window.rx.openWeb("/app");
$("inboxOpen").onclick = () => window.rx.openWeb("/app/inbox-closer");

// Inbox Closer at a glance: how many replies are owed, and the top two.
let inboxLoadedAt = 0;
async function loadInbox() {
  if (!status?.signedIn) return;
  inboxLoadedAt = Date.now();
  const o = await window.rx.overview();
  const ic = o?.inboxCloser;
  $("inboxCard").classList.toggle("hidden", !ic);
  if (!ic) return;
  const total = ic.youOwe + ic.owedToYou;
  $("inboxHead").textContent = !ic.connected
    ? "How many replies do you owe? Find out free."
    : total === 0
      ? "Inbox closed. Nobody is waiting on you."
      : `${ic.youOwe} ${ic.youOwe === 1 ? "reply" : "replies"} you owe · ${ic.owedToYou} waiting on others`;
  $("inboxOpen").textContent = ic.connected ? "Open" : "Connect inbox";
  const top = $("inboxTop");
  top.textContent = "";
  for (const t of ic.top.slice(0, 2)) {
    const row = document.createElement("div");
    row.className = "row";
    const who = document.createElement("span");
    who.textContent = `${t.name || "Someone"} — ${t.reason || t.subject || ""}`;
    row.appendChild(who);
    top.appendChild(row);
  }
}
setInterval(loadInbox, 15 * 60_000);
$("signinBtn").onclick = async () => {
  $("signinErr").textContent = "";
  const r = await window.rx.signIn();
  if (r.error) return ($("signinErr").textContent = r.error);
  $("code").textContent = r.code;
  $("codeBox").classList.remove("hidden");
};
window.rx.onAuth(async ({ status: s }) => {
  if (s === "signed_in") await refresh();
  if (s === "expired") {
    $("codeBox").classList.add("hidden");
    $("signinErr").textContent = "That code expired. Try again.";
  }
});
$("signout").onclick = async () => { await window.rx.signOut(); await refresh(); };
$("meetStart").onclick = async () => {
  $("meetErr").textContent = "";
  $("meetStart").disabled = true;
  const r = await window.rx.startMeeting({ title: $("meetTitle").value.trim(), consent: $("meetConsent").checked, includeSystem: $("meetSystem").checked });
  $("meetStart").disabled = false;
  if (r.error) $("meetErr").textContent = r.error;
};
$("meetStop").onclick = async () => {
  $("meetStop").disabled = true;
  const r = await window.rx.stopMeeting();
  $("meetStop").disabled = false;
  if (r.error) $("meetErr").textContent = r.error;
  $("meetConsent").checked = false;
  await refresh();
};
window.rx.onMeeting(renderMeeting);
window.rx.onQueue(({ pending, error }) => ($("queueNote").textContent = pending ? `${pending} recording piece(s) waiting to upload.${error ? ` ${error}` : ""}` : ""));
window.rx.onShortcutConflict((list) => ($("conflict").textContent = `Couldn't register: ${list.join(", ")} (used by another app?)`));
window.rx.onAsrProgress((p) => ($("asrInfo").textContent = `Downloading model… ${p}%`));

const save = (patch) => window.rx.saveSettings(patch).then(refresh);
$("sMode").onchange = (e) => save({ writingMode: e.target.value });
$("sEngine").onchange = async (e) => {
  await save({ engine: e.target.value });
  if (e.target.value === "local") {
    const r = await window.rx.warmAsr();
    $("asrInfo").textContent = r.error ? r.error : `${status.asr.label} · ready`;
  }
};
$("sLang").onchange = (e) => save({ language: e.target.value });
$("sPtt").onchange = (e) => save({ pushToTalkKey: e.target.value });
$("sRestore").onchange = (e) => save({ restoreClipboard: e.target.checked });
$("sLogin").onchange = (e) => save({ launchAtLogin: e.target.checked });
$("sDetect").onchange = (e) => save({ meetingDetection: e.target.checked });
$("sPrivate").onchange = (e) => save({ privateOverlay: e.target.checked });
$("sSounds").onchange = (e) => save({ sounds: e.target.checked });
$("sCoach").onchange = (e) => save({ liveCoach: e.target.checked });
window.rx.onMeetingSuggest(({ title }) => {
  tab = "meeting";
  show();
  $("meetTitle").value = title || "";
  $("meetConsent").focus();
});
for (const [id, key] of [["sDict", "dictationShortcut"], ["sPaste", "smartPasteShortcut"], ["sAsk", "assistantShortcut"], ["sNote", "voiceNoteShortcut"]]) {
  $(id).onchange = (e) => save({ [key]: e.target.value.trim() });
}
window.addEventListener("focus", refresh);
refresh();
