import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createServer } from "vite";

// Vite builds the JS/CSS and copies public assets. For a personal homepage,
// the copy itself should also be in the delivered HTML before hydration.
const distIndex = resolve(import.meta.dirname, "..", "dist", "index.html");
const vite = await createServer({
  appType: "custom",
  logLevel: "silent",
  server: { middlewareMode: true },
});

try {
  const { renderPage } = await vite.ssrLoadModule("/src/sections/index.ts");
  const html = await readFile(distIndex, "utf8");
  const appPattern = /<div id="app">\s*<\/div>/;
  if (!appPattern.test(html)) throw new Error('Could not find an empty <div id="app"> mount point');
  await writeFile(distIndex, html.replace(appPattern, `<div id="app">${renderPage()}</div>`), "utf8");
  console.log("Pre-rendered the résumé into dist/index.html.");
} finally {
  await vite.close();
}
