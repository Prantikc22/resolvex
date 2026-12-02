// OS integration: active app, paste at cursor, read selection, permissions.
// macOS uses System Events (needs Accessibility). Windows uses SendKeys.
const { clipboard, systemPreferences, shell, nativeImage } = require("electron");
const { execFile } = require("node:child_process");

const isMac = process.platform === "darwin";
const isWin = process.platform === "win32";

function run(cmd, args, timeout = 3000) {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout }, (error, stdout) => resolve(error ? "" : String(stdout).trim()));
  });
}

async function frontmostApp() {
  if (isMac) {
    const out = await run("osascript", ["-e", 'tell application "System Events" to set p to first application process whose frontmost is true', "-e", "set n to name of p", "-e", "try", "-e", "set t to name of front window of p", "-e", "on error", "-e", 'set t to ""', "-e", "end try", "-e", 'return n & "||" & t']);
    const [name, title] = out.split("||");
    return { name: name || null, title: title || null };
  }
  if (isWin) {
    const script = [
      "$sig = '[DllImport(\"user32.dll\")] public static extern IntPtr GetForegroundWindow(); [DllImport(\"user32.dll\")] public static extern int GetWindowThreadProcessId(IntPtr h, out int p);'",
      "$w = Add-Type -MemberDefinition $sig -Name RxWin -Namespace Rx -PassThru",
      "$h = $w::GetForegroundWindow(); $id = 0; [void]$w::GetWindowThreadProcessId($h, [ref]$id)",
      "$p = Get-Process -Id $id -ErrorAction SilentlyContinue",
      "if ($p) { $p.ProcessName + '||' + $p.MainWindowTitle }",
    ].join("; ");
    const out = await run("powershell", ["-NoProfile", "-NonInteractive", "-Command", script], 4000);
    const [name, title] = out.split("||");
    return { name: name || null, title: title || null };
  }
  return { name: null, title: null };
}

async function keystroke(key) {
  if (isMac) return run("osascript", ["-e", `tell application "System Events" to keystroke "${key}" using command down`]);
  if (isWin) return run("powershell", ["-NoProfile", "-Command", `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^${key}')`]);
}

function snapshotClipboard() {
  const formats = clipboard.availableFormats();
  return {
    text: clipboard.readText(),
    html: formats.includes("text/html") ? clipboard.readHTML() : null,
    rtf: formats.includes("text/rtf") ? clipboard.readRTF() : null,
    image: formats.some((f) => f.startsWith("image/")) ? clipboard.readImage() : null,
  };
}

function restoreClipboard(snapshot) {
  const data = {};
  if (snapshot.text) data.text = snapshot.text;
  if (snapshot.html) data.html = snapshot.html;
  if (snapshot.rtf) data.rtf = snapshot.rtf;
  if (snapshot.image && !snapshot.image.isEmpty()) data.image = snapshot.image;
  clipboard.clear();
  if (Object.keys(data).length) clipboard.write(data);
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Inserts text at the cursor of the frontmost app, then restores the clipboard. */
async function pasteText(text, { restore = true } = {}) {
  const snapshot = snapshotClipboard();
  clipboard.writeText(text);
  await wait(40);
  await keystroke("v");
  if (restore) {
    await wait(350);
    // Only restore if nothing else changed the clipboard meanwhile.
    if (clipboard.readText() === text) restoreClipboard(snapshot);
  }
}

/** Reads the current selection by copying it, without leaving a trace. */
async function readSelection() {
  const snapshot = snapshotClipboard();
  const marker = `__resolvex_${Date.now()}__`;
  clipboard.writeText(marker);
  await keystroke("c");
  await wait(180);
  const selected = clipboard.readText();
  restoreClipboard(snapshot);
  return selected && selected !== marker ? selected : "";
}

function permissions() {
  if (!isMac) return { microphone: "granted", accessibility: true, screen: "granted" };
  return {
    microphone: systemPreferences.getMediaAccessStatus("microphone"),
    accessibility: systemPreferences.isTrustedAccessibilityClient(false),
    screen: systemPreferences.getMediaAccessStatus("screen"),
  };
}

async function requestPermission(kind) {
  if (!isMac) return true;
  if (kind === "microphone") return systemPreferences.askForMediaAccess("microphone");
  if (kind === "accessibility") {
    systemPreferences.isTrustedAccessibilityClient(true);
    return false;
  }
  if (kind === "screen") {
    shell.openExternal("x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture");
    return false;
  }
  return false;
}

function openPrivacyPane(kind) {
  if (!isMac) return;
  const pane = { microphone: "Privacy_Microphone", accessibility: "Privacy_Accessibility", screen: "Privacy_ScreenCapture" }[kind];
  shell.openExternal(`x-apple.systempreferences:com.apple.preference.security?${pane}`);
}

function trayImage(recording) {
  // 16pt menu-bar image: the ResolveX diamond with its star cut out (template image;
  // blue while recording).
  // macOS menu bar uses a template (monochrome) image; Windows trays need colour.
  const fill = recording ? "#1d6bff" : isMac ? "black" : "#1d6bff";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path fill-rule="evenodd" fill="${fill}" d="M32.13 10.21 L37.79 15.87 C42.28 20.36 42.28 27.64 37.79 32.13 L32.13 37.79 C27.64 42.28 20.36 42.28 15.87 37.79 L10.21 32.13 C5.72 27.64 5.72 20.36 10.21 15.87 L15.87 10.21 C20.36 5.72 27.64 5.72 32.13 10.21 Z M24 13.2 Q25.5 22.5 34.8 24 Q25.5 25.5 24 34.8 Q22.5 25.5 13.2 24 Q22.5 22.5 24 13.2 Z"/></svg>`;
  const image = nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`).resize({ width: 18, height: 18 });
  if (isMac && !recording) image.setTemplateImage(true);
  return image;
}

module.exports = { isMac, isWin, frontmostApp, pasteText, readSelection, permissions, requestPermission, openPrivacyPane, trayImage };
