import assert from "node:assert/strict";
import { test } from "node:test";
import { createDubEngine } from "../lib/dub-engine.js";
import { libreTranslate, libreTranslateEndpoint } from "../lib/libretranslate.js";

function fixture(t, { getCues, respond, sourceLang = "it" } = {}) {
  const spoken = [];
  const video = Object.assign(new EventTarget(), {
    volume: 0.8, currentTime: 0, duration: 60, paused: false, seeking: false,
  });
  const prefs = { ytTarget: "it", ytDuck: 0.12 };
  t.mock.method(globalThis, "setInterval", (tick) => {
    video.tick = tick;
    return 1;
  });
  t.mock.method(globalThis, "clearInterval", () => {});
  globalThis.window = {
    speechSynthesis: {
      getVoices: () => [],
      cancel() {},
      speak: (utterance) => spoken.push(utterance.text),
    },
  };
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; }
  };
  globalThis.chrome = {
    runtime: { id: "voiceone", sendMessage: respond },
    storage: { sync: { get: async () => ({ prefs }) } },
  };
  const engine = createDubEngine({
    getVideo: () => video,
    videoKey: () => "video",
    isAdShowing: () => false,
    getCues: getCues || (async () => ({ sourceLang, cues: [{ start: 0, end: 1000, text: "Ciao" }] })),
  }, { findCueIndex: () => 0, bcp47For: () => "it-IT", labelFor: () => "Italian" });
  t.after(() => {
    engine.stop(null);
    delete globalThis.window;
    delete globalThis.SpeechSynthesisUtterance;
    delete globalThis.chrome;
  });
  return { engine, video, spoken };
}

test("video owns the dub after the start request and restores audio on switch off", async (t) => {
  const { engine, video, spoken } = fixture(t);
  await engine.setEnabled(true);
  await engine.setEnabled(true);
  video.tick();
  assert.deepEqual(spoken, ["Ciao"]);
  assert.equal((await engine.stateSnapshot()).active, true);
  assert.equal(video.volume, 0.12);
  await engine.setEnabled(false);
  assert.equal((await engine.stateSnapshot()).active, false);
  assert.equal(video.volume, 0.8);
});

test("switching off during caption loading prevents the stale start", async (t) => {
  const { promise, resolve } = Promise.withResolvers();
  const { engine, video } = fixture(t, { getCues: async () => promise });
  const start = engine.setEnabled(true);
  assert.equal((await engine.stateSnapshot()).preparing, true);
  await engine.setEnabled(false);
  resolve({ sourceLang: "it", cues: [] });
  await start;
  assert.equal((await engine.stateSnapshot()).active, false);
  assert.equal(video.volume, 0.8);
});

test("failed translation turns the switch off and reports the error in the popup", async (t) => {
  const { promise, resolve } = Promise.withResolvers();
  const { engine, video } = fixture(t, { sourceLang: "en", respond: () => promise });
  await engine.setEnabled(true);
  assert.equal((await engine.stateSnapshot()).status, "Translating…");
  resolve({ ok: false, error: "Set up LibreTranslate" });
  await new Promise(setImmediate);
  const state = await engine.stateSnapshot();
  assert.equal(state.active, false);
  assert.match(state.status, /Set up LibreTranslate/);
  assert.equal(video.volume, 0.8);
});

test("LibreTranslate sends a batch to the configured endpoint only after consent", async (t) => {
  let allowed = false;
  globalThis.chrome = {
    storage: { local: { get: async () => ({
      libreTranslate: { url: "http://localhost:5000/api", apiKey: "test-key" },
    }) } },
    permissions: { contains: async (permission) => {
      assert.deepEqual(permission, {
        origins: ["http://localhost/*"],
        data_collection: ["websiteContent", "authenticationInfo"],
      });
      return allowed;
    } },
  };
  t.after(() => { delete globalThis.chrome; });
  const fetch = t.mock.method(globalThis, "fetch", async (url, opts) => {
    assert.equal(url.href, "http://localhost:5000/api/translate");
    assert.equal(opts.redirect, "error");
    assert.deepEqual(JSON.parse(opts.body), {
      q: ["hello"], source: "en", target: "it", api_key: "test-key", format: "text",
    });
    return new Response(JSON.stringify({ translatedText: ["ciao"] }));
  });
  await assert.rejects(libreTranslate(["hello"], "en", "it"), /Reconnect/);
  assert.equal(fetch.mock.callCount(), 0);
  allowed = true;
  assert.deepEqual(await libreTranslate(["hello"], "en", "it"), ["ciao"]);
  assert.throws(() => libreTranslateEndpoint("http://server.example"), /Use HTTPS/);
});
