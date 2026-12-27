// More apps and sites that `open` may start. Like the lists in commands.js and
// windows-apps.js, these are fixed names. Nothing that somebody says, or that
// an AI writes, ever becomes part of an app name or an address.
const macApps = {
  vscode: { app: "Visual Studio Code" },
  terminal: { app: "Terminal" },
  messages: { app: "Messages" },
  facetime: { app: "FaceTime" },
  photos: { app: "Photos" },
  maps: { app: "Maps" },
  reminders: { app: "Reminders" },
  podcasts: { app: "Podcasts" },
  "app store": { app: "App Store" },
  "activity monitor": { app: "Activity Monitor" },
  // WhatsApp without the app is the same service in the browser.
  whatsapp: { app: "WhatsApp", url: "https://web.whatsapp.com/" },
  telegram: { app: "Telegram" },
  zoom: { app: "zoom.us", label: "Zoom" },
  teams: { app: "Microsoft Teams" },
  word: { app: "Microsoft Word" },
  excel: { app: "Microsoft Excel" },
  powerpoint: { app: "Microsoft PowerPoint" },
  outlook: { app: "Microsoft Outlook" },
  edge: { app: "Microsoft Edge" },
  firefox: { app: "Firefox" },
  brave: { app: "Brave Browser", label: "Brave" },
  notion: { app: "Notion" },
  figma: { app: "Figma" },
  cursor: { app: "Cursor" },
  chatgpt: { app: "ChatGPT" },
  claude: { app: "Claude" },
};
const sites = {
  youtube: { url: "https://www.youtube.com/", label: "YouTube" },
  google: { url: "https://www.google.com/", label: "Google" },
  gmail: { url: "https://mail.google.com/", label: "Gmail" },
  "google docs": { url: "https://docs.google.com/", label: "Google Docs" },
  "google drive": { url: "https://drive.google.com/", label: "Google Drive" },
  "google maps": { url: "https://www.google.com/maps", label: "Google Maps" },
  github: { url: "https://github.com/", label: "GitHub" },
  linkedin: { url: "https://www.linkedin.com/", label: "LinkedIn" },
  instagram: { url: "https://www.instagram.com/", label: "Instagram" },
  facebook: { url: "https://www.facebook.com/", label: "Facebook" },
  reddit: { url: "https://www.reddit.com/", label: "Reddit" },
  "google calendar": {
    url: "https://calendar.google.com/",
    label: "Google Calendar",
  },
  "google sheets": {
    url: "https://sheets.google.com/",
    label: "Google Sheets",
  },
  "google slides": {
    url: "https://slides.google.com/",
    label: "Google Slides",
  },
  "google photos": {
    url: "https://photos.google.com/",
    label: "Google Photos",
  },
  "google translate": {
    url: "https://translate.google.com/",
    label: "Google Translate",
  },
  chatgpt: { url: "https://chatgpt.com/", label: "ChatGPT" },
  claude: { url: "https://claude.ai/", label: "Claude" },
  "whatsapp web": { url: "https://web.whatsapp.com/", label: "WhatsApp Web" },
  wikipedia: { url: "https://www.wikipedia.org/", label: "Wikipedia" },
  "stack overflow": {
    url: "https://stackoverflow.com/",
    label: "Stack Overflow",
  },
  x: { url: "https://x.com/", label: "X" },
  pinterest: { url: "https://www.pinterest.com/", label: "Pinterest" },
  twitch: { url: "https://www.twitch.tv/", label: "Twitch" },
  netflix: { url: "https://www.netflix.com/", label: "Netflix" },
};
// What the bar calls it.
function label(name) {
  // An app has the same name on every system.
  const item =
    (Object.hasOwn(macApps, name) && macApps[name]) ||
    (Object.hasOwn(sites, name) && sites[name]);
  return item
    ? (item.label ?? item.app)
    : name.replace(/^\w/, (letter) => letter.toUpperCase());
}
// `run` starts an app by its exact name and `visit` opens an address in the
// usual browser. Returns the app file that should come to the front.
async function openMacApp(name, run, visit) {
  if (!Object.hasOwn(macApps, name)) throw Error("Unsupported app");
  const { app, url } = macApps[name];
  try {
    await run(app);
  } catch {
    if (url) return void (await visit(url));
    // The error of the system can contain a private path.
    throw Error("Could not open " + label(name) + ". Is it installed?");
  }
  return app + ".app";
}
module.exports = { macApps, sites, label, openMacApp };
