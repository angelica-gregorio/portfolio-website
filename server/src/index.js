// Runs the whole site on your computer: the static pages plus the API.
// On Vercel, the pages are served directly and api/index.js runs the API.
import "dotenv/config";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app from "./app.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const server = express();
server.disable("x-powered-by");

// Send the same security headers as Vercel, read from vercel.json,
// so the site behaves the same on your computer as it does live.
const rules = JSON.parse(fs.readFileSync(path.join(root, "vercel.json"), "utf8")).headers || [];
const compiled = rules.map(r => ({ re: new RegExp("^" + r.source.replace(/\(\.\*\)/g, ".*") + "$"), headers: r.headers }));
server.use((req, res, next) => {
  for (const r of compiled) if (r.re.test(req.path)) for (const h of r.headers) res.setHeader(h.key, h.value);
  next();
});

server.use(app);
server.use("/.well-known", express.static(path.join(root, ".well-known")));
server.use(express.static(root, { dotfiles: "ignore" }));

const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`Portfolio:  http://localhost:${port}`);
  console.log(`Admin:      http://localhost:${port}/admin.html`);
});
