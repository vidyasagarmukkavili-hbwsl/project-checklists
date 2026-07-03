// Default checklist used the first time the app runs, before anything is saved to KV.
// After the first save from /admin, the KV copy is the source of truth and this is ignored.
export const SEED = {
  version: 1,
  updatedAt: null,
  lists: [
    {
      id: "hyva",
      label: "Hyva best practices",
      meta: "Owner: Vidya | Reviewer: Sandeep | Status: In progress",
      items: [
        { id: "h1", title: "Share the current master checklist", description: "Shivam to share the current master checklist. A new todo list will be created from that as the starting baseline." },
        { id: "h2", title: "Create new todo list from master", description: "Build a fresh, structured todo list derived from the master checklist so the team has a single clean reference." },
        { id: "h3", title: "Share site performance upgrade tracker", description: "Maintain and share a tracker of the current site performance upgrades so progress on optimisations is visible to everyone." },
        { id: "h4", title: "Document Hyva component conventions", description: "Capture agreed conventions for building and reusing Hyva components: naming, structure, Alpine.js usage, Tailwind patterns." },
        { id: "h5", title: "Define theme compatibility checks", description: "List the checks the team should run to confirm Hyva theme compatibility and graceful fallbacks before shipping." }
      ]
    },
    {
      id: "next",
      label: "Next.js best practices",
      meta: "Owners: Vidya, Kusal | Reviewer: Sandeep | Status: To do",
      items: [
        { id: "n1", title: "Create initial draft", description: "Initial draft to be created by Vidya, then collaborated on with Kusal to refine and expand." },
        { id: "n2", title: "Collaborate and review with Kusal", description: "Vidya and Kusal to jointly review the draft, align on structure, and agree on the standards to include." },
        { id: "n3", title: "Define folder and routing structure", description: "Document the agreed project structure, routing conventions (app vs pages), and file organisation standards." },
        { id: "n4", title: "Set data fetching and caching standards", description: "Agree on when to use server components, client components, and the caching or revalidation approach for data." },
        { id: "n5", title: "Establish performance and SEO checks", description: "List the performance budgets, image optimisation rules, and SEO checks to verify before each release." }
      ]
    }
  ]
};
