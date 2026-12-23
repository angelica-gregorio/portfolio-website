import mongoose from "mongoose";

// Reuse one connection across requests. On Vercel, a warm function
// keeps this between calls instead of reconnecting every time.
let pending = null;

export function connectDb() {
  if (!pending) {
    if (!process.env.MONGODB_URI) return Promise.reject(new Error("MONGODB_URI is not set."));
    pending = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
      .catch(err => { pending = null; throw err; });
  }
  return pending;
}
