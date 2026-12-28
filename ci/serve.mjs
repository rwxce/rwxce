// Serves site/ for the scripts in this folder, with no dependencies.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

export const site = join(fileURLToPath(new URL("..", import.meta.url)), "site");
const types = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };

export const serve = () =>
  new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      try {
        let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
        if (p.endsWith("/")) p += "index.html";
        const body = await readFile(join(site, p));
        res.setHeader("content-type", types[extname(p)] ?? "application/octet-stream");
        res.end(body);
      } catch {
        res.statusCode = 404;
        res.end();
      }
    }).listen(0, "127.0.0.1", () => resolve({ base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }));
  });
