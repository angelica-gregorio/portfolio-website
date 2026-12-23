// Runs the whole site on your computer: the static pages plus the API.
// On Vercel, the pages are served directly and api/index.js runs the API.
import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import app from "./app.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const server = express();
server.use(app);
server.use(express.static(root, { dotfiles: "ignore" }));

const port = process.env.PORT || 5000;
server.listen(port, () => {
  console.log(`Portfolio:  http://localhost:${port}`);
  console.log(`Admin:      http://localhost:${port}/admin.html`);
});
