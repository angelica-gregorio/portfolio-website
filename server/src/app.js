import express from "express";
import { connectDb } from "./db.js";
import api from "./routes/api.js";

const app = express();
app.disable("x-powered-by"); // don't advertise which server software this is
app.set("trust proxy", 1); // behind Vercel's proxy: use the visitor's real address for the login limit

// Photos are uploaded as resized data URLs (usually well under 1 MB).
// Vercel refuses request bodies over 4.5 MB, so stay below that.
app.use(express.json({ limit: "4mb" }));

app.use("/api", async (req, res, next) => {
  try { await connectDb(); next(); }
  catch (err) {
    console.error("MongoDB connection failed:", err.message);
    res.status(503).json({ error: "Can't reach the database. Check MONGODB_URI." });
  }
}, api);

app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") return res.status(413).json({ error: "That file is too big." });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

export default app;
