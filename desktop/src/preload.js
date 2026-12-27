// Narrow, explicit bridge between renderers and the main process.
const { contextBridge, ipcRenderer } = require("electron");

const on = (channel) => (fn) => {
  const handler = (_e, data) => fn(data);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
};

contextBridge.exposeInMainWorld("rx", {
  os: process.platform,
  // main window
  status: () => ipcRenderer.invoke("app:status"),
  saveSettings: (patch) => ipcRenderer.invoke("app:settings", patch),
  requestPermission: (kind) => ipcRenderer.invoke("app:permission", kind),
  openPane: (kind) => ipcRenderer.invoke("app:open-pane", kind),
  openWeb: (path) => ipcRenderer.invoke("app:open-web", path),
  overview: () => ipcRenderer.invoke("app:overview"),
  warmAsr: () => ipcRenderer.invoke("app:warm-asr"),
  signIn: () => ipcRenderer.invoke("auth:start"),
  signOut: () => ipcRenderer.invoke("auth:signout"),
  startMeeting: (opts) => ipcRenderer.invoke("meeting:start", opts),
  stopMeeting: () => ipcRenderer.invoke("meeting:stop"),
  onAuth: on("auth:state"),
  onMeeting: on("meeting:state"),
  onMeetingSuggest: on("meeting:suggest"),
  onQueue: on("queue:state"),
  onAsrProgress: on("asr:progress"),
  onShortcutConflict: on("shortcuts:conflict"),
  // hud
  onHud: on("hud"),
  onHudLevel: on("hud:level"),
  onCoach: on("coach:show"),
  onCoachHide: on("coach:hide"),
  // smart paste palette
  onPalette: on("palette:open"),
  onPaletteLevel: on("palette:level"),
  applyTransform: (args) => ipcRenderer.invoke("palette:apply", args),
  listen: (action) => ipcRenderer.invoke("palette:listen", action),
  closePalette: () => ipcRenderer.send("palette:close"),
  // assistant
  onAssistant: on("assistant:open"),
  captureScreen: () => ipcRenderer.invoke("assistant:capture-screen"),
  ask: (args) => ipcRenderer.invoke("assistant:ask", args),
  insert: (value) => ipcRenderer.invoke("assistant:insert", value),
  closeAssistant: () => ipcRenderer.send("assistant:close"),
  // audio engine
  onEngineCommand: on("engine:command"),
  engineReply: (data) => ipcRenderer.send("engine:reply", data),
  enginePiece: (piece) => ipcRenderer.send("engine:piece", piece),
  engineLevel: (level) => ipcRenderer.send("engine:level", level),
});
