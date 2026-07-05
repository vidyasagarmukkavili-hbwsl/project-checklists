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
// If the KV binding is missing (not yet configured in the dashboard), fall back
// to the seed so the site still renders instead of throwing a 1101 exception.
async function readChecklist(env) {
  if (!env || !env.CHECKLIST_KV) return SEED;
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
// Writes do NOT happen here; the editor saves via POST /admin/save, which sits
// behind Cloudflare Access. Keeping this endpoint read-only means the public
// URL can never be used to modify data, even by mistake.
export async function onRequestGet({ env }) {
  const data = await readChecklist(env);
  return json(data);
}
