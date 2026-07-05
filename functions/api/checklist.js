// GET /api/checklist  ->  public, canonical checklist JSON (v2 projects shape).
//
// This is the endpoint the DevOps CI/CD Claude review consumes. Read-only;
// writes happen via POST /admin/save behind Cloudflare Access.

import { SEED } from "./_schema.js";

const KEY = "checklist:current";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...CORS
    }
  });
}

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

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet({ env }) {
  return json(await readChecklist(env));
}
