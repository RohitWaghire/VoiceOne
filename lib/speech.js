export function getVoices() {
  if (chrome.tts) {
    return new Promise((resolve) => chrome.tts.getVoices((voices) => resolve(voices || [])));
  }
  return Promise.resolve((globalThis.speechSynthesis?.getVoices() || [])
    .map(({ name, lang }) => ({ voiceName: name, lang })));
}

export function speak(text, speechOptions) {
  if (chrome.tts) {
    chrome.tts.speak(text, speechOptions);
    return;
  }
  const { voiceName, onEvent, ...options } = speechOptions;
  const synth = globalThis.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  Object.assign(utterance, options);
  utterance.voice = synth.getVoices().find((voice) => voice.name === voiceName) || null;
  utterance.onstart = onEvent;
  utterance.onend = onEvent;
  utterance.onerror = onEvent;
  synth.speak(utterance);
}

export function controlSpeech(action) {
  if (chrome.tts) chrome.tts[action]();
  else globalThis.speechSynthesis?.[action === "stop" ? "cancel" : action]();
}
