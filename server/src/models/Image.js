import mongoose from "mongoose";

// Photos uploaded from the admin page. The browser shrinks them first
// (longest side 1600 px, WebP), so each one is usually 100–400 KB.
const imageSchema = new mongoose.Schema(
  {
    type: { type: String, required: true }, // e.g. image/webp
    data: { type: Buffer, required: true },
    name: { type: String, default: "" },    // original file name, for reference
  },
  { timestamps: true }
);

export default mongoose.model("Image", imageSchema);
