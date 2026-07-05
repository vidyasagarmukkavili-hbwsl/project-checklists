// POST /admin/save-faqs  -> save the troubleshooting FAQs (protected, under Access)
//
// Stored under a SEPARATE KV key (faqs:current) from the checklist.

import { validateFaqs, slugify, nextFaqId } from "../api/_faq_schema.js";
import { resolveEditor } from "./_identity.js";

const KEY = "faqs:current";

function json(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
  });
}

function ensureIds(groups) {
  const usedSlugs = new Set();
  for (const g of groups) {
    if (!g.id) {
      let base = slugify(g.name);
      let slug = base, n = 2;
      while (usedSlugs.has(slug)) slug = base + "-" + n++;
      g.id = slug;
    }
    usedSlugs.add(g.id);

    let counter = nextFaqId(g.faqs);
    for (const f of g.faqs) {
      if (typeof f.id !== "number") {
        const parsed = parseInt(f.id, 10);
        if (!isNaN(parsed)) { f.id = parsed; }
        else { f.id = counter++; }
      }
    }
  }
  return groups;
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

  const check = validateFaqs(incoming);
  if (!check.ok) return json({ error: check.error }, 400);

  if (!env || !env.CHECKLIST_KV) {
    return json({ error: "Storage is not configured. Add the CHECKLIST_KV binding and redeploy." }, 500);
  }

  const toSave = {
    version: 1,
    updatedAt: new Date().toISOString(),
    updatedBy: who.email,
    groups: ensureIds(incoming.groups)
  };

  await env.CHECKLIST_KV.put(KEY, JSON.stringify(toSave));
  return json({ ok: true, updatedAt: toSave.updatedAt, updatedBy: who.email });
}
