// FAQ schema and seed. Stored SEPARATELY from the checklist: different KV key
// (faqs:current) and different endpoint (/api/faqs), so the DevOps checklist JSON
// is never intermingled with troubleshooting content.
//
// SCHEMA (symptom -> action, grouped, renderable flat):
// {
//   version: 1,
//   updatedAt: ISO | null,
//   updatedBy: email | undefined,
//   groups: [
//     {
//       id: "performance",              // readable slug, admin-controllable
//       name: "Performance",
//       faqs: [
//         { id: 1, symptom: "...", action: "..." }   // integer, auto-increment, stable
//       ]
//     }
//   ]
// }

export function slugify(name) {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "group";
}

export function nextFaqId(faqs) {
  let max = 0;
  for (const f of faqs) {
    const n = typeof f.id === "number" ? f.id : parseInt(f.id, 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return max + 1;
}

export const FAQ_SEED = {
  version: 1,
  updatedAt: null,
  groups: [
    {
      id: "performance",
      name: "Performance",
      faqs: [
        { id: 1, symptom: "Render blocking stylesheet is too large to load. Delays and impacts LCP.", action: "Apply critical CSS to the website so above-the-fold content renders without waiting for the full stylesheet." },
        { id: 2, symptom: "Render blocking scripts delay page rendering.", action: "Add the async or defer attribute to script tags so they do not block the parser." },
        { id: 3, symptom: "Large images slow down the page and hurt LCP.", action: "Serve responsive, next-gen image formats (WebP or AVIF), set explicit width and height, and lazy-load below-the-fold images." }
      ]
    },
    {
      id: "general",
      name: "General",
      faqs: [
        { id: 1, symptom: "Layout shifts as the page loads (poor CLS).", action: "Reserve space for images, ads, and embeds with explicit dimensions or aspect-ratio boxes." }
      ]
    }
  ]
};

export function validateFaqs(incoming) {
  if (!incoming || typeof incoming !== "object") {
    return { ok: false, error: "Body must be an object." };
  }
  if (!Array.isArray(incoming.groups)) {
    return { ok: false, error: "Expected a 'groups' array." };
  }
  const seenIds = new Set();
  for (const g of incoming.groups) {
    if (!g || typeof g.name !== "string" || !Array.isArray(g.faqs)) {
      return { ok: false, error: "Each group needs a name and a faqs array." };
    }
    if (g.id !== undefined) {
      if (typeof g.id !== "string" || !g.id) {
        return { ok: false, error: "Group id, when provided, must be a non-empty string." };
      }
      if (seenIds.has(g.id)) {
        return { ok: false, error: "Duplicate group id: " + g.id };
      }
      seenIds.add(g.id);
    }
  }
  return { ok: true, value: incoming };
}
