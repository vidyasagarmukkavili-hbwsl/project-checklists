# HumCommerce project checklists

A shared, hosted checklist for the Hyva and Next.js best practices. Anyone with the
link can view it and tick items (ticks are personal, saved in their own browser).
Only named editors, verified through company Google SSO, can change the actual items.

The checklist data is also exposed as a plain JSON endpoint, so the DevOps team can
point the CI/CD Claude review step at the same company-mandated best practices.

## What is where

```
functions/api/checklist.js   The endpoint. GET is public JSON. POST saves (protected).
functions/api/_seed.js       Default checklist used only on first run, before any save.
public/index.html            The public checklist page (open link).
public/admin/index.html      The editor page (behind Cloudflare Access SSO).
public/style.css             Shared styles.
wrangler.toml                Project + KV binding config.
```

Note: the checklist content itself is NOT in git. Git only holds this app code.
The live content lives in Cloudflare KV and is edited through the /admin page.

## The two URLs once deployed

- Public checklist: `https://YOUR-PROJECT.pages.dev/`  (share this widely)
- JSON for CI/CD:   `https://YOUR-PROJECT.pages.dev/api/checklist`  (GET, returns JSON)
- Editor:           `https://YOUR-PROJECT.pages.dev/admin/`  (SSO-gated, share only with editors)

## Deploy (one time)

You need a free Cloudflare account. Everything below is on the free tier.

### 1. Push this folder to a GitHub repo

```
git init
git add .
git commit -m "Initial checklist tool"
git remote add origin git@github.com:YOUR-ORG/humc-checklists.git
git push -u origin main
```

### 2. Create the Pages project

In the Cloudflare dashboard: Workers & Pages -> Create -> Pages -> Connect to Git.
Pick this repo. Framework preset: none. Build command: leave empty.
Build output directory: `public`. Deploy.

You now have a live `https://YOUR-PROJECT.pages.dev`.

### 3. Create the KV namespace and bind it

Dashboard: Storage & Databases -> KV -> Create namespace. Name it `humc-checklists`.

Then bind it to the Pages project:
Your Pages project -> Settings -> Bindings -> Add -> KV namespace.
Variable name: `CHECKLIST_KV`   (must match exactly).
Select the namespace you just created. Save.

Redeploy (Deployments -> Retry deployment, or push any commit) so the binding
takes effect. Until the first save from /admin, the page shows the seed data.

### 4. Lock the editor behind company SSO (Cloudflare Access)

This is what makes "/admin is not accessible to the public" real. Access runs
at Cloudflare's edge, BEFORE the page loads. Anyone hitting /admin without a
valid session is redirected to Google login and can only continue after they
authenticate with an approved company account. An unauthenticated visitor never
sees the editor, only the Google login prompt.

1. Dashboard -> Zero Trust. (First time: pick the free plan, up to 50 seats.)
2. Settings -> Authentication -> Login methods -> Add Google
   (choose "Google Workspace" and enter your hbwsl.com org to restrict to the
   company domain).
3. Access -> Applications -> Add an application -> Self-hosted.
   - Application name: Checklist editor
   - Session duration: your choice (e.g. 24 hours).
   - Application domain / path: add ONE path:
       `YOUR-PROJECT.pages.dev`  path: `/admin`
     (This protects /admin and everything under it. Leave `/`, `/style.css`,
      `/assets/*`, and `/api/checklist` UNprotected so the public page and the
      CI/CD JSON stay open.)
4. Add a policy:
   - Policy name: Editors
   - Action: Allow
   - Include -> Emails -> add each editor address:
       you@hbwsl.com, cto@hbwsl.com, senior.dev@hbwsl.com ...
     (Or Include -> Emails ending in -> @hbwsl.com to allow the whole company,
      then optionally narrow later. Named emails is the tighter default.)
   Save.

To add an editor later when the CTO asks, add their email to this policy in the
dashboard. About thirty seconds, no code change, no redeploy.

### Why protecting only /admin is enough

The write endpoint (POST /api/checklist) is safe even though the path itself is
not behind Access. The editor page lives under the protected /admin and runs on
the same domain, so when it calls the API the Access session cookie rides along
and Cloudflare injects a verified `Cf-Access-Authenticated-User-Email` header.
The function REQUIRES that header on POST and returns 403 without it. So:

- A random person cannot open /admin at all (Access blocks it at the edge).
- A random person cannot forge a successful POST, because they cannot produce
  the Cloudflare-signed identity header. Only requests that passed Access carry
  it, and Cloudflare, not the browser, sets it.
- GET stays fully public for viewers and for the DevOps CI/CD pull.

This is a standard posture for an internal tool. If you ever want defence in
depth (a signed token exchange between /admin and the API on top of this), say
the word and I will add it.

## Local development (optional)

```
npm install -g wrangler
wrangler pages dev public --kv CHECKLIST_KV
```

Then open the printed localhost URL. Access/SSO does not run locally, so the POST
check will block saves unless you temporarily relax it for local testing.

## Editing content day to day

Go to `/admin/`, sign in with your hbwsl.com Google account, edit, Save.
Changes are live for everyone immediately. No git, no deploy.
