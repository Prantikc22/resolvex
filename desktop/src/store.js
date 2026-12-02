// Settings (plain JSON) and the device token (encrypted with the OS keychain
// via safeStorage). Nothing sensitive is written in plain text.
const { app, safeStorage } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const DEFAULTS = {
  apiUrl: process.env.RESOLVEX_API_URL || "https://www.getresolvex.com",
  dictationShortcut: "Alt+Space",
  pushToTalkKey: "RightAlt",
  smartPasteShortcut: "Control+Alt+V",
  assistantShortcut: "Control+Alt+A",
  voiceNoteShortcut: "Control+Alt+N",
  engine: "auto",
  writingMode: "natural",
  language: "auto",
  restoreClipboard: true,
  launchAtLogin: false,
  privateOverlay: false,
  meetingDetection: true,
  sounds: true,
  liveCoach: true,
};

const dir = () => app.getPath("userData");
const settingsFile = () => path.join(dir(), "settings.json");
const tokenFile = () => path.join(dir(), "device-token.bin");

function readSettings() {
  try {
    const stored = JSON.parse(fs.readFileSync(settingsFile(), "utf8"));
    // An env override (development) always wins over the stored URL.
    return { ...DEFAULTS, ...stored, ...(process.env.RESOLVEX_API_URL ? { apiUrl: process.env.RESOLVEX_API_URL } : {}) };
  } catch {
    return { ...DEFAULTS };
  }
}

let settings = null;
function getSettings() {
  if (!settings) settings = readSettings();
  return settings;
}
function setSettings(patch) {
  settings = { ...getSettings(), ...patch };
  fs.mkdirSync(dir(), { recursive: true });
  fs.writeFileSync(settingsFile(), JSON.stringify(settings, null, 2));
  return settings;
}

function getToken() {
  try {
    const raw = fs.readFileSync(tokenFile());
    return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(raw) : null;
  } catch {
    return null;
  }
}
function setToken(token) {
  fs.mkdirSync(dir(), { recursive: true });
  if (!token) {
    try { fs.unlinkSync(tokenFile()); } catch {}
    return;
  }
  if (!safeStorage.isEncryptionAvailable()) throw new Error("Secure storage is unavailable on this system.");
  fs.writeFileSync(tokenFile(), safeStorage.encryptString(token), { mode: 0o600 });
}

module.exports = { getSettings, setSettings, getToken, setToken };
