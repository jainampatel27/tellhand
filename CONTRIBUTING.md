# Contributing to Tellhand

A [bug report](https://github.com/jainampatel27/tellhand/issues/new) with your system, your version and what you did just before it happened is a good place to start. If the same problem exists in [Opensky](https://github.com/saadkamal/opensky), the project Tellhand is built on, consider reporting it there too, so both get the fix.

Use [private reporting](SECURITY.md) for vulnerabilities. If a coding assistant helps, have it read [AGENTS.md](AGENTS.md). Review every line yourself.

## Run a local copy

Fork the repository, clone your fork and run these commands with Node.js 24 and npm. For someone else’s PR, first review the diff, including scripts and workflow changes. Test untrusted code only in a disposable environment with no credentials or access to a personal desktop.

```sh
node scripts/check-lockfile.js
npm ci --ignore-scripts
npm run check
npm run smoke
npm start
```

The smoke test opens real windows in an isolated profile. It uses a simulated screen and makes no model calls. Run it in a graphical session or use `xvfb-run -a npm run smoke` on a Linux CI host. To check page layout with Reduce Motion enabled, run `npm run smoke -- --force-prefers-reduced-motion`.

The [Linux CI job](.github/workflows/ci.yml) also runs [a keyboard delivery test](test/keyboard-approval.test.js) on a fresh Xvfb display. It uses `xdotool` and `python3-tk` to type sample text into [two disposable windows](test/x11-fields.py). The test reads back each field and counts Tab presses after normal typing, a focus switch and Stop. Use the isolated CI command for this check so it can’t type into your own windows.

A separate Xvfb display runs the [GTK scrolling test](test/gtk-delivery.py) with `gir1.2-gtk-3.0`. The test checks the GNOME helper’s requests, translates them to X11 events and measures how far two disposable text views scroll. It uses synthetic cursor metadata. Delivery through GNOME’s portal, Mutter and XWayland still needs a GNOME session.

The same job runs the [GNOME layout test](test/gnome.test.js) using PyGObject, the GNOME desktop schemas and XKB layouts. It uses a private in-memory settings store and never asks to share a screen.

The macOS CI job uses a small sample project to check that the ordinary source launcher starts it in Electron. It also checks that the packaged development app has a separate bundle ID. This test makes no permission requests and cannot reproduce an operating system restart after a permission change.

The Windows smoke test measures the label and pointer tips in Chromium at 150% scaling. A separate [arrow key test](scripts/windows-arrows.js) runs only on the official repository’s GitHub-hosted Windows runner for trusted pull requests and pushes to main. It sends fixed arrow keys to its own temporary Chromium window and checks both keydown and keyup. It positions the pointer over its own local document. One native click must reach the center of the same button with a matching press and release, then a single downward wheel event must move the page. It never retries either action. Losing focus stops the test.

The same job [checks typing](scripts/windows-readback.js) in a fresh profile. It reads back two fixed samples in local Chromium fields, then checks that changing windows or cancelling after four characters stops the remaining input. A read-only Windows helper checks the focused field. The test also compares images of its own page in memory without clicking. These tests send real input on the hosted machine. Do not run them on a personal desktop.

On GNOME with Wayland, also run `npm run test:gnome` after changing screen sharing. It opens the real app, asks for GNOME’s permission once and checks that sharing ends on Stop, after the permission check and when you stop while GNOME is still opening. It only draws a label and makes no model calls.

Two optional tests contact providers. `npm run test:chatgpt` sends a fixed question and the bundled icon through your signed-in Codex account and uses some of your allowance. The Gemini Live test (`npm run test:gemini`) sends a changing test image, simulates desktop actions and may incur API charges.

## Find your way around

New here? Start with the [product guide](PRODUCT.md). It explains every feature, the rules it follows, what it looks like and which files are behind it. If you change how something behaves, update the guide in the same pull request.

| Area | Start here |
| --- | --- |
| Command recognition, tool contract and batch validation | [commands.js](app/commands.js) |
| Window lifecycle, interruption and action execution | [main.js](app/main.js) |
| Desktop drivers | [native.js](app/native.js) and [linux.js](app/linux.js) |
| Bar, settings and trusted bridge | [bar.js](app/bar.js), [settings.js](app/settings.js) and [preload.js](app/preload.js) |
| Tray, taskbar and Dock | [presence.js](app/presence.js) and [menu.js](app/menu.js) |
| Audio, speech boundaries and the packaged servers | [audio.js](app/audio.js), [speech.js](app/speech.js), [whisper.js](app/whisper.js) and [on-device.js](app/on-device.js) |
| Model sessions | [gemini.js](app/gemini.js), [gemini-wire.js](app/gemini-wire.js), [codex.js](app/codex.js), [realtime.js](app/realtime.js), [local-vision.js](app/local-vision.js), [minicpm.js](app/minicpm.js), [openai.js](app/openai.js) and [openrouter.js](app/openrouter.js) |
| Setup and provider selection | [setup-window.js](app/setup-window.js), [setup.js](app/setup.js), [ai.js](app/ai.js), [connections.js](app/connections.js), [providers.js](app/providers.js) and [permissions.js](app/permissions.js) |
| What went wrong, and the way back | [trouble.js](app/trouble.js) |
| How anything looks, reads or behaves | [DESIGN.md](DESIGN.md), then the [pictures](design/SCREENS.md) and [components](design/COMPONENTS.md) |
| Icons | Edit [icon.svg](assets/icon.svg), then run `npm run assets` |

## Change how Tellhand looks

Read [DESIGN.md](DESIGN.md) first. It applies to every window, menu, message and label, including ones written by a coding agent.

1. Draw the change in [the prototype](design/prototype.html), with the screens for “no” and “it failed”.
2. Add its name to [FLOWS.md](design/FLOWS.md), and update [COMPONENTS.md](design/COMPONENTS.md) if a part changed.
3. Run `npm run design`, then `npm run design:screens -- <name>` in a graphical session to photograph it.
4. Build it in the app with the names in `app/tokens.css`. `npm run check` fails on new raw colors, text sizes and corners.

If you’re changing a rule or a token, send that on its own and say what it fixes.

## Before opening a pull request

- Keep the PR focused. Link the issue if there is one. For fixes, add a regression test that fails on the old behavior and passes with the change. If you need real hardware, give exact manual steps and results.
- Describe what changed, which OS you tried it on and what you couldn’t test. Call out new dependencies, permissions and network destinations.
- Keep built-in commands independent of the model. If you measured a speedup, include the machine, sample count, timing boundaries and whether the app or model connection was already running.
- Validate the whole batch before acting on the desktop. Check for cancellation after asynchronous work. Never pass a model-generated command to a shell.
- Keep credentials in the main process. Use synthetic images, simulated connections and harmless sample text in tests.
- Format changed code with Prettier and run `npm run check`. Run `npm run smoke` for desktop changes. For dependency or packaging changes, also run `npm run audit:deps` and `npm run pack -- --publish never` without signing credentials and inspect the unpacked app.
- Check the [security review cases](SECURITY.md#reviewing-contributions) for your change. If a check is unavailable, explain what still needs testing. For docs-only changes, check links and examples.

## Update the screenshots and icon

Run `npm run screenshots -- <folder>` in a graphical session. It uses sample data and captures only Tellhand’s own windows. The README uses four of the pictures, in `docs/screenshots`. Run `npm run assets` after changing the icon.

## Package a build

The macOS and Windows packages include a speech server built from pinned [whisper.cpp](https://github.com/ggml-org/whisper.cpp) source and a 60 MB multilingual model. They also include the server from pinned [llama.cpp](https://github.com/ggml-org/llama.cpp) source, about 20 MB, for people who keep their AI on the computer. That model isn’t in the package. Tellhand downloads it when someone chooses it. `npm run pack` and `npm run dist` prepare all of this. You’ll need Git, CMake and a C++ toolchain (Xcode Command Line Tools, or Visual Studio Build Tools with the C++ workload). The result is cached in `vendor/`. `npm run pack` uses its own app ID, so macOS keeps its permissions apart from the Tellhand you installed. Only sign `npm run dist` builds with the release identity. To change the version, edit the commit in [scripts/whisper.js](scripts/whisper.js) or [scripts/llama.js](scripts/llama.js). [packaging/servers](packaging/servers) holds the small addition that stops a server when Tellhand ends.

Build Windows packages on Windows. The program that reads other apps’ buttons there is built from [windows-helper.cs](app/controls/windows-helper.cs) with the C# compiler that’s part of Windows, so there’s nothing to install. `npm start` builds it again after a change. The script links the Visual C++ runtime into the server, because a clean PC doesn’t have it, and adds a second speech server on x64 for processors without AVX. Run `npm run test:whisper -- <path to resources/whisper>` on the unpacked app to transcribe a public recording, restart a stopped server and check that a force quit leaves nothing running. `npm run test:llama -- <path to resources/llama>` starts the other server. Add `--model <folder>` with the two files named in [on-device.js](app/on-device.js) to test an answer too.

The x64 package also carries both servers for Windows on ARM, where the app itself runs in emulation. `npm run servers:arm64` builds them on an x64 PC with Visual Studio’s ARM64 C++ tools and Clang. Without them the package still works and prints a warning, but a release needs them.

For a native Windows ARM development build, use ARM64 Node 24 and Visual Studio with the ARM64 C++ tools and ClangCL. Run `npm run pack -- --arm64 --publish never`. To check the packaged programs, run `node scripts/check-device-model.js dist/win-arm64-unpacked/resources/llama`. This downloads the same two pinned Qwen files as setup (1.9 GB) to a temporary directory, asks about a synthetic image and deletes the files. It records separate startup and response times. No microphone, screen capture or desktop input is involved.

Run `npm run dist -- --publish never` on the OS and architecture you’re targeting. For Linux x64, you can use `npm run dist:linux`. Building on the target OS lets npm install the correct optional Koffi binary.

Each build compares the packaged app and assets with the files in the build directory, including the unpacked GNOME helper and Linux resources. It also checks for unexpected top-level files, common credential filenames and missing native binaries. Build from a clean checkout. A byte match can catch a packaging mistake, but the source and dependencies still need review.

The [X11 capture test](scripts/x11-capture.js) runs only on a new 1920 × 1200 Xvfb display in the trusted Linux job. It checks the local X server and its authority file, then verifies both halves of a test page in two successive screen streams. The red and blue halves trade places between streams. No image is saved or sent to a provider.

## Publish a release

There’s no release yet. Before publishing one:

1. Set `build.publish.publisherName` in [package.json](package.json) to the exact name on your own Windows signing certificate. Until then, Windows won’t accept an automatic update.
2. Sign and notarize the Mac app with your own Apple Developer ID. Keep signing credentials out of the repository.
3. Run `npm run dist -- --publish never` on each system. Check the result with `npm run verify:mac -- <zip>` on a Mac and [verify-windows.ps1](scripts/verify-windows.ps1) on Windows.
4. Attach the packages and their metadata (`latest-mac.yml`, `latest.yml` or `latest-linux.yml`) to one `vX.Y.Z` release. The app looks for updates in this repository only, as set in [updates.js](app/updates.js).

Contributions are accepted under the [MIT license](LICENSE).
