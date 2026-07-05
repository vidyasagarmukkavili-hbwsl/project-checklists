// Cloudflare Access JWT verification (defense in depth).
//
// Cloudflare Access issues a signed JWT stored in the CF_Authorization cookie
// (and mirrored in the Cf-Access-Jwt-Assertion header). Cloudflare validates it
// at the edge before injecting Cf-Access-Authenticated-User-Email. Trusting that
// header alone is already safe for a correctly configured app, because the edge
// strips any client-supplied copy and re-injects based on the validated cookie.
//
// This module adds a second, independent check: we verify the JWT signature
// ourselves against Cloudflare's published public keys. That way, even if a
// request somehow reached the function without passing Access (misconfiguration,
// a path left unprotected), a save is still refused unless a valid, unexpired,
// correctly-audienced token is present.
//
// Setup note: set the AUD environment variable to your Access application's
// Application Audience (AUD) tag, found in the Access application's settings.
// TEAM_DOMAIN defaults to your team domain if AUD is present.

const CERTS_CACHE = { keys: null, fetchedAt: 0 };
const CERTS_TTL_MS = 60 * 60 * 1000; // refresh public keys hourly

function b64urlToUint8(b64url) {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/").padEnd(
    Math.ceil(b64url.length / 4) * 4,
    "="
  );
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

function decodeSegment(seg) {
  const bytes = b64urlToUint8(seg);
  const text = new TextDecoder().decode(bytes);
  return JSON.parse(text);
}

async function getKeys(teamDomain) {
  const now = Date.now();
  if (CERTS_CACHE.keys && now - CERTS_CACHE.fetchedAt < CERTS_TTL_MS) {
    return CERTS_CACHE.keys;
  }
  const url = `https://${teamDomain}/cdn-cgi/access/certs`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not fetch Access public keys.");
  const data = await res.json();
  CERTS_CACHE.keys = data.keys || [];
  CERTS_CACHE.fetchedAt = now;
  return CERTS_CACHE.keys;
}

async function importKey(jwk) {
  return crypto.subtle.importKey(
    "jwk",
    { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
}

// Returns { valid:true, email } or { valid:false, reason }.
// If AUD or TEAM_DOMAIN are not configured, returns { skipped:true } so the
// caller can fall back to trusting the injected header (still safe).
export async function verifyAccessJwt(request, env) {
  const teamDomain = env && env.TEAM_DOMAIN;
  const expectedAud = env && env.AUD;

  // If not configured, signal skip. Caller falls back to header trust.
  if (!teamDomain || !expectedAud) {
    return { skipped: true };
  }

  const token =
    request.headers.get("Cf-Access-Jwt-Assertion") ||
    getCookie(request, "CF_Authorization");

  if (!token) return { valid: false, reason: "No Access token present." };

  const parts = token.split(".");
  if (parts.length !== 3) return { valid: false, reason: "Malformed token." };

  let header, payload;
  try {
    header = decodeSegment(parts[0]);
    payload = decodeSegment(parts[1]);
  } catch (e) {
    return { valid: false, reason: "Token could not be decoded." };
  }

  // Audience check: token must be for THIS application.
  const auds = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!auds.includes(expectedAud)) {
    return { valid: false, reason: "Token audience mismatch." };
  }

  // Expiry check.
  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.exp && nowSec >= payload.exp) {
    return { valid: false, reason: "Token expired." };
  }

  // Signature check against the matching public key (by kid).
  let keys;
  try {
    keys = await getKeys(teamDomain);
  } catch (e) {
    return { valid: false, reason: "Key fetch failed." };
  }
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return { valid: false, reason: "No matching signing key." };

  const key = await importKey(jwk);
  const signed = new TextEncoder().encode(parts[0] + "." + parts[1]);
  const sig = b64urlToUint8(parts[2]);
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    sig,
    signed
  );
  if (!ok) return { valid: false, reason: "Signature verification failed." };

  return { valid: true, email: payload.email || payload.identity || null };
}

function getCookie(request, name) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(new RegExp("(?:^|; )" + name + "=([^;]+)"));
  return match ? decodeURIComponent(match[1]) : null;
}
