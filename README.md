<p align="center"><img src="assets/icon.svg" width="88" alt=""></p>

<h1 align="center">Tellhand</h1>

<p align="center">Tell your computer what to do, by voice or text. Free and open source, for macOS, Windows and Linux.</p>

> **Tellhand is a fork of [Opensky](https://github.com/saadkamal/opensky), created and owned by [@saadkamal](https://github.com/saadkamal) (Saad Kamal) with its [contributors](https://github.com/saadkamal/opensky/graphs/contributors).** They made the app. This fork is based on Opensky 0.9.18 and changes the name, look and icon. For the original, with signed downloads, [get Opensky](https://github.com/saadkamal/opensky).
>
> Opensky was inspired by [Skydive](https://openai.com/index/meet-skydive/), a product of [OpenAI](https://openai.com). Tellhand contains no Skydive code, and it isn’t made or endorsed by OpenAI or the Opensky project.

<p align="center"><img src="docs/screenshots/setup-welcome.png" width="560" alt="The first setup screen: Your computer, by voice"></p>

## What it does

Say or type what you want. Tellhand opens apps, points to buttons, clicks, scrolls and types on the screen in front of you.

- **Simple commands run on your computer.** “Scroll down” or “open downloads” never reaches an AI.
- **You choose the AI for the rest:** your ChatGPT plan, an API key, your own server, or a private model that runs on your Mac or PC.
- **It asks first** before it sends, buys, deletes, moves or records something. You can change when it asks.
- **Stop is always there.** Press **Stop**, or just start typing.

<p align="center">
  <img src="docs/screenshots/settings-main.png" width="300" alt="Settings">
  <img src="docs/screenshots/bar-reply.png" width="300" alt="An answer in the bar">
</p>

## Download

| Your computer | Download |
| --- | --- |
| Mac with Apple silicon (M1 or later), macOS 13 or later | **[Tellhand for Mac](https://github.com/jainampatel27/tellhand/releases/download/v0.9.18/Tellhand-0.9.18-mac-arm64.dmg)** |
| Windows PC, 64-bit (x64) | **[Tellhand for Windows](https://github.com/jainampatel27/tellhand/releases/download/v0.9.18/Tellhand-0.9.18-win-x64-Setup.exe)** |

**On a Mac**

1. Open the downloaded file and drag Tellhand to **Applications**.
2. Open Tellhand. macOS says it can’t check the app, because it isn’t signed with an Apple developer certificate. Close that message.
3. Open **System Settings → Privacy & Security**, scroll down and choose **Open Anyway** next to Tellhand. You only do this once for each version.

**On Windows**

1. Open the downloaded file. Windows may say it protected your PC, because the installer isn’t signed.
2. Choose **More info**, then **Run anyway**. Tellhand installs and opens.

Only do this for a copy from [this project’s releases](https://github.com/jainampatel27/tellhand/releases). You can compare it with `SHA256SUMS` there. New versions don’t install themselves, so download them again.

There’s no download for Linux or Intel Macs yet. Build Tellhand from source there.

## Build it

**You need**

- [Node.js](https://nodejs.org) 24 and Git
- To package the app on a Mac: CMake and the Xcode Command Line Tools (`xcode-select --install`)
- To package the app on Windows: CMake and Visual Studio Build Tools with the C++ workload
- On Linux: the [desktop tools for your system](docs/linux.md)

**Get the code**

```sh
git clone https://github.com/jainampatel27/tellhand.git
cd tellhand
npm ci --ignore-scripts
```

**Run it without packaging**

```sh
npm start
```

**Build the app**

```sh
npm run pack -- --publish never
```

The first build takes longer, because it compiles the speech and AI programs and downloads a 60 MB speech model. Your app is then in `dist`:

| System | Open |
| --- | --- |
| Mac with Apple silicon | `dist/mac-arm64/Tellhand.app` |
| Windows | `dist/win-unpacked/Tellhand.exe` |
| Linux | `dist/linux-unpacked/tellhand` |

To make installers instead, run `npm run dist -- --publish never`. Build on the system you’re building for.

Your build isn’t signed. macOS may ask for permissions again after you rebuild, and Windows may warn you about an unknown publisher.

## Start using it

1. Open Tellhand and follow setup. It asks for the microphone and, on a Mac, for permission to click and to see the screen.
2. Choose an AI, or press **Decide later**.
3. Press <kbd>Ctrl</kbd> + <kbd>Space</kbd> (<kbd>⌃</kbd> <kbd>Space</kbd> on a Mac) to open the bar. You can change it under **Settings → Shortcut**.

These work without an AI or an account:

| Type | What happens |
| --- | --- |
| `label Hello` | A label appears on your screen |
| `open downloads` | Your Downloads folder opens |
| `show numbers` | The controls in the active window get numbers. Then type `click 2` |

[All built-in commands](docs/commands.md)

## Choose an AI

<p align="center"><img src="docs/screenshots/setup-ai.png" width="560" alt="Choose your AI: ChatGPT, on this Mac, an API key or your own server"></p>

| Choice | What it means |
| --- | --- |
| **Use ChatGPT** | Sign in with your account. Requests count toward your plan |
| **Keep it on this Mac** or **this PC** | Private and free after a 1.9 GB download. Not on Linux |
| **Use an API key** | OpenAI, Google, OpenRouter, Vercel, DeepSeek or TrustedRouter. You pay them |
| **Connect your own server** | Ollama, LM Studio, vLLM or anything else that speaks the OpenAI API |

[What it costs](docs/costs.md) · [Run everything locally](docs/local.md)

## Privacy

Tellhand has no account, server or analytics of its own. With an online AI, your request and pictures of your screen go to the service you chose. A live conversation also sends your microphone audio while it listens. Close private windows first. [What leaves your computer](SECURITY.md)

## Good to know

- Speech recognition is included on Mac and Windows. On Linux, [add Whisper](docs/local.md#add-voice-with-whisper).
- This version has been run on a Mac with Apple silicon. It hasn’t been tried on Windows or Linux yet.
- Some Linux desktops support fewer features. See the [Linux guide](docs/linux.md).

## Work on it

| Command | What it does |
| --- | --- |
| `npm run check` | Formatting and all automated tests |
| `npm run smoke` | Opens the real windows with simulated input. Leave the computer alone while it runs |

[Product guide](PRODUCT.md) · [Design](DESIGN.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Command line](docs/cli.md)

## Credits and license

| Project | Who made it | How it relates to Tellhand |
| --- | --- | --- |
| [Opensky](https://github.com/saadkamal/opensky) | [@saadkamal](https://github.com/saadkamal) and [contributors](https://github.com/saadkamal/opensky/graphs/contributors) | The original app. Tellhand is a fork of it and uses its code |
| [Skydive](https://openai.com/index/meet-skydive/) | [OpenAI](https://openai.com) | The product that inspired Opensky. None of its code is used here |

Opensky is copyright 2026 Saad Kamal and Opensky contributors. Both Opensky and Tellhand are under the [MIT license](LICENSE), and Opensky’s history up to this fork is kept in this repository. Skydive and ChatGPT are OpenAI’s products and names.

It includes [whisper.cpp](https://github.com/ggml-org/whisper.cpp), [llama.cpp](https://github.com/ggml-org/llama.cpp), [Tesseract](https://github.com/robertknight/tesseract-wasm) and [Electron](https://www.electronjs.org), each under its own license. AI services and models have their own terms.
