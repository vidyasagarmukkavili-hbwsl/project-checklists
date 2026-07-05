// Shared schema and seed for the checklist.
//
// SCHEMA v2 (extensible projects model):
// {
//   version: 2,
//   updatedAt: ISO string | null,
//   updatedBy: email | undefined,
//   projects: [
//     {
//       id: "hyva",              // human-readable slug, unique, url-safe
//       name: "Hyva best practices",
//       meta: "Owner: ... | Reviewer: ... | Status: ...",
//       items: [
//         { id: 1, title: "...", description: "..." }   // integer, auto-increment, stable
//       ]
//     }
//   ]
// }
//
// Item ids are integers that auto-increment from the highest existing id within
// a project. They are assigned once and never reused, so a viewer's saved tick
// (kept in their browser by item id) keeps pointing at the same item even after
// deletions and additions.

// Turn a project name into a url-safe slug for use as its id.
export function slugify(name) {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";
}

// Next integer id for a list of items (max existing + 1, starting at 1).
export function nextItemId(items) {
  let max = 0;
  for (const it of items) {
    const n = typeof it.id === "number" ? it.id : parseInt(it.id, 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return max + 1;
}

// The default checklist, used before anything is saved to KV.
export const SEED = {
  version: 2,
  updatedAt: null,
  projects: [
    {
      id: "hyva",
      name: "Hyva best practices",
      meta: "Owner: Vidya | Reviewer: Sandeep | Status: In progress",
      items: [
        { id: 1, title: "Share the current master checklist", description: "Shivam to share the current master checklist. A new todo list will be created from that as the starting baseline." },
        { id: 2, title: "Create new todo list from master", description: "Build a fresh, structured todo list derived from the master checklist so the team has a single clean reference." },
        { id: 3, title: "Share site performance upgrade tracker", description: "Maintain and share a tracker of the current site performance upgrades so progress on optimisations is visible to everyone." },
        { id: 4, title: "Document Hyva component conventions", description: "Capture agreed conventions for building and reusing Hyva components: naming, structure, Alpine.js usage, Tailwind patterns." },
        { id: 5, title: "Define theme compatibility checks", description: "List the checks the team should run to confirm Hyva theme compatibility and graceful fallbacks before shipping." }
      ]
    },
    {
      id: "nextjs",
      name: "Next.js best practices",
      meta: "Owners: Vidya, Kusal | Reviewer: Sandeep | Status: To do",
      items: [
        { id: 1, title: "Create initial draft", description: "Initial draft to be created by Vidya, then collaborated on with Kusal to refine and expand." },
        { id: 2, title: "Collaborate and review with Kusal", description: "Vidya and Kusal to jointly review the draft, align on structure, and agree on the standards to include." },
        { id: 3, title: "Define folder and routing structure", description: "Document the agreed project structure, routing conventions (app vs pages), and file organisation standards." },
        { id: 4, title: "Set data fetching and caching standards", description: "Agree on when to use server components, client components, and the caching or revalidation approach for data." },
        { id: 5, title: "Establish performance and SEO checks", description: "List the performance budgets, image optimisation rules, and SEO checks to verify before each release." }
      ]
    }
  ]
};

// Validate an incoming payload before saving. Returns { ok, value } or { ok, error }.
export function validate(incoming) {
  if (!incoming || typeof incoming !== "object") {
    return { ok: false, error: "Body must be an object." };
  }
  if (!Array.isArray(incoming.projects)) {
    return { ok: false, error: "Expected a 'projects' array." };
  }
  const seenIds = new Set();
  for (const p of incoming.projects) {
    if (!p || typeof p.name !== "string" || !Array.isArray(p.items)) {
      return { ok: false, error: "Each project needs a name and an items array." };
    }
    // id is optional on input; the server assigns a slug when missing. But if an
    // id IS provided, it must be a non-empty string and unique.
    if (p.id !== undefined) {
      if (typeof p.id !== "string" || !p.id) {
        return { ok: false, error: "Project id, when provided, must be a non-empty string." };
      }
      if (seenIds.has(p.id)) {
        return { ok: false, error: "Duplicate project id: " + p.id };
      }
      seenIds.add(p.id);
    }
  }
  return { ok: true, value: incoming };
}
