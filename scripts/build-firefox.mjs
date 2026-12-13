import { cp, mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const output = new URL("dist/firefox/", root);
const manifest = JSON.parse(await readFile(new URL("manifest.json", root), "utf8"));

delete manifest.minimum_chrome_version;
delete manifest.side_panel;
manifest.permissions = manifest.permissions.filter((permission) => !["sidePanel", "tts"].includes(permission));
manifest.optional_host_permissions.push("http://localhost/*", "http://127.0.0.1/*");
manifest.background = { scripts: ["background.js"], type: "module" };
manifest.description = "Translate selected text and read it aloud, or dub videos using their captions.";
manifest.browser_specific_settings = {
  gecko: {
    id: "voiceone@voiceone-extension",
    strict_min_version: "140.0",
    data_collection_permissions: {
      required: ["none"],
      optional: ["websiteContent", "authenticationInfo"],
    },
  },
};
for (const resource of manifest.web_accessible_resources) delete resource.use_dynamic_url;

await mkdir(output, { recursive: true });
for (const path of ["background.js", "icons", "lib", "options.html", "options.js",
  "panel.js", "popup.html", "popup.js", "sites", "youtube.js"]) {
  await cp(new URL(path, root), new URL(path, output), { recursive: true });
}
await writeFile(new URL("manifest.json", output), JSON.stringify(manifest, null, 2) + "\n");
console.log("Firefox extension built in dist/firefox");
