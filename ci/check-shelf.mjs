// The shelf is the same in the three languages: every project is there, with the right links and with its name in words.
// Usage: node ci/check-shelf.mjs [--online]   (no dependencies; --online also opens every link, so a private repository fails)
import { access, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(fileURLToPath(new URL("..", import.meta.url)), "site");
const BASE = "https://rwxce.github.io/rwxce/";
const PAGES = { en: "", es: "es/", ca: "ca/" };
// Projects whose page is not https://rwxce.github.io/<id>/<language>/. `code: false` means that there is no public code.
// Two have English only at the address without a language, which follows the browser: `?lang=en` keeps it in English.
const OTHER = {
  zliding: { page: (lang) => `https://zliding.com/${lang}`, code: false },
  "mascot-studio": { page: (lang) => `https://rwxce.github.io/mascot-studio/${PAGES[lang] || "?lang=en"}` },
  "agentic-repo-kit": { page: (lang) => `https://rwxce.github.io/agentic-repo-kit/${PAGES[lang] || "?lang=en"}` },
};
const SOON = "under-construction";

const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);
const links = new Set();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
// A title broken by hand carries its real words in .sr-only.
const text = (html) => (html.match(/<span class="sr-only">(.*?)<\/span>/s)?.[1] ?? html).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v);

const shelf = {};
for (const [lang, dir] of Object.entries(PAGES)) {
  const file = join(site, dir, "index.html"), html = await readFile(file, "utf8"), where = `/${dir}`;
  const projects = [...html.matchAll(/<article ([^>]*)>(.*?)<\/article>/gs)].map(([, open, body]) => {
    const tag = ` ${open}`, id = attr(tag, "id"), at = `${where}#${id}`;
    const name = attr(tag, "data-name") ?? "", title = text(body.match(/<h2[^>]*>(.*?)<\/h2>/s)?.[1] ?? "");
    const hrefs = [...body.matchAll(/<a\s[^>]*>/g)].map(([a]) => attr(a, "href"));
    if (title !== name) fail(at, `the title "${title}" is not data-name "${name}"`);
    if (!text(body.match(/<p class="d">(.*?)<\/p>/s)?.[1] ?? "")) fail(at, "no description");
    if (id === SOON) {
      if (hrefs.length) fail(at, "a project under construction has links");
    } else {
      if (name.includes("-")) fail(at, `the name "${name}" has a hyphen`);
      const page = OTHER[id]?.page(lang) ?? `https://rwxce.github.io/${id}/${lang}/`;
      if (hrefs[0] !== page) fail(at, `wrong link to the project: ${hrefs[0]}, expected ${page}`);
      const code = OTHER[id]?.code === false ? undefined : `https://github.com/rwxce/${id}`;
      if (hrefs[1] !== code || hrefs.length > 2) fail(at, `wrong link to the code: ${hrefs[1]}`);
    }
    hrefs.forEach((h) => links.add(h));
    return { id, name, number: attr(tag, "data-t") };
  });
  shelf[lang] = projects;
  projects.forEach((p, i) => { if (p.number !== String(i + 1)) fail(`${where}#${p.id}`, `number ${p.number}, expected ${i + 1}`); });

  const index = [...html.matchAll(/<a class="num"[^>]*>/g)].map(([a]) => `${attr(a, "data-go")} ${attr(a, "href")} ${attr(a, "aria-label")}`);
  const wanted = projects.map((p, i) => `${i + 1} #${p.id} ${String(i + 1).padStart(3, "0")} ${p.name}`);
  if (index.join("\n") !== wanted.join("\n")) fail(where, `the index does not match the projects:\n  ${index.join("\n  ")}`);

  const json = html.match(/<script type="application\/json" id="toy-texts">(.*?)<\/script>/s)?.[1] ?? "{}";
  shelf[lang].toys = JSON.parse(json).toys ?? [];

  // What people read or hear: texts, descriptions, labels and the texts of the toys.
  const read = [html.replace(/<(script|style)\b.*?<\/\1>/gs, "").replace(/<[^>]+>/g, " "), json, ...[...html.matchAll(/\s(?:aria-label|content|alt|data-name)="([^"]*)"/g)].map((m) => m[1])];
  for (const { id } of projects) if (id.includes("-") && read.some((r) => r.replace(/https?:\/\/\S+/g, "").toLowerCase().includes(id))) fail(where, `"${id}" is written with hyphens where people read it`);

  // The page's own addresses: files that exist, and the other two languages.
  for (const [, ref] of html.matchAll(/\s(?:src|href|srcset)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (/^https?:/.test(ref)) continue;
    const path = join(dirname(file), ref.split("?")[0], /\/$/.test(ref) ? "index.html" : "");
    await access(path).catch(() => fail(where, `${ref} does not exist`));
  }
  const picture = html.match(/property="og:image" content="([^"]*)"/)?.[1] ?? "";
  if (!picture.startsWith(`${BASE}og/${lang}.png?v=`)) fail(where, `wrong sharing picture: ${picture}`);
  if (html.match(/name="twitter:image" content="([^"]*)"/)?.[1] !== picture) fail(where, "twitter:image is not og:image");
  if (!html.includes(`<link rel="canonical" href="${BASE}${dir}">`)) fail(where, "wrong canonical address");
  if (!html.includes('href="https://github.com/rwxce"')) fail(where, "no link to GitHub");
  for (const [a] of html.matchAll(/<a\s[^>]*href="https:\/\/github\.com\/[^>]*>/g)) if (attr(a, "target") !== "_blank" || attr(a, "rel") !== "noopener") fail(where, `${attr(a, "href")} does not open in a new tab`);
  if (!html.split('rel="stylesheet"')[0].includes(`<script src="${dir && "../"}language-entry.js"></script>`)) fail(where, "language-entry.js is missing before the styles");
  const others = [...html.matchAll(/<a\s[^>]*\sdata-lang="[^>]*>/g)].map(([a]) => attr(a, "data-lang")).sort().join();
  if (others !== Object.keys(PAGES).filter((l) => l !== lang).sort().join()) fail(where, `wrong links to the other languages: ${others}`);
}

const ids = (lang) => shelf[lang].map((p) => p.id);
const every = [...new Set(Object.keys(PAGES).flatMap(ids))];
if (every.length < 6) fail("site", `only ${every.length} screens`);
for (const lang of Object.keys(PAGES)) {
  for (const id of every) if (!ids(lang).includes(id)) fail(`/${PAGES[lang]}`, `${id} is missing`);
  if (ids(lang).join() !== ids("en").join()) fail(`/${PAGES[lang]}`, "the projects are not in the same order as in English");
  for (const p of shelf[lang]) if (p.id !== SOON && p.name !== shelf.en.find((e) => e.id === p.id)?.name) fail(`/${PAGES[lang]}#${p.id}`, `its name is not the English one: "${p.name}"`);
  if (JSON.stringify(shape(shelf[lang].toys)) !== JSON.stringify(shape(shelf.en.toys))) fail(`/${PAGES[lang]}`, "the texts of the toys do not have the same parts as in English");
}

if (process.argv.includes("--online")) {
  await Promise.all([...links].map(async (url) => {
    let status = 0;
    for (let i = 0; i < 3 && status !== 200; i++) {
      if (i) await new Promise((r) => setTimeout(r, 3000));
      status = await fetch(url, { signal: AbortSignal.timeout(20000) }).then((r) => r.status, () => 0);
      if (status === 404) break;
    }
    if (status !== 200) fail(url, status ? `answers ${status}` : "does not answer");
  }));
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${every.length} screens in ${Object.keys(PAGES).length} languages, ${links.size} links${process.argv.includes("--online") ? " opened" : ""}: all right`);
