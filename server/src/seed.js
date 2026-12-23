// Copies the default content (js/data.js) into the database.
//   npm run seed         only if the database is empty
//   npm run seed:force   replace what's there with js/data.js
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectDb } from "./db.js";
import Content from "./models/Content.js";
import { SECTIONS, clean } from "./schema.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "js/data.js"), "utf8"), sandbox);
const defaults = sandbox.window.DEFAULT_CONTENT;

await connectDb();
const force = process.argv.includes("--force");
const existing = await Content.findOne({ key: "main" });

if (existing && !force) {
  console.log("The database already has content. Use `npm run seed:force` to replace it with js/data.js.");
} else {
  const doc = existing || new Content({ key: "main" });
  for (const name of Object.keys(SECTIONS)) {
    const { value, error } = clean(name, defaults[name]);
    if (error) throw new Error(`${name}: ${error}`);
    doc.set(name, value);
  }
  await doc.save();
  console.log(existing ? "Replaced the content with js/data.js." : "Added the starting content.");
}
await mongoose.disconnect();
