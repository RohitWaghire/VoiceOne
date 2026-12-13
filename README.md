# VoiceOne

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install-blue?logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/voiceone/ingbabpokfkldjjpbgjkmfichemjagii)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Chrome](https://img.shields.io/badge/Chrome-138%2B-blue.svg)
![Manifest](https://img.shields.io/badge/Manifest-v3-green.svg)
![Version](https://img.shields.io/badge/version-1.3.0-blue.svg)

Select any text, **translate it**, and have it **read aloud** — or **dub any captioned video**
into your language from the browser toolbar. Chrome uses built-in on-device translation.
[Firefox](#firefox-desktop) can use a LibreTranslate server you choose.

**▶ [Install from the Chrome Web Store](https://chromewebstore.google.com/detail/voiceone/ingbabpokfkldjjpbgjkmfichemjagii)**

VoiceOne has no developer-operated server or analytics. Chrome uses its native translator and
speech API. Firefox uses browser speech synthesis and only contacts the configured translation
server when translation is needed. See the [privacy policy](PRIVACY.md).

---

## Screenshots

Settings and the toolbar popup:

![VoiceOne settings and popup](screenshots/settings.png)

The floating panel reading a translation aloud:

![VoiceOne reading panel](screenshots/panel.png)

---

## Features

- **Right-click → VoiceOne** on any selected text:
  - **Auto Read Original Language** — reads the selection aloud in its own language.
  - **Translate & Read ▸ &lt;language&gt;** — translate into one of ~15 languages and read it.
- **Video dubbing** — choose a target language and turn on the dub in the toolbar popup.
  The original audio ducks while the captions are narrated in sync. You can close the popup
  during playback and reopen it to change the language, mix the original audio, or stop.
- **Works beyond YouTube (new in 1.3)** — dubbing runs on other video sites too, enabled by you,
  one site at a time. See [Supported sites](#supported-sites).
- **Floating control panel** with **Pause · Resume · Repeat · Stop · Clear · ✕** and a live
  status line (e.g. `Translated mixed → fr · Google français`). Drag it by the header.
- **Toolbar popup** mirrors the panel, controls dubbing on any enabled site, and works as a
  fallback control surface.
- **Settings in a side panel (new in 1.3)** — preferences open alongside the page instead of in a
  separate tab: voice, rate, pitch, volume, default target language, the original-audio level
  while dubbing, and which languages appear in the menu — including **adding your own language**
  (name + ISO code + optional voice locale) beyond the built-in set.

---

## Supported sites

| Site | How captions are read | Dub button |
| --- | --- | --- |
| **YouTube** | Dedicated adapter (InnerTube caption API) | Toolbar popup |
| **Vimeo** | Dedicated adapter (player config + WebVTT) | Toolbar popup |
| **Dailymotion** | Dedicated adapter (player metadata, incl. embedded players) | Toolbar popup |
| **Bilibili** | Dedicated adapter (subtitle JSON; usually needs you to be logged in) | Toolbar popup |
| **Any other site** | Generic adapter — the page's standard HTML5 caption tracks | Toolbar popup |

YouTube works out of the box. **Every other site is opt-in:** open the toolbar popup on that site
and click **Enable dubbing on this site**. Approve the browser prompt once to enable it
across sessions. You can revoke site access from the browser’s extension settings.

YouTube has a dedicated content script. Other sites are granted individually by you.

The generic adapter works on any page whose video exposes real caption tracks. Some sites serve
captions through a private API instead, and those need their own adapter — if a site you care
about says *"no captions found on this page"*, open an issue with the URL.

### How dubbing works (and its honest limits)

The dub re-narrates the video's **caption track** (auto-generated or manual — virtually every
instructional video has one), synchronized to the player clock. If the video already has a caption
track in your chosen language, it's used directly — no translation step at all. That means:

- It's a **clear neutral TTS voice**, not a clone of the original speaker's voice.
- A video with **no captions at all** can't be dubbed (you'll get a clear message).
- Caption transcription errors pass through to the narration.
- Live streams aren't supported.

---

## Requirements

- **Google Chrome 138 or newer** (built-in AI APIs).
- Chrome's on-device translation models download on **first use** of a language pair (you'll see
  a "Downloading model… %" status). If a model or language pair isn't available, VoiceOne tells
  you and (where possible) reads the original text instead.

---

## Install

**From the Chrome Web Store (recommended):**
[chromewebstore.google.com/detail/voiceone](https://chromewebstore.google.com/detail/voiceone/ingbabpokfkldjjpbgjkmfichemjagii)

**Or load the source (for development):**

1. Download or clone this repository.
2. Open `chrome://extensions`.
3. Toggle **Developer mode** (top-right).
4. Click **Load unpacked** and select the `VoiceOne` folder.
5. (For local PDFs via `file://`) click **Details** on VoiceOne and enable
   **Allow access to file URLs**.

---

## Usage

**Selections (any page or PDF):**

1. Select text on any page (or in a PDF).
2. Right-click → **VoiceOne** → **Auto Read Original Language** or **Translate & Read ▸ a language**.
3. The floating panel appears, shows the (translated) text, and reads it aloud. Use the panel or
   the toolbar popup to pause/resume/repeat/stop.

**Dubbing on YouTube:**

1. Open a YouTube video with captions and click **VoiceOne** in the browser toolbar.
2. Choose **Dub into**, then turn on **Dub this video**.
3. Close the popup whenever you like. Reopen it to change the language, adjust the
   original-audio level, or turn the dub off. Dubbing ends when you leave the video.

**Dubbing anywhere else:**

1. Open the video and click the **VoiceOne** toolbar icon.
2. Click **Enable dubbing on this site** and approve the browser prompt.
3. Select a language and turn on **Dub this video**.

Defaults for both live in **Settings → Video dubbing**.

### Firefox desktop

Requires Firefox 140 or newer. To try the extension from source:

1. Run `node scripts/build-firefox.mjs`.
2. In Firefox, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, and
   select `dist/firefox/manifest.json`. Firefox unloads temporary add-ons when it restarts.
3. Pin or open **VoiceOne** from Firefox's Extensions menu. For translation between languages,
   open **Settings → Firefox translation**, enter your [LibreTranslate](https://libretranslate.com/)
   server URL and API key if required, and approve the requested permissions. An instance
   running locally at `http://localhost:5000` is supported. Install a system speech voice for
   the target language if Firefox does not list one.

If the video already has captions in the chosen language, Firefox can narrate them without a
translation server. The Firefox build is available for temporary installation from source.

---

## Project layout

| File | Role |
| --- | --- |
| `manifest.json` | MV3 manifest, permissions, menu |
| `background.js` | Extension background: menus, detection, translation, speech, panel state |
| `panel.js` | Floating control panel injected into the page (Shadow DOM) |
| `lib/dub-engine.js` | Site-agnostic dub engine: synced narration, audio duck, per-video state, translation batching |
| `youtube.js` | YouTube site adapter: caption fetch, ad detection, SPA-navigation glue |
| `sites/generic.js` | Adapter for every other site: HTML5 caption tracks + Vimeo / Dailymotion / Bilibili |
| `popup.html` / `popup.js` | Toolbar popup, dub controls, per-site enablement |
| `options.html` / `options.js` | Preferences and Firefox translation connection |
| `scripts/build-firefox.mjs` | Build Firefox Manifest V3 package |
| `lib/languages.js` | Language list + TTS hints |
| `lib/captions.js` | Caption parsers: YouTube json3/srv3, WebVTT, SRT, Bilibili JSON |
| `icons/` | Toolbar/store icons |

Adding a site means writing a `getCues()` for it in `sites/generic.js` and registering its
hostname — the engine and popup controls come for free.

---

## Troubleshooting

- **"No on-device model for X → Y"** — that language pair isn't supported by the built-in
  Translator on your Chrome build; try another target or update Chrome.
- **"no captions found on this page"** — the video has no caption track VoiceOne can read, or the
  site serves captions through a private API that needs its own adapter.
- **Bilibili says subtitles can't be found** — most Bilibili subtitles are only served to
  logged-in users; sign in and reload.
- **Panel doesn't appear over a PDF** — use the **toolbar popup**, which mirrors the same
  controls and status.
- **No voice / wrong language voice** — install or pick a voice in **Settings**; some languages
  use Chrome's online "Google" voices, which need a network connection.
- **"VoiceOne was updated — reload this page"** — after installing or reloading the extension,
  tabs that were already open keep the old script; refresh the tab once (the popup offers a
  **Reload video tab** button).
- **"couldn't load captions"** — YouTube occasionally gates caption requests; reload the page and
  try again, or try another video.

---

## Roadmap

- More site adapters, driven by what people actually ask for.
- Better voices, per-language voice preferences.

---

## License

Released under the [MIT License](LICENSE) © 2026 Rohit Waghire.
