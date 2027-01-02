# rwxce

Static shelf site in `site/` (en at the root, `es/`, `ca/`), deployed by `pages.yml` on push to `main`. No framework, no build step and no request to another site.

## The shelf

One full screen per project along a helix that never stops: the cover, then each project with its toy, then "under construction". The HTML of each page is a complete document by itself (without JavaScript it is read from top to bottom); `site/assets/shelf.js` turns it into the scene, and if it fails the document stays.

- `site/assets/shelf.js`: navigation (`go(k)` is the only way to change screen: wheel, touch, keys, index, `#id` and focus all use it), layout (`measure`) and the frame loop, which stops while the tab is hidden.
- `site/assets/scene.js`: colours of each screen (`PAL`), the letters and the helix, in WebGL (`makeGL`) and in plain canvas when there is no WebGL (`makeFlat`).
- `site/assets/toys/`: one module per toy, with `html(t)` and `mount(card, env)`. Their texts are in each page, in `#toy-texts`, never in the module.
- `site/language-entry.js`: sends a visitor of the address without a language to the first language of their browser that the shelf has, and remembers the one chosen in the bar. `/es/` and `/ca/` are never redirected. Links to GitHub open in a new tab.
- `site/favicon.svg` is the logo, in the browser tab and in the bar. Do not redraw it.

### Adding a project

1. In en, es and ca: one `article.txt.proj` before "under construction" (`id`, `data-t`, `data-name`), its `a.num` in the index and its texts in `#toy-texts`, all in the same order. Move "under construction" up by one.
2. In `scene.js`, one row in `PAL`, before the last one. In `shelf.js`, its toy in `TOYS` and its colour in `SEED`; `GAME` is the number of Graybox Factory.
3. Its link opens it in the language of the shelf, because the address without a language follows the browser and not what the visitor chose here. If its page is not `https://rwxce.github.io/<id>/<language>/` or it has no public code, add it to `OTHER` in `ci/check-shelf.mjs`. A site with English only at the address without a language is linked with `?lang=en`, or a Catalan or Spanish browser would leave English. Never link a private repository.

- Visible names are written as words, without hyphens ("Agentic Repo Kit"): title, `data-name` and `aria-label`. Links and ids keep the repository name (`agentic-repo-kit`): old links such as `#agentic-repo-kit` must still arrive.
- Current numbers: 001 Zliding, 002 Mascot Studio, 003 Agentic Repo Kit, 004 Memory Archive, 005 Graybox Factory, 006 under construction.

### Before pushing

- `node --test ci/language-entry.test.mjs` (also in `shelf.yml`) runs `site/language-entry.js` on a fake page: the right button once saved a language that nobody chose.
- `node ci/check-shelf.mjs --online` (also in `shelf.yml`) fails if a project is missing in a language, a link is wrong or does not open, or a name has a hyphen.
- Look at every screen at 390, 768, 1280, 1440 and 1920, in the three languages, and at a short one (390x664, 844x390): the text must not touch the toy, the index or the helix. Look also with reduced motion, without WebGL and without JavaScript.

## Sharing pictures

`CHANNEL=chrome node ci/make-pictures.mjs` draws `site/og/{en,es,ca}.png` and the still cover from the page's own scene; it needs `playwright`, which is not in the repo. With `--linkedin <folder>` it also makes the 1200x627 PNGs. After changing them, raise the `?v=` of `og:image` and `twitter:image` in the three pages: LinkedIn keeps the old picture while the address is the same.
