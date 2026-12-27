// ResolveX desktop — main process.
// Owns global shortcuts, the dictation state machine, Smart Paste, the
// context assistant, meeting capture and device sign-in. Every capture is
// user-initiated and visibly indicated; nothing records in the background.
const { app, BrowserWindow, Menu, Notification, Tray, clipboard, desktopCapturer, globalShortcut, ipcMain, screen, session, shell } = require("electron");
const os = require("node:os");
const path = require("node:path");
const { getSettings, setSettings, getToken, setToken } = require("./store");
const { request } = require("./api");
const platform = require("./platform");
const asr = require("./asr");
const queue = require("./queue");
const { encodeWav } = require("./wav");
const text = require("./shared/text");
const meetingDetector = require("./meetings");

const RENDERER = path.join(__dirname, "renderer");
const state = {
  dictation: "idle", // idle | listening | working
  dictationApp: null,
  meeting: null, // { captureId, startedAt, index, pieces, timer, title }
  me: null,
};
let tray = null;
let mainWin = null;
let engineWin = null;
let hudWin = null;
let paletteWin = null;
let assistantWin = null;
let hudTimer = null;
let coachWin = null;
let coachTimer = null;
let coach = null;
let lastQuestion = null;

// ---------------------------------------------------------------------------
// Windows
// ---------------------------------------------------------------------------

const prefs = { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false, sandbox: false };

function createEngine() {
  engineWin = new BrowserWindow({ show: false, width: 200, height: 200, webPreferences: { ...prefs, backgroundThrottling: false } });
  engineWin.loadFile(path.join(RENDERER, "engine.html"));
}

/** Private overlay: keep ResolveX panels out of screen shares and recordings. */
function applyPrivacy(win) {
  if (win && !win.isDestroyed()) win.setContentProtection(Boolean(getSettings().privateOverlay));
}
function applyPrivacyAll() {
  [hudWin, paletteWin, assistantWin, mainWin, coachWin].forEach(applyPrivacy);
}

function createHud() {
  hudWin = new BrowserWindow({
    width: 420,
    height: 72,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    focusable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    show: false,
    webPreferences: prefs,
  });
  hudWin.setAlwaysOnTop(true, "screen-saver");
  hudWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  hudWin.setIgnoreMouseEvents(true);
  hudWin.loadFile(path.join(RENDERER, "hud.html"));
  applyPrivacy(hudWin);
}

function positionHud() {
  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const { x, y, width, height } = display.workArea;
  hudWin.setBounds({ x: Math.round(x + width / 2 - 210), y: Math.round(y + height - 96), width: 420, height: 72 });
}

function hud(status, detail = {}) {
  if (!hudWin) return;
  clearTimeout(hudTimer);
  if (status === "hidden") {
    hudWin.webContents.send("hud", { status: "hidden" });
    hudTimer = setTimeout(() => hudWin.hide(), 220);
    return;
  }
  positionHud();
  hudWin.showInactive();
  hudWin.webContents.send("hud", { status, sounds: getSettings().sounds !== false, ...detail });
  if (status === "inserted" || status === "error" || status === "info") {
    hudTimer = setTimeout(() => hud("hidden"), status === "error" ? 4500 : 2400);
  }
}

function createMain() {
  mainWin = new BrowserWindow({
    width: 920,
    height: 640,
    minWidth: 760,
    minHeight: 520,
    title: "ResolveX",
    titleBarStyle: platform.isMac ? "hiddenInset" : "default",
    backgroundColor: "#ffffff",
    show: false,
    webPreferences: prefs,
  });
  mainWin.loadFile(path.join(RENDERER, "main.html"));
  mainWin.once("ready-to-show", () => mainWin.show());
  applyPrivacy(mainWin);
  mainWin.on("close", (e) => {
    if (!app.isQuitting) {
      e.preventDefault();
      mainWin.hide();
    }
  });
}

function showMain() {
  if (!mainWin || mainWin.isDestroyed()) createMain();
  else mainWin.show();
  mainWin.focus();
}

function floatingPanel(file, width, height) {
  const win = new BrowserWindow({
    width,
    height,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    transparent: true,
    hasShadow: true,
    vibrancy: undefined,
    webPreferences: prefs,
  });
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.loadFile(path.join(RENDERER, file));
  applyPrivacy(win);
  win.on("blur", () => {
    if (!win.webContents.isDevToolsOpened() && !win.__pinned) win.hide();
  });
  return win;
}

function centerTop(win) {
  const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
  const { x, y, width } = display.workArea;
  const [w] = win.getSize();
  win.setPosition(Math.round(x + width / 2 - w / 2), Math.round(y + 120));
}

/** Gives focus back to the app the user was in before a panel opened. */
async function returnFocus(win) {
  win.hide();
  if (platform.isMac) app.hide();
  await new Promise((r) => setTimeout(r, 160));
}

// ---------------------------------------------------------------------------
// Audio engine bridge
// ---------------------------------------------------------------------------

let engineCalls = 0;
const engineReplies = new Map();
function engine(command, payload = {}) {
  const id = ++engineCalls;
  return new Promise((resolve, reject) => {
    engineReplies.set(id, { resolve, reject });
    engineWin.webContents.send("engine:command", { id, command, ...payload });
    setTimeout(() => {
      if (engineReplies.has(id)) {
        engineReplies.delete(id);
        reject(new Error("The audio engine didn't respond."));
      }
    }, 20_000);
  });
}
ipcMain.on("engine:reply", (_e, { id, error, ...data }) => {
  const entry = engineReplies.get(id);
  if (!entry) return;
  engineReplies.delete(id);
  if (error) entry.reject(Object.assign(new Error(error), { code: data.code }));
  else entry.resolve(data);
});
ipcMain.on("engine:level", (_e, level) => {
  if (hudWin?.isVisible()) hudWin.webContents.send("hud:level", level);
  if (paletteWin?.isVisible()) paletteWin.webContents.send("palette:level", level);
});

function toFloat32(buffer) {
  return buffer ? new Float32Array(buffer.buffer ? buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) : buffer) : new Float32Array();
}

// ---------------------------------------------------------------------------
// Dictation
// ---------------------------------------------------------------------------

function signedIn() {
  return Boolean(getToken());
}

async function ensureReady() {
  if (!signedIn()) {
    showMain();
    hud("error", { message: "Sign in to ResolveX first" });
    return false;
  }
  const perms = platform.permissions();
  if (perms.microphone !== "granted") {
    const ok = await platform.requestPermission("microphone");
    if (!ok) {
      hud("error", { message: "Microphone access is off — enable it in System Settings" });
      platform.openPrivacyPane("microphone");
      return false;
    }
  }
  return true;
}

async function startDictation() {
  if (state.dictation !== "idle" || state.meeting) return;
  if (!(await ensureReady())) return;
  state.dictation = "listening";
  state.dictationApp = await platform.frontmostApp();
  hud("listening", { app: state.dictationApp?.name });
  try {
    await engine("start", { mode: "dictation" });
  } catch (error) {
    state.dictation = "idle";
    hud("error", { message: error.code === "permission" ? "Microphone access is blocked" : "Couldn't start the microphone" });
  }
}

async function transcribeSamples(samples, { purpose = "dictation" } = {}) {
  const settings = getSettings();
  const cap = asr.capability();
  const wantLocal = settings.engine === "local" && cap.supported;
  const form = new FormData();
  form.set("mode", purpose === "dictation" ? settings.writingMode : "natural");
  form.set("app", state.dictationApp?.name || "");
  form.set("clientId", `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  if (settings.language !== "auto") form.set("language", settings.language);
  if (purpose !== "dictation") form.set("purpose", purpose);

  if (wantLocal) {
    const local = await asr.transcribe(samples, { language: settings.language, onProgress: (p) => hud("working", { message: `Downloading on-device model ${p}%` }) });
    form.set("text", local.text);
  } else {
    form.set("audio", new Blob([encodeWav(samples)], { type: "audio/wav" }), "dictation.wav");
  }
  try {
    return await request("/api/voice/transcribe", { method: "POST", form, timeoutMs: 45_000 });
  } catch (error) {
    // Offline or provider trouble: fall back to fully on-device if possible.
    if ((error.status === 0 || error.status >= 500) && !wantLocal && settings.engine !== "cloud" && cap.supported) {
      const local = await asr.transcribe(samples, { language: settings.language });
      return { text: text.cleanDictation(local.text), raw: local.text, engine: "local-offline" };
    }
    throw error;
  }
}

async function stopDictation() {
  if (state.dictation !== "listening") return;
  state.dictation = "working";
  hud("working");
  try {
    const { samples } = await engine("stop");
    const audio = toFloat32(samples);
    if (audio.length < 16000 * 0.35) {
      hud("hidden");
      return;
    }
    const result = await transcribeSamples(audio);
    if (!result.text) {
      hud("info", { message: "Didn't catch that" });
      return;
    }
    // Spoken edit of selected text: "make this shorter".
    const intent = text.classify(result.raw || result.text);
    if (intent.type === "rewrite") {
      const selection = await platform.readSelection();
      if (selection.trim()) {
        hud("working", { message: "Rewriting selection" });
        const rewritten = await request("/api/text/rewrite", { method: "POST", json: { text: selection, instruction: result.raw || result.text, app: state.dictationApp?.name } });
        await platform.pasteText(rewritten.text, { restore: getSettings().restoreClipboard });
        hud("inserted", { message: "Selection rewritten · ⌘Z to undo" });
        return;
      }
    }
    if (!platform.permissions().accessibility) {
      clipboard.writeText(result.text);
      hud("error", { message: "Copied — allow Accessibility to paste automatically" });
      platform.requestPermission("accessibility");
      return;
    }
    await platform.pasteText(result.text, { restore: getSettings().restoreClipboard });
    hud("inserted", { words: result.text.split(/\s+/).length, app: state.dictationApp?.name });
  } catch (error) {
    hud("error", { message: error.message?.slice(0, 80) || "Dictation failed" });
  } finally {
    state.dictation = "idle";
  }
}

async function toggleDictation() {
  if (state.dictation === "listening") await stopDictation();
  else if (state.dictation === "idle") await startDictation();
}

// Push-to-talk (hold Right Option) via a global key hook, when permitted.
function setupPushToTalk() {
  let hook;
  try {
    ({ uIOhook: hook } = require("uiohook-napi"));
  } catch {
    console.warn("[ptt] key hook unavailable; using the toggle shortcut only");
    return;
  }
  const { UiohookKey } = require("uiohook-napi");
  const keyCode = { RightAlt: UiohookKey.AltRight, RightCtrl: UiohookKey.CtrlRight, RightCmd: UiohookKey.MetaRight }[getSettings().pushToTalkKey];
  if (!keyCode) return;
  let downAt = 0;
  let otherKey = false;
  hook.on("keydown", (e) => {
    if (e.keycode === keyCode) {
      if (downAt) return;
      downAt = Date.now();
      otherKey = false;
      // Start slightly delayed so ⌥-shortcuts (⌥+letter) don't trigger dictation.
      setTimeout(() => {
        if (downAt && !otherKey) void startDictation();
      }, 180);
    } else if (downAt) {
      otherKey = true;
    }
  });
  hook.on("keyup", (e) => {
    if (e.keycode !== keyCode) return;
    downAt = 0;
    if (state.dictation === "listening") void stopDictation();
  });
  try {
    hook.start();
  } catch (error) {
    console.warn("[ptt] could not start key hook", error.message);
  }
}

// ---------------------------------------------------------------------------
// Smart Paste
// ---------------------------------------------------------------------------

async function openSmartPaste() {
  if (!signedIn()) return showMain();
  const clip = clipboard.readText();
  const appInfo = await platform.frontmostApp();
  if (!clip.trim()) {
    hud("info", { message: "Your clipboard has no text" });
    return;
  }
  state.dictationApp = appInfo;
  if (!paletteWin || paletteWin.isDestroyed()) paletteWin = floatingPanel("palette.html", 560, 420);
  const suggestions = text.suggestTransforms(clip, appInfo.name || "").map((id) => ({ ...text.transforms[id] }));
  const payload = { text: clip.slice(0, 20000), app: appInfo.name, kind: text.detectKind(clip), suggestions };
  centerTop(paletteWin);
  const send = () => paletteWin.webContents.send("palette:open", payload);
  if (paletteWin.webContents.isLoading()) paletteWin.webContents.once("did-finish-load", send);
  else send();
  paletteWin.show();
  paletteWin.focus();
}

ipcMain.handle("palette:apply", async (_e, { id, instruction, language }) => {
  const source = clipboard.readText();
  const transform = text.transforms[id];
  let output;
  if (transform?.local) {
    output = text.applyLocalTransform(id, source);
    if (output == null) return { error: "That doesn't fit what's on your clipboard." };
  } else {
    try {
      const result = await request("/api/smart-paste", { method: "POST", json: { text: source, transform: id, instruction, language, app: state.dictationApp?.name } });
      output = result.text;
    } catch (error) {
      return { error: error.message };
    }
  }
  if (!output) return { error: "Nothing came back. Try again." };
  await returnFocus(paletteWin);
  await platform.pasteText(output, { restore: getSettings().restoreClipboard });
  hud("inserted", { message: `${transform?.label ?? "Transformed"} · pasted` });
  return { ok: true };
});

ipcMain.handle("palette:listen", async (_e, action) => {
  if (action === "start") {
    if (!(await ensureReady())) return { error: "Microphone unavailable" };
    paletteWin.__pinned = true;
    await engine("start", { mode: "instruction" });
    return { ok: true };
  }
  try {
    const { samples } = await engine("stop");
    const audio = toFloat32(samples);
    if (audio.length < 16000 * 0.35) return { text: "" };
    const result = await transcribeSamples(audio, { purpose: "instruction" });
    return { text: result.raw || result.text };
  } catch (error) {
    return { error: error.message };
  } finally {
    paletteWin.__pinned = false;
  }
});

ipcMain.on("palette:close", () => paletteWin?.hide());

// ---------------------------------------------------------------------------
// Context assistant
// ---------------------------------------------------------------------------

async function openAssistant() {
  if (!signedIn()) return showMain();
  const appInfo = await platform.frontmostApp();
  const selection = platform.permissions().accessibility ? await platform.readSelection() : "";
  state.dictationApp = appInfo;
  if (!assistantWin || assistantWin.isDestroyed()) assistantWin = floatingPanel("assistant.html", 600, 560);
  centerTop(assistantWin);
  const payload = { app: appInfo.name, title: appInfo.title, selection: selection.slice(0, 20000), screenPermission: platform.permissions().screen, meeting: state.meeting ? { captureId: state.meeting.captureId, title: state.meeting.title } : null };
  const send = () => assistantWin.webContents.send("assistant:open", payload);
  if (assistantWin.webContents.isLoading()) assistantWin.webContents.once("did-finish-load", send);
  else send();
  assistantWin.show();
  assistantWin.focus();
}

ipcMain.handle("assistant:capture-screen", async () => {
  // Explicit, one-off snapshot of the display under the cursor — the panel
  // hides first so it isn't in the picture.
  if (platform.isMac && platform.permissions().screen !== "granted") {
    platform.openPrivacyPane("screen");
    return { error: "Allow Screen Recording for ResolveX in System Settings, then try again." };
  }
  assistantWin.__pinned = true;
  assistantWin.setOpacity(0);
  await new Promise((r) => setTimeout(r, 180));
  try {
    const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
    const sources = await desktopCapturer.getSources({ types: ["screen"], thumbnailSize: { width: 1440, height: Math.round((1440 * display.size.height) / display.size.width) } });
    const source = sources.find((s) => s.display_id === String(display.id)) ?? sources[0];
    if (!source) return { error: "No screen available to capture." };
    return { image: `data:image/jpeg;base64,${source.thumbnail.toJPEG(72).toString("base64")}` };
  } catch (error) {
    return { error: error.message };
  } finally {
    assistantWin.setOpacity(1);
    assistantWin.__pinned = false;
    assistantWin.focus();
  }
});

ipcMain.handle("assistant:ask", async (_e, { message, conversationId, selection, screenshot, app: appName, title, meetingCaptureId }) => {
  try {
    // Push the latest audio first so "what should I say?" sees the last few seconds.
    if (meetingCaptureId && state.meeting?.captureId === meetingCaptureId) {
      await shipPieces(false).catch(() => undefined);
      for (let i = 0; i < 40 && queue.pendingFor(meetingCaptureId) > 0; i += 1) await new Promise((r) => setTimeout(r, 200));
    }
    return await request("/api/assistant", {
      method: "POST",
      json: { message, conversationId, meetingCaptureId: meetingCaptureId || undefined, context: { selection: selection || null, screenshot: screenshot || null, appName: appName || null, windowTitle: title || null } },
      timeoutMs: 120_000,
    });
  } catch (error) {
    return { error: error.message, code: error.code };
  }
});

ipcMain.handle("assistant:insert", async (_e, value) => {
  await returnFocus(assistantWin);
  await platform.pasteText(value, { restore: getSettings().restoreClipboard });
  hud("inserted", { message: "Inserted · ⌘Z to undo" });
  return { ok: true };
});
ipcMain.on("assistant:close", () => assistantWin?.hide());

// ---------------------------------------------------------------------------
// Meetings
// ---------------------------------------------------------------------------

function broadcastMeeting(extra = {}) {
  const m = state.meeting;
  const payload = m ? { active: true, title: m.title, startedAt: m.startedAt, captureId: m.captureId, system: m.system, ...extra } : { active: false, ...extra };
  mainWin?.webContents.send("meeting:state", payload);
  tray?.setImage(platform.trayImage(Boolean(m)));
  tray?.setTitle(m ? " REC" : "");
  rebuildTrayMenu();
}

/** Transcribes on device (or hands audio to the uploader), one piece at a time and in order. */
function shipPiece({ channel, samples: raw, offsetMs }) {
  const m = state.meeting;
  if (!m) return Promise.resolve();
  const samples = toFloat32(raw);
  if (samples.length < 16000 * 0.5) return m.shipping;
  m.shipping = m.shipping.then(async () => {
    const settings = getSettings();
    const index = m.index++;
    const piece = { captureId: m.captureId, index, offsetMs, channel: m.system ? channel : "mixed" };
    m.pieces += 1;
    if (settings.engine === "local" && asr.capability().supported) {
      try {
        const out = await asr.transcribe(samples, { timestamps: true, language: settings.language });
        const segments = (out.chunks ?? [{ timestamp: [0], text: out.text }]).filter((c) => c.text.trim()).map((c) => ({ start_ms: offsetMs + Math.round((c.timestamp?.[0] ?? 0) * 1000), text: c.text.trim() }));
        queue.enqueue({ ...piece, segments });
        return;
      } catch (error) {
        console.warn("[meeting] local transcription failed, sending audio", error.message);
      }
    }
    queue.enqueue({ ...piece, wav: encodeWav(samples) });
  }).catch((error) => console.warn("[meeting]", error.message));
  return m.shipping;
}
// The audio engine sends a piece whenever someone pauses.
ipcMain.on("engine:piece", (_e, piece) => void shipPiece(piece));

/** Sends everything heard so far, without waiting for a pause. */
async function shipPieces(final = false) {
  const m = state.meeting;
  if (!m) return;
  const { pieces } = await engine(final ? "stop" : "take");
  for (const piece of pieces) void shipPiece(piece);
  await m.shipping;
}

/** Starts a recording that is saved to the user's memory — a meeting or a quick voice note.
 *  Runs in the background: no window or browser needs to be open. */
async function startCapture({ kind = "meeting", title, consent, includeSystem }) {
  if (state.meeting) return { error: "Already recording." };
  if (kind === "meeting" && !consent) return { error: "Confirm that participants know they're being recorded." };
  if (!(await ensureReady())) return { error: "Microphone unavailable." };
  try {
    const { capture } = await request("/api/captures", { method: "POST", json: { kind, title: title || undefined, live: true, ...(kind === "meeting" ? { consent: true } : {}), clientId: `desk-${Date.now()}` } });
    let system = false;
    try {
      const s = getSettings();
      const liveHelp = kind === "meeting" && s.liveCoach !== false;
      const started = await engine("start", { mode: "meeting", system: includeSystem, ...(liveHelp ? { minSeconds: text.livePieceSeconds(s.engine === "local") } : {}) });
      system = Boolean(started.system);
    } catch (error) {
      await request(`/api/captures/${capture.id}`, { method: "DELETE" }).catch(() => undefined);
      return { error: error.message };
    }
    state.meeting = { kind, captureId: capture.id, title: title || (kind === "meeting" ? "Meeting" : "Voice note"), startedAt: Date.now(), index: 0, pieces: 0, system, shipping: Promise.resolve() };
    if (kind === "meeting") startCoach(capture.id);
    broadcastMeeting();
    if (includeSystem && !system) new Notification({ title: "Recording your microphone only", body: "Meeting audio from other apps needs Screen & System Audio Recording permission. Others won't be transcribed." }).show();
    return { ok: true, system };
  } catch (error) {
    return { error: error.message };
  }
}

/** Stops the current recording, uploads what's left and asks the server to process it. */
async function stopCapture({ open = true } = {}) {
  const m = state.meeting;
  if (!m) return { error: "Nothing is recording." };
  coach?.stop();
  coach = null;
  coachWin?.hide();
  broadcastMeeting({ finishing: true });
  try {
    await shipPieces(true);
  } catch (error) {
    console.warn("[meeting] final piece", error.message);
  }
  state.meeting = null;
  broadcastMeeting({ finishing: true });
  await queue.drain();
  const deadline = Date.now() + 120_000;
  while (queue.pendingFor(m.captureId) > 0 && Date.now() < deadline) await new Promise((r) => setTimeout(r, 1500));
  if (queue.pendingFor(m.captureId) > 0) {
    broadcastMeeting();
    return { error: "Some audio is still uploading. It's saved on this Mac and will finish automatically; then open the meeting and press Process." };
  }
  try {
    await request(`/api/captures/${m.captureId}/finish`, { method: "POST", json: { durationSeconds: Math.round((Date.now() - m.startedAt) / 1000), expectedPieces: m.pieces } });
    broadcastMeeting();
    if (open) shell.openExternal(`${getSettings().apiUrl}/app/memory/${m.captureId}`);
    return { ok: true, captureId: m.captureId };
  } catch (error) {
    broadcastMeeting();
    return { error: error.message };
  }
}

ipcMain.handle("meeting:start", (_e, opts) => startCapture({ ...opts, kind: "meeting" }));
ipcMain.handle("meeting:stop", () => stopCapture());

/** One key, anywhere: start a voice note; press again to save it to memory. */
async function toggleVoiceNote() {
  if (!signedIn()) return hud("error", { message: "Sign in to ResolveX first" });
  if (state.meeting) {
    if (state.meeting.kind !== "voice_note") return hud("error", { message: "A meeting is recording — stop it first" });
    hud("working", { message: "Saving voice note…" });
    const r = await stopCapture({ open: false });
    if (r.error) return hud("error", { message: r.error.slice(0, 90) });
    new Notification({ title: "Voice note saved to ResolveX", body: "It's in your memory on every device. Click to open." }).on("click", () => shell.openExternal(`${getSettings().apiUrl}/app/memory/${r.captureId}`)).show();
    return hud("hidden");
  }
  if (!(await ensureReady())) return;
  const r = await startCapture({ kind: "voice_note" });
  if (r.error) return hud("error", { message: r.error.slice(0, 90) });
  hud("listening", { app: "Voice note — press again to save" });
}


queue.onChange((status) => mainWin?.webContents.send("queue:state", status));

// ---------------------------------------------------------------------------
// Sign-in (device authorization)
// ---------------------------------------------------------------------------

let linking = null;
ipcMain.handle("auth:start", async () => {
  try {
    const link = await request("/api/devices/link", { method: "POST", json: { deviceName: os.hostname().replace(/\.local$/, "") || "My Mac", platform: platform.isMac ? "macos" : platform.isWin ? "windows" : "linux" } });
    shell.openExternal(`${getSettings().apiUrl}/link?code=${encodeURIComponent(link.code)}`);
    linking = link;
    const started = Date.now();
    const poll = async () => {
      if (linking !== link) return;
      if (Date.now() - started > link.expiresIn * 1000) {
        mainWin?.webContents.send("auth:state", { status: "expired" });
        return;
      }
      try {
        const res = await request("/api/devices/link/poll", { method: "POST", json: { code: link.code, pollSecret: link.pollSecret } });
        if (res.status === "approved" && res.token) {
          setToken(res.token);
          linking = null;
          await refreshMe();
          mainWin?.webContents.send("auth:state", { status: "signed_in" });
          return;
        }
      } catch {
        /* keep polling */
      }
      setTimeout(poll, link.interval * 1000);
    };
    setTimeout(poll, 2000);
    return { code: link.code };
  } catch (error) {
    return { error: error.message };
  }
});

ipcMain.handle("auth:signout", async () => {
  setToken(null);
  state.me = null;
  rebuildTrayMenu();
  return { ok: true };
});

async function refreshMe() {
  if (!signedIn()) return null;
  try {
    state.me = await request("/api/me");
  } catch (error) {
    if (error.status === 401) state.me = null;
  }
  rebuildTrayMenu();
  return state.me;
}

// ---------------------------------------------------------------------------
// Main window API
// ---------------------------------------------------------------------------

ipcMain.handle("app:status", async () => ({
  signedIn: signedIn(),
  me: state.me ?? (await refreshMe()),
  permissions: platform.permissions(),
  settings: getSettings(),
  asr: asr.capability(),
  platform: process.platform,
  version: app.getVersion(),
  pending: queue.pending().length,
  meeting: state.meeting ? { active: true, title: state.meeting.title, startedAt: state.meeting.startedAt, system: state.meeting.system } : { active: false },
}));
ipcMain.handle("app:settings", (_e, patch) => {
  const before = getSettings();
  const next = setSettings(patch);
  if (patch.privateOverlay !== undefined) applyPrivacyAll();
  if (patch.launchAtLogin !== undefined) app.setLoginItemSettings({ openAtLogin: Boolean(patch.launchAtLogin), openAsHidden: true });
  if (["dictationShortcut", "smartPasteShortcut", "assistantShortcut", "voiceNoteShortcut"].some((k) => patch[k] && patch[k] !== before[k])) registerShortcuts();
  return next;
});
ipcMain.handle("app:permission", (_e, kind) => platform.requestPermission(kind));
ipcMain.handle("app:open-pane", (_e, kind) => platform.openPrivacyPane(kind));
ipcMain.handle("app:open-web", (_e, p = "/app") => shell.openExternal(`${getSettings().apiUrl}${p}`));
ipcMain.handle("app:overview", async () => {
  try {
    return await request("/api/overview", { timeoutMs: 20_000 });
  } catch {
    return null;
  }
});
ipcMain.handle("app:warm-asr", async () => {
  try {
    await asr.load((p) => mainWin?.webContents.send("asr:progress", p));
    return { ok: true };
  } catch (error) {
    return { error: error.message };
  }
});

// ---------------------------------------------------------------------------
// Shortcuts, tray, reminders
// ---------------------------------------------------------------------------

function registerShortcuts() {
  globalShortcut.unregisterAll();
  const s = getSettings();
  const failed = [];
  const reg = (accel, fn) => {
    try {
      if (accel && !globalShortcut.register(accel, fn)) failed.push(accel);
    } catch {
      failed.push(accel);
    }
  };
  reg(s.dictationShortcut, () => void toggleDictation());
  reg(s.smartPasteShortcut, () => void openSmartPaste());
  reg(s.assistantShortcut, () => void openAssistant());
  reg(s.voiceNoteShortcut, () => void toggleVoiceNote());
  if (failed.length) mainWin?.webContents.send("shortcuts:conflict", failed);
}

function rebuildTrayMenu() {
  if (!tray) return;
  const s = getSettings();
  const label = (a) => platform.isMac
    ? a.replace("CommandOrControl", "⌘").replace("Control", "⌃").replace("Alt", "⌥").replace("Shift", "⇧").replace(/\+/g, "")
    : a.replace("CommandOrControl", "Ctrl").replace("Control", "Ctrl");
  const pttName = platform.isMac ? "Right ⌥" : "Right Alt";
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: state.me ? `Signed in · ${state.me.user.email ?? state.me.user.name ?? ""}` : "Not signed in", enabled: false },
      { type: "separator" },
      { label: `Dictate — hold ${pttName} or ${label(s.dictationShortcut)}`, click: () => void toggleDictation(), enabled: signedIn() },
      { label: `Smart Paste — ${label(s.smartPasteShortcut)}`, click: () => void openSmartPaste(), enabled: signedIn() },
      { label: `Ask about screen — ${label(s.assistantShortcut)}`, click: () => void openAssistant(), enabled: signedIn() },
      { type: "separator" },
      state.meeting?.kind === "voice_note"
        ? { label: `■ Save voice note — ${label(s.voiceNoteShortcut)}`, click: () => void toggleVoiceNote() }
        : { label: `● Voice note — ${label(s.voiceNoteShortcut)}`, click: () => void toggleVoiceNote(), enabled: signedIn() && !state.meeting },
      state.meeting?.kind === "meeting"
        ? { label: "■ Stop meeting recording", click: () => showMain() }
        : { label: "● Record a meeting…", click: () => showMain(), enabled: signedIn() && !state.meeting },
      { type: "separator" },
      { label: "Open ResolveX on the web", click: () => shell.openExternal(`${s.apiUrl}/app`) },
      { label: "Settings…", click: () => showMain() },
      { type: "separator" },
      { label: "Quit ResolveX", click: () => app.quit() },
    ]),
  );
}

let lastPromptKey = null;
let lastPromptAt = 0;
function startMeetingDetection() {
  setInterval(async () => {
    if (!signedIn() || state.meeting || getSettings().meetingDetection === false) return;
    if (!platform.permissions().accessibility) return;
    const found = await meetingDetector.detect().catch(() => null);
    if (!found) return;
    if (found.key === lastPromptKey && Date.now() - lastPromptAt < 45 * 60_000) return;
    lastPromptKey = found.key;
    lastPromptAt = Date.now();
    const n = new Notification({ title: `${found.app} call detected`, body: "Record it with ResolveX? You'll confirm participants know first. Nothing records until you start.", silent: true });
    n.on("click", () => {
      showMain();
      mainWin.webContents.send("meeting:suggest", found);
    });
    n.show();
    hud("info", { message: `${found.app} call detected — click the notification to record` });
  }, 12_000);
}

// Live coach: when someone asks a question in the recorded call, suggest replies.
function showCoach(data) {
  if (!coachWin || coachWin.isDestroyed()) {
    coachWin = new BrowserWindow({ width: 360, height: 300, frame: false, transparent: true, resizable: false, focusable: false, skipTaskbar: true, alwaysOnTop: true, hasShadow: false, show: false, webPreferences: prefs });
    coachWin.setAlwaysOnTop(true, "screen-saver");
    coachWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    coachWin.loadFile(path.join(RENDERER, "coach.html"));
    applyPrivacy(coachWin);
  }
  const { x, y, width } = screen.getPrimaryDisplay().workArea;
  coachWin.setPosition(x + width - 380, y + 16);
  const send = async () => {
    coachWin.webContents.send("coach:show", data);
    // Fit the window to the card, so long suggestions are never cut off.
    const height = await coachWin.webContents.executeJavaScript('new Promise((r) => setTimeout(() => r(document.getElementById("card").offsetHeight + 20), 30))').catch(() => 300);
    if (coachWin && !coachWin.isDestroyed()) coachWin.setSize(360, Math.max(160, Math.min(560, Math.round(height))));
  };
  if (coachWin.webContents.isLoading()) coachWin.webContents.once("did-finish-load", () => void send());
  else void send();
  coachWin.showInactive();
  clearTimeout(coachTimer);
  coachTimer = setTimeout(() => {
    coachWin?.webContents.send("coach:hide");
    setTimeout(() => coachWin?.hide(), 400);
  }, 40_000);
}

function startCoach(captureId) {
  coach?.stop();
  lastQuestion = null;
  coach = text.createCoachTrigger(async () => {
    if (state.meeting?.captureId !== captureId || getSettings().liveCoach === false) return false;
    const res = await request(`/api/captures/${captureId}/live`, { method: "POST", json: { lastQuestion } });
    if (!res.question || !res.suggestions?.length || state.meeting?.captureId !== captureId) return false;
    lastQuestion = res.question;
    showCoach(res);
    return true;
  });
}
// Look for a question the moment other people's words are transcribed.
queue.onSaved(({ captureId, channel }) => {
  if (channel !== "mic" && state.meeting?.captureId === captureId) coach?.poke();
});

function startReminderPolling() {
  setInterval(async () => {
    if (!signedIn()) return;
    try {
      const { due } = await request("/api/reminders/due", { method: "POST" });
      for (const r of due) {
        const n = new Notification({ title: "ResolveX reminder", body: r.title, silent: false });
        n.on("click", () => shell.openExternal(`${getSettings().apiUrl}/app/tasks?tab=reminders`));
        n.show();
      }
    } catch {
      /* offline — next tick */
    }
  }, 60_000);
}

// ---------------------------------------------------------------------------
// Lifecycle
// ---------------------------------------------------------------------------

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => showMain());
  app.whenReady().then(async () => {
    // System audio for meetings: give getDisplayMedia a screen source with
    // loopback audio; the engine discards the video track immediately.
    session.defaultSession.setDisplayMediaRequestHandler(async (_request, callback) => {
      try {
        const sources = await desktopCapturer.getSources({ types: ["screen"] });
        callback({ video: sources[0], audio: "loopback" });
      } catch {
        callback({});
      }
    });
    if (platform.isMac && !app.isPackaged) {
      // Packaged builds use the bundle icon; in development show the real app icon too.
      const devIcon = path.join(__dirname, "..", "build", "icon.png");
      if (require("node:fs").existsSync(devIcon)) app.dock?.setIcon?.(devIcon);
    }
    createEngine();
    createHud();
    createMain();
    tray = new Tray(platform.trayImage(false));
    tray.setToolTip("ResolveX");
    rebuildTrayMenu();
    registerShortcuts();
    setupPushToTalk();
    startReminderPolling();
    startMeetingDetection();
    void refreshMe();
    void queue.drain();
    if (process.env.RESOLVEX_SMOKE) {
      setTimeout(async () => {
        const status = { signedIn: signedIn(), permissions: platform.permissions(), asr: asr.capability(), shortcuts: globalShortcut.isRegistered(getSettings().smartPasteShortcut), windows: BrowserWindow.getAllWindows().length };
        console.log("SMOKE", JSON.stringify(status));
        app.isQuitting = true;
        app.quit();
      }, 4000);
    }
  });
  app.on("before-quit", () => {
    app.isQuitting = true;
  });
  app.on("will-quit", () => globalShortcut.unregisterAll());
  app.on("activate", () => showMain());
  app.on("window-all-closed", (e) => e.preventDefault());
}
