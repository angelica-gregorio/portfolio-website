import mongoose from "mongoose";

const { Mixed } = mongoose.Schema.Types;

// One document holds the whole portfolio. Each section is checked by
// schema.js before it's saved, so the fields here are kept flexible.
const contentSchema = new mongoose.Schema(
  {
    key: { type: String, default: "main", unique: true },
    profile: { type: Mixed, default: {} },
    projects: { type: [Mixed], default: [] },
    experience: { type: [Mixed], default: [] },
    education: { type: [Mixed], default: [] },
    awards: { type: [Mixed], default: [] },
    certs: { type: [String], default: [] },
    gallery: { type: [Mixed], default: [] },
    skills: { type: [Mixed], default: [] },
  },
  { timestamps: true, minimize: false }
);

export default mongoose.model("Content", contentSchema);
