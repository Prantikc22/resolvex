// Detects that a call is happening in Zoom, Google Meet, Microsoft Teams,
// Webex, Slack huddles or FaceTime, and OFFERS to record. It never starts a
// recording by itself. Reads window titles via System Events (Accessibility).
const { execFile } = require("node:child_process");

const SCRIPT = `
set out to ""
tell application "System Events"
  repeat with p in (every application process whose background only is false)
    set n to name of p
    if n is in {"zoom.us", "Microsoft Teams", "Microsoft Teams (work or school)", "MSTeams", "Webex", "Cisco Webex Meetings", "Slack", "FaceTime", "Google Chrome", "Arc", "Safari", "Microsoft Edge", "Brave Browser", "Firefox", "Dia", "Comet"} then
      try
        repeat with w in (every window of p)
          set out to out & n & "||" & (name of w) & linefeed
        end repeat
      end try
    end if
  end repeat
end tell
return out`;

const RULES = [
  { app: "Zoom", test: (proc, title) => proc === "zoom.us" && /(zoom meeting|zoom webinar|^meeting$)/i.test(title) },
  { app: "Microsoft Teams", test: (proc, title) => /teams/i.test(proc) && /(meeting|call|\| microsoft teams$)/i.test(title) && !/^(chat|activity|calendar|teams|files|apps|calls|onedrive|copilot|search|microsoft teams)\b/i.test(title) },
  { app: "Webex", test: (proc, title) => /webex/i.test(proc) && /meeting/i.test(title) },
  { app: "Slack huddle", test: (proc, title) => proc === "Slack" && /huddle/i.test(title) },
  { app: "FaceTime", test: (proc, title) => proc === "FaceTime" && title && !/^facetime$/i.test(title) },
  { app: "Google Meet", test: (proc, title) => /^(meet\s[-–]\s|.*\bgoogle meet\b)/i.test(title) && !/^meet\s[-–]\s*$/.test(title) },
  { app: "Microsoft Teams", test: (proc, title) => /\|\s*microsoft teams/i.test(title) && /(meeting|call)/i.test(title) },
  { app: "Zoom", test: (proc, title) => /zoom\.us\/(wc|j)\//i.test(title) },
];

const WIN_SCRIPT = "Get-Process | Where-Object { $_.MainWindowTitle -ne '' } | ForEach-Object { $_.ProcessName + '||' + $_.MainWindowTitle }";

// Windows process names → the names the rules below expect.
const WIN_NAMES = { zoom: "zoom.us", "ms-teams": "Microsoft Teams", teams: "Microsoft Teams", slack: "Slack", webex: "Webex", ciscocollabhost: "Webex", chrome: "Google Chrome", msedge: "Microsoft Edge", firefox: "Firefox", brave: "Brave Browser", arc: "Arc" };

function windows() {
  return new Promise((resolve) => {
    if (process.platform === "win32") {
      execFile("powershell", ["-NoProfile", "-NonInteractive", "-Command", WIN_SCRIPT], { timeout: 5000 }, (error, stdout) => {
        if (error) return resolve([]);
        resolve(String(stdout).split(/\r?\n/).filter(Boolean).map((line) => {
          const [proc, ...rest] = line.split("||");
          return { proc: WIN_NAMES[proc.trim().toLowerCase()] ?? proc.trim(), title: rest.join("||").trim() };
        }));
      });
      return;
    }
    if (process.platform !== "darwin") return resolve([]);
    execFile("osascript", ["-e", SCRIPT], { timeout: 4000 }, (error, stdout) => {
      if (error) return resolve([]);
      resolve(String(stdout).split("\n").filter(Boolean).map((line) => {
        const [proc, ...rest] = line.split("||");
        return { proc, title: rest.join("||").trim() };
      }));
    });
  });
}

async function detect() {
  for (const { proc, title } of await windows()) {
    for (const rule of RULES) {
      if (rule.test(proc, title)) {
        const name = title.replace(/^meet\s[-–]\s/i, "").replace(/\s*[-|–]\s*(microsoft teams|google meet|zoom).*$/i, "").trim();
        return { app: rule.app, title: name && name.length < 80 && !/^(zoom meeting|meeting)$/i.test(name) ? name : `${rule.app} call`, key: `${rule.app}:${name}` };
      }
    }
  }
  return null;
}

module.exports = { detect };
