// The Firefox build uses an explicitly configured LibreTranslate instance.
// Store connection details locally and use the extension background for requests.
export const LIBRETRANSLATE_NOT_CONFIGURED = "Set up LibreTranslate in VoiceOne settings";

export function translationPermissions(origin, apiKey) {
  return {
    origins: [origin],
    data_collection: apiKey ? ["websiteContent", "authenticationInfo"] : ["websiteContent"],
  };
}

export function libreTranslateEndpoint(input) {
  const url = new URL(input);
  const local = ["localhost", "127.0.0.1"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("Use HTTPS or a local HTTP server");
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new Error("Enter a server URL without credentials, queries or fragments");
  }
  url.pathname = url.pathname.replace(/\/+$/, "") + "/";
  return { url: url.href, origin: url.protocol + "//" + url.hostname + "/*" };
}

export async function libreTranslate(texts, source, target) {
  const { libreTranslate: settings } = await chrome.storage.local.get("libreTranslate");
  if (!settings?.url) throw new Error(LIBRETRANSLATE_NOT_CONFIGURED);
  const endpoint = libreTranslateEndpoint(settings.url);
  if (!(await chrome.permissions.contains(translationPermissions(endpoint.origin, settings.apiKey)))) {
    throw new Error("Reconnect LibreTranslate in VoiceOne settings");
  }
  let response;
  try {
    response = await fetch(new URL("translate", endpoint.url), {
      method: "POST",
      credentials: "omit",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        q: texts,
        source,
        target,
        format: "text",
        ...(settings.apiKey ? { api_key: settings.apiKey } : {}),
      }),
    });
  } catch {
    throw new Error("Couldn't reach the configured LibreTranslate server");
  }
  if (!response.ok) throw new Error(`LibreTranslate returned HTTP ${response.status}`);
  const { translatedText } = await response.json();
  if (!Array.isArray(translatedText) || translatedText.length !== texts.length ||
      translatedText.some((text) => typeof text !== "string")) {
    throw new Error("Unexpected response from LibreTranslate");
  }
  return translatedText;
}
