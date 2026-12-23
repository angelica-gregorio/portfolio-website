import { Router } from "express";
import Content from "../models/Content.js";
import Image from "../models/Image.js";
import { requireAdmin } from "../auth.js";
import { SECTIONS, clean } from "../schema.js";

const router = Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const isId = s => /^[a-f0-9]{24}$/.test(s);
const MAX_IMAGE = 2.5 * 1024 * 1024; // bytes, after decoding

const publicView = doc => {
  const out = {};
  for (const name of Object.keys(SECTIONS)) out[name] = doc?.[name] ?? (SECTIONS[name].kind === "object" ? {} : []);
  out.updatedAt = doc?.updatedAt || null;
  return out;
};

// ---------- Public ----------

router.get("/content", wrap(async (req, res) => {
  const doc = await Content.findOne({ key: "main" }).lean();
  if (!doc) return res.status(404).json({ error: "No content yet. Run `npm run seed`." });
  // Vercel's CDN keeps a copy for 30 seconds, then refreshes it in the background.
  // Changes from the admin page show up on the site within about a minute.
  res.set("Cache-Control", "public, max-age=0, s-maxage=30, stale-while-revalidate=600");
  res.json(publicView(doc));
}));

router.get("/images/:id", wrap(async (req, res) => {
  if (!isId(req.params.id)) return res.status(404).end();
  const img = await Image.findById(req.params.id); // not .lean(): this way `data` is always a Buffer
  if (!img) return res.status(404).end();
  // An uploaded image never changes (a new upload gets a new address), so cache it for a year.
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  // An uploaded file can only ever be shown as an image, never run as a page or script
  res.set("Content-Security-Policy", "default-src 'none'; sandbox");
  res.type(img.type).send(img.data);
}));

// ---------- Admin ----------

router.post("/login", requireAdmin, (req, res) => res.json({ ok: true }));

// Fresh copy for the admin page (skips the CDN cache).
router.get("/admin/content", requireAdmin, wrap(async (req, res) => {
  const doc = await Content.findOne({ key: "main" }).lean();
  res.set("Cache-Control", "no-store");
  res.json(publicView(doc));
}));

router.put("/content/:section", requireAdmin, wrap(async (req, res) => {
  const name = req.params.section;
  if (!SECTIONS[name]) return res.status(404).json({ error: "Unknown section." });
  const { value, error } = clean(name, req.body?.value);
  if (error) return res.status(400).json({ error });
  const doc = await Content.findOneAndUpdate(
    { key: "main" },
    { $set: { [name]: value } },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true }
  ).lean();
  res.json(publicView(doc));
}));

// Upload one photo as a data URL: { data: "data:image/webp;base64,...", name }
router.post("/images", requireAdmin, wrap(async (req, res) => {
  const m = /^data:(image\/(?:webp|jpeg|png|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(req.body?.data || ""));
  if (!m) return res.status(400).json({ error: "That doesn't look like a WebP, JPEG, PNG or GIF image." });
  const data = Buffer.from(m[2], "base64");
  if (data.length > MAX_IMAGE) return res.status(413).json({ error: "That image is too big (2.5 MB max after resizing)." });
  const img = await Image.create({ type: m[1], data, name: String(req.body?.name || "").slice(0, 200) });
  res.status(201).json({ url: `/api/images/${img._id}` });
}));

export default router;
