# VoiceOne — Privacy Policy

_Last updated: 2026-12-13_

VoiceOne translates selected text and reads it aloud. It can also dub videos on YouTube
and on video sites you explicitly enable. This policy explains what data the extension handles.

## Summary

**VoiceOne does not collect, store, or transmit your data to the developer or to any
analytics, advertising, or tracking service. There are no developer‑operated servers.**

## What the extension handles

- **Text you select.** When you choose "Translate & Read" or "Auto Read Original Language",
  the text you have selected is processed so it can be translated and spoken:
  - **Translation** in Chrome is performed on your device by the built-in Translator and
    Language Detector APIs. In Firefox, if you connect a LibreTranslate server, translation
    sends the selected text and requested languages to that server.
  - **Reading aloud** uses native text-to-speech in Chrome and browser speech synthesis in Firefox. If you choose a
    **local** voice, synthesis happens entirely on your device. If you choose one of Chrome's
    **online ("Google") voices**, Chrome sends the text to its speech service to generate the
    audio. This is handled by Chrome itself, under Google's own privacy terms — VoiceOne does
    not receive or store that text.
  - Selected text is held only in memory for the duration of a read‑aloud action and is **not
    persisted**.

- **Video captions (dubbing).** When you start a dub — on YouTube, or on a video site you
  have explicitly enabled — VoiceOne reads that video's **caption track**:
  - Caption data comes from the site you are watching. Chrome translates it on-device.
    In Firefox, if translation is necessary, VoiceOne sends caption text and language codes
    to the LibreTranslate server you chose. VoiceOne uses browser speech synthesis for
    narration. Online voices may send text to the browser or system's voice provider.
  - Captions are held only in memory while the dub is active and are **not persisted**.

- **Your preferences.** Settings such as preferred voice, speech rate/pitch/volume, default
  target language, dub language, original‑audio level, and any custom languages you add are
  saved with `chrome.storage.sync`. Chrome may sync these settings across your own signed‑in
  devices through your Google account. The developer cannot access them.
- **Firefox translation server.** Its URL and optional API key stay in local extension storage.
  The key is included in requests to your configured server when needed. The settings page
  lets you disconnect the server. Firefox's add-on permissions let you revoke consent.

## What the extension does NOT do

- No collection of personal, health, financial, location, web‑history, or
  user‑activity data.
- No analytics, telemetry, advertising, fingerprinting, or tracking.
- No selling user data.
- No remote/hosted code — all logic ships inside the extension package.

## Permissions

VoiceOne requests the minimum permissions needed: `tts` (read aloud), `contextMenus`
(right‑click menu), `scripting` + `activeTab` (show the panel / read the selection on the
current tab only when you invoke the extension), `storage` (save your preferences), and
`sidePanel` (show the settings page docked beside the tab).

Site access is opt‑in per site. Out of the box the only site access is **youtube.com**
(caption loading and playback control). Any other site gets access **only if you enable it
yourself** via the popup's "Enable dubbing on this site" — each grant goes through the browser's
own permission prompt, is used solely to read that site's captions and control the video's
volume for dubbing, and can be revoked at any time in your browser’s extension settings.

## Contact

Questions or issues: please open an issue at
<https://github.com/RohitWaghire/VoiceOne/issues>.
