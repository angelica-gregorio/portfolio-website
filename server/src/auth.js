import crypto from "node:crypto";
import mongoose from "mongoose";

// Slow down password guessing: after 10 wrong tries from one address in
// 15 minutes, refuse further tries until the window passes.
//
// Failed tries are stored in MongoDB rather than in memory. On Vercel the
// server runs as many short-lived copies, and an in-memory count would reset
// with each one. MongoDB deletes each record by itself after 15 minutes.
const WINDOW_MS = 15 * 60_000;
const MAX_FAILS = 10;

const LoginFail = mongoose.models.LoginFail || mongoose.model("LoginFail", new mongoose.Schema({
  ip: { type: String, required: true, index: true },
  at: { type: Date, default: Date.now, expires: WINDOW_MS / 1000 },
}));

const hash = s => crypto.createHash("sha256").update(s).digest();

// Protects write routes. The admin page sends the password in a header.
export async function requireAdmin(req, res, next) {
  try {
    const ip = req.ip || "unknown";
    const since = new Date(Date.now() - WINDOW_MS);
    const recent = await LoginFail.countDocuments({ ip, at: { $gt: since } });
    if (recent >= MAX_FAILS) {
      res.set("Retry-After", String(WINDOW_MS / 1000));
      return res.status(429).json({ error: "Too many wrong passwords. Try again in 15 minutes." });
    }

    const expected = process.env.ADMIN_PASSWORD || "";
    const given = req.get("x-admin-password") || "";
    // Compare hashes in constant time, so response timing reveals nothing about the password
    if (!expected || !crypto.timingSafeEqual(hash(given), hash(expected))) {
      if (given) {
        await LoginFail.create({ ip });
        console.warn(`Wrong admin password from ${ip} (${recent + 1}/${MAX_FAILS})`);
      }
      return res.status(401).json({ error: expected ? "Wrong password." : "ADMIN_PASSWORD is not set on the server." });
    }
    next();
  } catch (err) {
    next(err);
  }
}
