// POST /admin/save   -> save the checklist (protected, under Access)
// GET  /admin/save   -> whoami (confirms Access is injecting identity)

import { validate, slugify, nextItemId } from "../api/_schema.js";
import { resolveEditor } from "./_identity.js";

const KEY = "checklist:current";

function json(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

// Assign ids where missing: projects get a slug from their name (deduped),
// items get the next integer within their project. Existing ids are preserved.
function ensureIds(projects) {
  const usedSlugs = new Set();
  for (const p of projects) {
    if (!p.id) {
      let base = slugify(p.name);
      let slug = base, n = 2;
      while (usedSlugs.has(slug)) slug = base + "-" + n++;
      p.id = slug;
    }
    usedSlugs.add(p.id);

    // Assign integer ids to any items missing one, continuing from the max.
    let counter = nextItemId(p.items);
    for (const it of p.items) {
      if (typeof it.id !== "number") {
        const parsed = parseInt(it.id, 10);
        if (!isNaN(parsed)) { it.id = parsed; }
        else { it.id = counter++; }
      }
    }
  }
  return projects;
}

export async function onRequestPost({ request, env }) {
  const who = await resolveEditor(request, env);
  if (!who.ok) return json({ error: who.error }, who.status);

  let incoming;
  try {
    incoming = await request.json();
  } catch (e) {
    return json({ error: "Body must be valid JSON." }, 400);
  }

  const check = validate(incoming);
  if (!check.ok) return json({ error: check.error }, 400);

  if (!env || !env.CHECKLIST_KV) {
    return json({ error: "Storage is not configured. Add the CHECKLIST_KV binding and redeploy." }, 500);
  }

  const toSave = {
    version: 2,
    updatedAt: new Date().toISOString(),
    updatedBy: who.email,
    projects: ensureIds(incoming.projects)
  };

  await env.CHECKLIST_KV.put(KEY, JSON.stringify(toSave));
  return json({ ok: true, updatedAt: toSave.updatedAt, updatedBy: who.email });
}

export async function onRequestGet({ request, env }) {
  const who = await resolveEditor(request, env);
  return json({ signedInAs: who.ok ? who.email : null });
}
