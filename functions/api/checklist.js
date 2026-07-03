import { SEED } from "./_seed.js";

// KV key under which the whole checklist document is stored.
const KEY = "checklist:current";

// CORS headers so your CI/CD pipeline (and anything else) can fetch the JSON
// from a different origin without being blocked by the browser. GET is public.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...CORS,
      ...extraHeaders
    }
  });
}

// Read the current checklist from KV, falling back to the seed on first run.
async function readChecklist(env) {
  const raw = await env.CHECKLIST_KV.get(KEY);
  if (!raw) return SEED;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return SEED;
  }
}

// Handle CORS preflight.
export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

// GET /api/checklist  ->  public, returns the current checklist JSON.
// This is the canonical endpoint your DevOps team can point CI/CD at.
export async function onRequestGet({ env }) {
  const data = await readChecklist(env);
  return json(data);
}

// POST /api/checklist  ->  protected, saves an updated checklist.
// This path is only reachable behind Cloudflare Access (see README), which
// injects the verified editor identity. We double check that header exists
// so a direct POST that somehow bypasses Access is still rejected.
export async function onRequestPost({ request, env }) {
  const editor =
    request.headers.get("Cf-Access-Authenticated-User-Email") || "";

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

  // Minimal shape validation so a malformed save cannot corrupt the store.
  if (!incoming || !Array.isArray(incoming.lists)) {
    return json({ error: "Expected an object with a 'lists' array." }, 400);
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
