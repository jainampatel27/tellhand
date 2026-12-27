const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { statSync, realpathSync } = require("node:fs");
const { win32: path } = require("node:path");

const office = (exe) => [
  "Microsoft Office/root/Office16/" + exe,
  "Microsoft Office/Office16/" + exe,
];
const chrome = "Google/Chrome/Application/chrome.exe";
const brave = "BraveSoftware/Brave-Browser/Application/brave.exe";
const apps = {
  chrome: { label: "Google Chrome", paths: [chrome], user: chrome },
  edge: {
    label: "Microsoft Edge",
    paths: ["Microsoft/Edge/Application/msedge.exe"],
  },
  word: { label: "Word", paths: office("WINWORD.EXE") },
  excel: { label: "Excel", paths: office("EXCEL.EXE") },
  powerpoint: { label: "PowerPoint", paths: office("POWERPNT.EXE") },
  onenote: { label: "OneNote", paths: office("ONENOTE.EXE") },
  // The classic one if it's there, otherwise the one that comes with Windows.
  outlook: {
    label: "Outlook",
    paths: office("OUTLOOK.EXE"),
    id: "Microsoft.OutlookForWindows_8wekyb3d8bbwe!Microsoft.OutlookforWindows",
  },
  firefox: { label: "Firefox", paths: ["Mozilla Firefox/firefox.exe"] },
  brave: { label: "Brave", paths: [brave], user: brave },
  zoom: { label: "Zoom", paths: ["Zoom/bin/Zoom.exe"] },
  vlc: { label: "VLC", paths: ["VideoLAN/VLC/vlc.exe"] },
  steam: { label: "Steam", paths: ["Steam/steam.exe"] },
  notion: { label: "Notion", paths: [], user: "Programs/Notion/Notion.exe" },
  figma: { label: "Figma", paths: [], user: "Figma/Figma.exe" },
  cursor: { label: "Cursor", paths: [], user: "Programs/cursor/Cursor.exe" },
  paint: { label: "Paint", id: "Microsoft.Paint_8wekyb3d8bbwe!App" },
  photos: { label: "Photos", id: "Microsoft.Windows.Photos_8wekyb3d8bbwe!App" },
  terminal: {
    label: "Terminal",
    id: "Microsoft.WindowsTerminal_8wekyb3d8bbwe!App",
  },
  "snipping tool": {
    label: "Snipping Tool",
    id: "Microsoft.ScreenSketch_8wekyb3d8bbwe!App",
  },
  "microsoft store": {
    label: "Microsoft Store",
    id: "Microsoft.WindowsStore_8wekyb3d8bbwe!App",
  },
  clock: { label: "Clock", id: "Microsoft.WindowsAlarms_8wekyb3d8bbwe!App" },
  weather: { label: "Weather", id: "Microsoft.BingWeather_8wekyb3d8bbwe!App" },
  "sticky notes": {
    label: "Sticky Notes",
    id: "Microsoft.MicrosoftStickyNotes_8wekyb3d8bbwe!App",
  },
  "sound recorder": {
    label: "Sound Recorder",
    id: "Microsoft.WindowsSoundRecorder_8wekyb3d8bbwe!App",
  },
  "media player": {
    label: "Media Player",
    id: "Microsoft.ZuneMusic_8wekyb3d8bbwe!Microsoft.ZuneMusic",
  },
  // Explorer starts these, as a double-click would. Task Manager needs that to
  // get the rights it asks for.
  "task manager": { label: "Task Manager", system: "Taskmgr.exe" },
  "control panel": { label: "Control Panel", system: "control.exe" },
  "recycle bin": { label: "Recycle Bin", place: "shell:RecycleBinFolder" },
  vscode: {
    label: "VS Code",
    paths: ["Microsoft VS Code/Code.exe"],
    user: "Programs/Microsoft VS Code/Code.exe",
  },
  whatsapp: {
    label: "WhatsApp",
    id: "5319275A.WhatsAppDesktop_cv1g1gvanyjgm!App",
  },
  teams: { label: "Teams", id: "MSTeams_8wekyb3d8bbwe!MSTeams" },
};
const windowsApps = Object.freeze(Object.keys(apps));

function isFile(file) {
  try {
    // Do not follow an install directory or executable redirected elsewhere.
    return (
      statSync(file).isFile() &&
      realpathSync.native(file).toLowerCase() === file.toLowerCase()
    );
  } catch {
    return false;
  }
}

let getPackages;
function registered(family) {
  // A size query checks registration for this user without listing their apps.
  getPackages ??= require("koffi")
    .load("kernel32.dll")
    .func(
      "int GetPackagesByPackageFamily(const char16_t *, void *, void *, void *, void *)",
    );
  const count = Buffer.alloc(4);
  const result = getPackages(family, count, null, Buffer.alloc(4), null);
  return result === 122 && count.readUInt32LE() > 0; // ERROR_INSUFFICIENT_BUFFER
}

// No PATH search. Only fixed locations or an exact packaged app ID can launch.
async function openWindowsApp(
  name,
  {
    env = process.env,
    exists = isFile,
    installed = registered,
    run = spawn,
  } = {},
) {
  if (!windowsApps.includes(name)) throw Error("Unsupported app");
  const app = apps[name];
  const candidates = [];
  const add = (root, relative) => {
    if (/^[a-z]:[\\/]/i.test(root) && !root.split(/[\\/]/).includes(".."))
      candidates.push(path.join(root, relative));
  };
  for (const root of new Set([
    env.ProgramFiles,
    env.ProgramW6432,
    env["ProgramFiles(x86)"],
  ]))
    for (const relative of app.paths ?? []) add(root, relative);
  if (app.user) add(env.LOCALAPPDATA, app.user);
  let file = candidates.find(exists);
  const args = [];
  // Explorer hands these over. It isn't the app that should get input.
  const handed = !file && !!(app.id || app.system || app.place);
  if (handed) {
    candidates.length = 0;
    if (app.id) {
      try {
        if (installed(app.id.split("!")[0]))
          add(env.SystemRoot, "explorer.exe");
      } catch {
        throw Error("Could not check whether " + app.label + " is installed.");
      }
      args.push("shell:AppsFolder\\" + app.id);
    } else {
      add(env.SystemRoot, "explorer.exe");
      if (app.system) {
        add(env.SystemRoot, "System32/" + app.system);
        const program = candidates.pop();
        if (!program || !exists(program)) candidates.length = 0;
        args.push(program);
      } else args.push(app.place);
    }
    file = candidates.find(exists);
  }
  if (!file)
    throw Error(
      app.label + " was not found in a standard Windows installation.",
    );
  try {
    const child = run(file, args, {
      detached: true,
      stdio: "ignore",
      shell: false,
    });
    await once(child, "spawn");
    child.unref();
    if (!handed) return path.basename(file);
  } catch {
    // A spawn error can contain the user's full installation path.
    throw Error("Could not open " + app.label + ".");
  }
}

module.exports = { windowsApps, openWindowsApp };
