// Runs the real site/language-entry.js against a small fake page. Usage: node --test ci/language-entry.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../site/language-entry.js", import.meta.url), "utf8");
const ROOT = "https://example.org/site/";

// Loads the English page and returns the switcher: press a language and see what was saved.
function visit() {
  const store = new Map(), listeners = {};
  runInNewContext(source, {
    URL,
    URLSearchParams,
    navigator: { languages: ["en"] },
    performance: { getEntriesByType: () => [{ type: "navigate" }] },
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    location: Object.assign(new URL(ROOT), { replace: () => {} }),
    document: {
      referrer: "",
      currentScript: { src: `${ROOT}language-entry.js` },
      documentElement: { lang: "en", style: {} },
      querySelectorAll: () => ["en", "ca", "es", "x-default"].map((hreflang) => ({ hreflang })),
      addEventListener: (type, fn) => { listeners[type] = fn; },
    },
  });
  const press = (type, button) => listeners[type]?.({ type, button, target: { closest: () => ({ dataset: { lang: "es" } }) } });
  return { store, press };
}

test("only a real choice is saved: click, keyboard and new tab, not the right button", () => {
  for (const [type, button, saved] of [["click", 0, "es"], ["auxclick", 1, "es"], ["auxclick", 2, undefined]]) {
    const { store, press } = visit();
    press(type, button);
    assert.equal(store.get("lang:/site/"), saved, `${type} ${button}`);
  }
});
