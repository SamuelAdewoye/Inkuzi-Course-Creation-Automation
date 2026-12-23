// Tiny static server with CORS + Private Network Access headers so the
// logged-in Inkuzi page (https, public) can fetch the converted course JSON
// from this machine. Read-only, localhost only.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const port = Number(process.env.PORT || 8791);
const types = { ".json": "application/json", ".svg": "image/svg+xml", ".md": "text/markdown; charset=utf-8" };
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Private-Network": "true",
};

http.createServer((req, res) => {
  if (req.method === "OPTIONS") { res.writeHead(204, cors).end(); return; }
  let name = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\/+/, "");
  if (!name || name === "lessons.json") name = "build/lessons.json";
  const file = path.resolve(root, name);
  if (!file.startsWith(root)) { res.writeHead(403, cors).end(); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, cors).end("not found"); return; }
    res.writeHead(200, {
      ...cors,
      "Content-Type": types[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(buf);
  });
}).listen(port, "127.0.0.1", () => console.log(`serving ${root} on http://127.0.0.1:${port}`));
