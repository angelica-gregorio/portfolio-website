// What each section of the portfolio may contain. The server cleans every
// save against these rules, so a typo in the admin page can't break the site.
//
// Field rules:  [type, max length or options, required?]
//   str   text, trimmed and cut to the max length
//   url   a web link (https://...), a site path (resources/...) or an uploaded image (/api/images/...)
//   icon  a Bootstrap Icons class, like bi-trophy-fill
//   color a hex colour, like #005b35
//   bool  true / false
//   enum  one of the listed options
//   list  a list of short texts: [ "list", maxItems, maxLength ]

export const SECTIONS = {
  profile: {
    kind: "object",
    fields: { quote: ["str", 400], about: ["str", 6000] },
  },
  projects: {
    max: 60,
    fields: {
      title: ["str", 160, true], desc: ["str", 1500], tags: ["list", 12, 40],
      icon: ["icon"], img: ["url"], link: ["url"], award: ["str", 140],
    },
  },
  experience: {
    max: 40,
    fields: { co: ["str", 140, true], dt: ["str", 50], ro: ["str", 140], de: ["str", 800] },
  },
  education: {
    max: 12,
    fields: {
      school: ["str", 140, true], deg: ["str", 160], logo: ["url"], bg: ["url"],
      accent: ["color"], full: ["bool"], highlights: ["list", 8, 80], badges: ["list", 16, 100],
    },
  },
  awards: {
    max: 80,
    fields: { dt: ["str", 40], t: ["str", 180, true], o: ["str", 240], ico: ["icon"], top: ["bool"] },
  },
  certs: { kind: "strings", max: 50, len: 160 },
  gallery: {
    max: 120,
    fields: {
      img: ["url", 0, true], label: ["str", 180],
      cat: ["enum", ["competitions", "awards", "volunteerism", "orgs"]],
      span: ["enum", ["sq", "tall", "wide"]],
    },
  },
  skills: {
    max: 12,
    fields: {
      g: ["str", 60, true], color: ["enum", ["red", "purple", "green", "blue", "yellow", "teal"]],
      items: ["list", 40, 60],
    },
  },
};

const str = (v, max) => String(v ?? "").trim().slice(0, max);
const isUrl = u => u === "" || /^https?:\/\/[^\s"'<>]+$/i.test(u) || /^\/?[\w\-./%]+$/.test(u);

function cleanField(rule, v, label) {
  const [type, opt] = rule;
  switch (type) {
    case "str": return str(v, opt);
    case "url": {
      const u = str(v, 2000).replace(/\\/g, "/");
      if (!isUrl(u)) throw new Error(`"${label}" must be a link starting with https:// or a path like resources/images/photo.webp.`);
      return u;
    }
    case "icon": {
      const i = str(v, 60);
      if (i && !/^bi-[a-z0-9-]+$/.test(i)) throw new Error(`"${label}" must be a Bootstrap icon name like bi-trophy-fill.`);
      return i;
    }
    case "color": {
      const c = str(v, 9);
      if (c && !/^#[0-9a-f]{3,8}$/i.test(c)) throw new Error(`"${label}" must be a colour like #005b35.`);
      return c;
    }
    case "bool": return v === true || v === "true";
    case "enum": return opt.includes(v) ? v : opt[0];
    case "list": {
      const arr = Array.isArray(v) ? v : String(v ?? "").split("\n");
      return arr.map(x => str(x, rule[2])).filter(Boolean).slice(0, opt);
    }
    default: return undefined;
  }
}

// Returns { value } or { error } for one section.
export function clean(name, input) {
  const spec = SECTIONS[name];
  if (!spec) return { error: "Unknown section." };
  try {
    if (spec.kind === "object") {
      const out = {};
      for (const [k, rule] of Object.entries(spec.fields)) out[k] = cleanField(rule, input?.[k], k);
      return { value: out };
    }
    if (!Array.isArray(input)) return { error: "Expected a list." };
    if (input.length > spec.max) return { error: `Up to ${spec.max} items.` };
    if (spec.kind === "strings") {
      return { value: input.map(s => str(s, spec.len)).filter(Boolean) };
    }
    const value = input.map((item, i) => {
      const out = {};
      for (const [k, rule] of Object.entries(spec.fields)) {
        out[k] = cleanField(rule, item?.[k], k);
        if (rule[2] === true && !out[k]) throw new Error(`Item ${i + 1} needs a "${k}".`);
      }
      return out;
    });
    return { value };
  } catch (err) {
    return { error: err.message };
  }
}
