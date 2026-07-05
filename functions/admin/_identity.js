// Resolve the authenticated editor for a protected /admin request.
//
// Two layers:
//  1. The Cf-Access-Authenticated-User-Email header, injected by Cloudflare at
//     the edge only after it validated the signed CF_Authorization cookie.
//  2. (If AUD + TEAM_DOMAIN are configured) an independent JWT signature check
//     via verifyAccessJwt, so a save is refused unless a valid token is proven,
//     even if the request somehow reached us outside Access.
//
// Returns { ok:true, email } or { ok:false, status, error }.

import { verifyAccessJwt } from "./_auth.js";

export async function resolveEditor(request, env) {
  const headerEmail =
    request.headers.get("Cf-Access-Authenticated-User-Email") || "";

  const jwt = await verifyAccessJwt(request, env);

  // JWT verification is configured and it FAILED: hard refuse.
  if (jwt && jwt.valid === false) {
    return { ok: false, status: 403, error: "Not authorised: " + jwt.reason };
  }

  // JWT verification passed: prefer its email (cryptographically proven).
  if (jwt && jwt.valid === true) {
    const email = jwt.email || headerEmail;
    if (!email) {
      return { ok: false, status: 403, error: "Authenticated but no email found." };
    }
    return { ok: true, email };
  }

  // JWT verification skipped (not configured): fall back to header trust.
  if (!headerEmail) {
    return {
      ok: false,
      status: 403,
      error: "Not authorised. This endpoint must be reached via Cloudflare Access."
    };
  }
  return { ok: true, email: headerEmail };
}
