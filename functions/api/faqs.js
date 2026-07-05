// GET /api/faqs  ->  public, troubleshooting FAQs JSON.
//
// Separate endpoint and separate KV key (faqs:current) from the checklist.
// Read-only; writes happen via POST /admin/save-faqs behind Access.

import { FAQ_SEED } from "./_faq_schema.js";

const KEY = "faqs:current";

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

async function readFaqs(env) {
  if (!env || !env.CHECKLIST_KV) return FAQ_SEED;
  const raw = await env.CHECKLIST_KV.get(KEY);
  if (!raw) return FAQ_SEED;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return FAQ_SEED;
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function onRequestGet({ env }) {
  return json(await readFaqs(env));
}
