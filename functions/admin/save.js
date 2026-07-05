// POST /admin/save
//
// This endpoint lives UNDER the /admin path, which is protected by the
// Cloudflare Access application. Because Access covers this path, Cloudflare
// injects the verified editor identity header on requests that reach here, and
// blocks anyone who has not authenticated. That is what makes saving work after
// login, while the public GET at /api/checklist stays open for viewers and CI/CD.

import { SEED } from "../api/_seed.js";

const KEY = "checklist:current";

function json(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export async function onRequestPost({ request, env }) {
  // Access injects this header for authenticated users. If it is missing, the
  // request did not come through Access, so refuse.
  const editor = request.headers.get("Cf-Access-Authenticated-User-Email") || "";
  if (!editor) {
    return json(
      { error: "Not authorised. This endpoint must be reached via Cloudflare Access." },
      403
    );
  }

  let incoming;
  try {
    incoming = await request.json();
  } catch (e) {
    return json({ error: "Body must be valid JSON." }, 400);
  }

  if (!incoming || !Array.isArray(incoming.lists)) {
    return json({ error: "Expected an object with a 'lists' array." }, 400);
  }

  if (!env || !env.CHECKLIST_KV) {
    return json(
      { error: "Storage is not configured. Add the CHECKLIST_KV binding to this Pages project and redeploy." },
      500
    );
  }

  const toSave = {
    version: 1,
    updatedAt: new Date().toISOString(),
    updatedBy: editor,
    lists: incoming.lists
  };

  await env.CHECKLIST_KV.put(KEY, JSON.stringify(toSave));
  return json({ ok: true, updatedAt: toSave.updatedAt, updatedBy: editor });
}

// A GET here lets the editor page confirm who is signed in (nice touch, and a
// quick way to verify Access is injecting identity correctly).
export async function onRequestGet({ request }) {
  const editor = request.headers.get("Cf-Access-Authenticated-User-Email") || "";
  return json({ signedInAs: editor || null });
}
