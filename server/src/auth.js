import crypto from "node:crypto";

// Slow down password guessing: after 10 wrong tries from one address
// in 15 minutes, refuse further tries until the window passes.
const fails = new Map();
const WINDOW = 15 * 60_000, MAX_FAILS = 10;

// Protects write routes. The admin page sends the password in a header.
export function requireAdmin(req, res, next) {
  const now = Date.now();
  const recent = (fails.get(req.ip) || []).filter(t => now - t < WINDOW);
  if (recent.length >= MAX_FAILS) {
    return res.status(429).json({ error: "Too many wrong passwords. Try again in 15 minutes." });
  }
  const expected = process.env.ADMIN_PASSWORD || "";
  const given = req.get("x-admin-password") || "";
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  if (!expected || !crypto.timingSafeEqual(a, b)) {
    recent.push(now);
    fails.set(req.ip, recent);
    return res.status(401).json({ error: expected ? "Wrong password." : "ADMIN_PASSWORD is not set on the server." });
  }
  next();
}
