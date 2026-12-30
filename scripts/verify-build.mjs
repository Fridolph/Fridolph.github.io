import { access, readFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";

const dist = resolve(import.meta.dirname, "..", "dist");
const requiredFiles = [
  "index.html",
  ".nojekyll",
  "favicon.svg",
  "avatar.jpg",
  "robots.txt",
  "sitemap.xml",
  "og-cover.png",
];

const failures = [];

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

for (const file of requiredFiles) {
  if (!(await exists(resolve(dist, file)))) failures.push(`Missing dist/${file}`);
}

const html = await readFile(resolve(dist, "index.html"), "utf8");

if (!/<title>Fridolph · 付寅生/.test(html)) failures.push("Document title is missing");
if (!html.includes('id="app"')) failures.push("App mount point is missing");
if (html.includes('src="/src/main.ts"')) failures.push("Source entry point was not bundled");
if (!/<script[^>]+type="module"[^>]+src="\/assets\//.test(html)) {
  failures.push("Hashed module entry was not found in index.html");
}
if (!html.includes("application/ld+json")) failures.push("Person JSON-LD is missing");
if (!html.includes("og-cover.png")) failures.push("Open Graph image metadata is missing");
if (!html.includes("写代码，")) failures.push("Pre-rendered résumé content is missing from processed HTML");
if (!html.includes("fridolph-blog/")) failures.push("Pre-rendered external project links are missing");
if (!html.includes("蜀ICP备2026001212号")) failures.push("ICP record is missing from processed HTML");
if (!html.includes("hobby__media")) failures.push("Pre-rendered hobby media slots are missing");

const assets = await exists(resolve(dist, "assets"))
  ? await readdir(resolve(dist, "assets"))
  : [];
const scripts = assets.filter((file) => file.endsWith(".js"));
const styles = assets.filter((file) => file.endsWith(".css"));
if (scripts.length === 0) failures.push("No bundled JavaScript assets found");
if (styles.length === 0) failures.push("No bundled CSS assets found");

const bundle = (await Promise.all(scripts.map((file) => readFile(resolve(dist, "assets", file), "utf8")))).join("\n");
if (bundle.includes("WebGLRenderer")) failures.push("Legacy 3D renderer leaked into the bundle");

// Legacy demo directories are copied untouched for old deep links.
for (const legacy of ["02js", "img", "contributors", "other"]) {
  if (!(await exists(resolve(dist, legacy)))) failures.push(`Legacy path dist/${legacy} is missing`);
}

const legacyHomeImage = resolve(dist, "img/home_index_img.jpg");
if (await exists(legacyHomeImage)) {
  const { size } = await stat(legacyHomeImage);
  if (size > 2_000_000) failures.push("Legacy home image is unexpectedly large");
}

if (failures.length > 0) {
  console.error(`Build verification failed:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}

const homeKiB = Math.round(Buffer.byteLength(html) / 1024);
console.log(`Build verified: ${scripts.length} JS, ${styles.length} CSS, index.html ${homeKiB} KiB; legacy paths retained.`);
