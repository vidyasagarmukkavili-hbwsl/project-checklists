// Shared schema and seed for the checklist.
//
// SCHEMA v2 (extensible projects model):
// {
//   version: 2,
//   updatedAt: ISO string | null,
//   updatedBy: email | undefined,
//   projects: [
//     {
//       id: "hyva",              // human-readable slug, unique, url-safe
//       name: "Hyvä Performance Checklist",
//       meta: "Owner: ... | Reviewer: ... | Status: ...",
//       items: [
//         {
//           id: 1,               // integer, auto-increment, stable
//           title: "...",
//           description: "...",
//           section: "..."       // OPTIONAL grouping; consecutive items with the
//                                 // same section render under one header publicly
//         }
//       ]
//     }
//   ]
// }

export function slugify(name) {
  return String(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "project";
}

export function nextItemId(items) {
  let max = 0;
  for (const it of items) {
    const n = typeof it.id === "number" ? it.id : parseInt(it.id, 10);
    if (!isNaN(n) && n > max) max = n;
  }
  return max + 1;
}

// Seed content sourced from the two owner-provided documents:
//   Hyvä Performance Optimization General Checklist (Shivam)
//   Next.js Production Readiness Best Practices & Security Checklist (Kusal)
export const SEED = {
  version: 2,
  updatedAt: null,
  projects: [
    {
      id: "hyva",
      name: "Hyv\u00e4 Performance Checklist",
      meta: "Owner: Shivam | Reviewer: Sandeep | Status: In progress",
      items: [
        { id: 1, section: "Render-Blocking Resources (TBT)", title: "Implement critical CSS", description: "Generate and implement a critical CSS file covering above-the-fold content for each key page type (homepage, PLP, PDP, CMS pages) so initial render doesn't depend on the full stylesheet. Implementation doc: https://docs.google.com/document/d/17srGUHB9UCDR103eEjCfM1gzRI1MopmD-oKk8Zu2nqs/edit?tab=t.0" },
        { id: 2, section: "Render-Blocking Resources (TBT)", title: "Implement Tailwind v4", description: "Upgrade the theme's Tailwind setup to v4 to take advantage of its faster Oxide build engine, smaller generated CSS output, and native CSS-based configuration." },
        { id: 3, section: "Render-Blocking Resources (TBT)", title: "No unnecessary blocking on initial render", description: "Ensure no CSS or JS files block initial rendering unnecessarily. Anything not required for above-the-fold content should be moved out of the critical path." },
        { id: 4, section: "Render-Blocking Resources (TBT)", title: "Third-party scripts loaded via non-blocking methods", description: "Ensure third-party scripts are loaded using non-blocking methods (Hyv\u00e4's init-external-script, or standard async/defer attributes) instead of plain blocking script tags." },
        { id: 5, section: "Render-Blocking Resources (TBT)", title: "Fonts using font-display: swap", description: "Ensure fonts are loaded with font-display: swap to avoid invisible text (FOIT) while web fonts load." },
        { id: 6, section: "Image Optimization (FCP & LCP)", title: "Modern formats & SVG usage", description: "Use modern formats (WebP, AVIF) when possible; prefer SVGs for simple graphics. Note that inline SVGs increase DOM size, while img-referenced SVGs allow caching and preloading for better performance." },
        { id: 7, section: "Image Optimization (FCP & LCP)", title: "Images optimized and compressed", description: "Ensure all images are optimized and compressed to reduce file size without visibly degrading quality." },
        { id: 8, section: "Image Optimization (FCP & LCP)", title: "Responsive image tags in use", description: "Ensure responsive image tags (srcset, sizes) are used to serve the correct image size per device and breakpoint, rather than one fixed size for all viewports." },
        { id: 9, section: "Image Optimization (FCP & LCP)", title: "fetchpriority=\"high\" on above-the-fold images", description: "Ensure critical above-the-fold images (LCP candidates) include fetchpriority=\"high\" so the browser prioritizes fetching them early." },
        { id: 10, section: "Image Optimization (FCP & LCP)", title: "No unused or duplicate images", description: "Verify unused or duplicate images are removed from the repository and media storage to avoid bloat and wasted storage or CDN costs." },
        { id: 11, section: "DOM & Layout Efficiency (CLS)", title: "Lean DOM tree", description: "Keep the DOM tree lean. Remove unnecessary wrappers, hidden elements, or deep nesting that adds no rendering or accessibility value." },
        { id: 12, section: "DOM & Layout Efficiency (CLS)", title: "Reusable Hyv\u00e4 components over legacy elements", description: "Use reusable Hyv\u00e4 components instead of reintroducing legacy Magento (Luma/Knockout) elements or markup patterns." },
        { id: 13, section: "DOM & Layout Efficiency (CLS)", title: "Accessible, performance-friendly HTML structure", description: "Verify HTML structure follows accessibility and performance best practices: semantic tags, proper heading hierarchy, and minimal redundant markup." },
        { id: 14, section: "DOM & Layout Efficiency (CLS)", title: "Avoid per-page stylesheets", description: "Avoid creating separate stylesheets for different pages. Consolidate styles to reduce duplicate CSS requests and improve cache reuse across the site." },
        { id: 15, section: "DOM & Layout Efficiency (CLS)", title: "No layout shift from animations or transitions", description: "Ensure animations or transitions do not cause layout shifts (CLS). Use transform and opacity based animations instead of properties that trigger reflow (width, height, top, margin)." }
      ]
    },
    {
      id: "nextjs",
      name: "Next.js Production Readiness",
      meta: "Owner: Kusal | Reviewer: Sandeep | Status: In progress",
      items: [
        { id: 1, section: "Routing & Rendering", title: "Use layouts to share UI", description: "Use layouts to share UI across pages and enable partial rendering on navigation, instead of duplicating structure per page." },
        { id: 2, section: "Routing & Rendering", title: "Use the Link component", description: "Use the Link component instead of a plain a tag for client-side navigation and automatic route prefetching." },
        { id: 3, section: "Routing & Rendering", title: "Handle errors and 404s gracefully", description: "Add error.tsx and not-found.tsx files to gracefully catch uncaught errors and 404s in production instead of surfacing a broken page." },
        { id: 4, section: "Routing & Rendering", title: "Keep Client/Server Component boundaries intentional", description: "Follow recommended Server/Client composition patterns and check where \"use client\" boundaries are placed so the client-side JavaScript bundle isn't increased unnecessarily." },
        { id: 5, section: "Routing & Rendering", title: "Use request-time APIs intentionally", description: "Note that cookies() and the searchParams prop opt the entire route (or the whole app, if used in the root layout) into Dynamic Rendering. Wrap usage in Suspense boundaries where appropriate." },
        { id: 6, section: "Data Fetching & Caching", title: "Fetch data in Server Components", description: "Leverage Server Components to fetch data on the server so fetching logic and credentials never ship to the client." },
        { id: 7, section: "Data Fetching & Caching", title: "Reserve Route Handlers for client-side access", description: "Use Route Handlers to expose backend resources to Client Components, but avoid calling Route Handlers from Server Components since that adds an unnecessary extra network hop." },
        { id: 8, section: "Data Fetching & Caching", title: "Stream UI with Suspense", description: "Use loading.tsx and React Suspense to progressively send UI to the client instead of blocking the entire route while data loads." },
        { id: 9, section: "Data Fetching & Caching", title: "Fetch data in parallel", description: "Reduce network waterfalls by kicking off independent data requests in parallel rather than awaiting them sequentially." },
        { id: 10, section: "Data Fetching & Caching", title: "Verify caching behavior", description: "Confirm whether each data request is cached and opt in or out deliberately. Wrap non-fetch requests (e.g. ORM or database calls) that should be cached in unstable_cache." },
        { id: 11, section: "Data Fetching & Caching", title: "Serve static assets from /public", description: "Place static images and files in the public directory to take advantage of Next.js's automatic asset caching." },
        { id: 12, section: "UI, Accessibility & Asset Optimization", title: "Optimize fonts with the Font Module", description: "Use next/font to self-host font files automatically, remove external font network requests, and reduce layout shift (CLS)." },
        { id: 13, section: "UI, Accessibility & Asset Optimization", title: "Optimize images with the Image component", description: "Use the Image component so images are automatically resized, prevented from causing layout shift, and served in modern formats like WebP." },
        { id: 14, section: "UI, Accessibility & Asset Optimization", title: "Optimize third-party scripts with the Script component", description: "Use the Script component to automatically defer non-critical third-party scripts so they don't block the main thread." },
        { id: 15, section: "UI, Accessibility & Asset Optimization", title: "Lint for accessibility", description: "Enable the built-in eslint-plugin-jsx-a11y plugin to catch accessibility issues early in development." },
        { id: 16, section: "UI, Accessibility & Asset Optimization", title: "Handle forms with Server Actions", description: "Use Server Actions to handle form submissions, perform server-side validation, and surface errors back to the user." },
        { id: 17, section: "UI, Accessibility & Asset Optimization", title: "Add global error and 404 UI", description: "Add app/global-error.tsx and app/global-not-found.tsx to provide consistent, accessible fallback UI for uncaught errors and unmatched routes across the whole app." },
        { id: 18, section: "Security", title: "Taint sensitive server data", description: "Use React's tainting APIs (experimental_taintObjectReference / taintUniqueValue) to prevent sensitive data objects or values from accidentally being passed to a Client Component." },
        { id: 19, section: "Security", title: "Verify auth inside every Server Action", description: "Check authentication and authorization inside each Server Action itself. Do not rely on Proxy/middleware, layout, or page-level checks alone. Move database access into a server-only Data Access Layer." },
        { id: 20, section: "Security", title: "Rate limit expensive operations", description: "Add rate limiting to costly or sensitive Server Actions and Route Handlers to prevent abuse." },
        { id: 21, section: "Security", title: "Secure environment variables", description: "Ensure all .env.* files are added to .gitignore or AWS Secrets Manager, and only prefix a variable with NEXT_PUBLIC_ if it truly needs to be exposed to the browser." },
        { id: 22, section: "Security", title: "Add a Content Security Policy", description: "Configure a CSP (via headers or middleware) to protect the application against cross-site scripting, clickjacking, and other code-injection attacks." },
        { id: 23, section: "Metadata & SEO", title: "Use the Metadata API", description: "Set page titles, descriptions, and other metadata via the Metadata API to improve search engine optimization." },
        { id: 24, section: "Metadata & SEO", title: "Provide sitemaps and robots rules", description: "Generate a sitemap and a robots.txt file so search engines can crawl and index pages efficiently." },
        { id: 25, section: "Type Safety", title: "Use TypeScript and the TS plugin", description: "Adopt TypeScript along with the Next.js TypeScript plugin for stronger type safety and to catch errors before they reach production." },
        { id: 26, section: "Pre-Launch Verification", title: "Run a production build locally", description: "Run next build to catch build-time errors, then next start to measure performance in a production-like environment. Run before every production deploy." },
        { id: 27, section: "Pre-Launch Verification", title: "Audit Core Web Vitals with Lighthouse", description: "Run Lighthouse in an incognito window to see how real users experience the site, and pair the results with field data such as Core Web Vitals." },
        { id: 28, section: "Pre-Launch Verification", title: "Track real-user Core Web Vitals", description: "Use the useReportWebVitals hook to send Core Web Vitals data to an analytics tool." },
        { id: 29, section: "Pre-Launch Verification", title: "Analyze the JavaScript bundle", description: "Use the @next/bundle-analyzer plugin to identify large modules and dependencies impacting performance. Import Cost, Package Phobia, Bundle Phobia, and bundlejs are useful companions when evaluating new dependencies." }
      ]
    }
  ]
};

// Validate an incoming payload before saving. Returns { ok, value } or { ok, error }.
export function validate(incoming) {
  if (!incoming || typeof incoming !== "object") {
    return { ok: false, error: "Body must be an object." };
  }
  if (!Array.isArray(incoming.projects)) {
    return { ok: false, error: "Expected a 'projects' array." };
  }
  const seenIds = new Set();
  for (const p of incoming.projects) {
    if (!p || typeof p.name !== "string" || !Array.isArray(p.items)) {
      return { ok: false, error: "Each project needs a name and an items array." };
    }
    if (p.id !== undefined) {
      if (typeof p.id !== "string" || !p.id) {
        return { ok: false, error: "Project id, when provided, must be a non-empty string." };
      }
      if (seenIds.has(p.id)) {
        return { ok: false, error: "Duplicate project id: " + p.id };
      }
      seenIds.add(p.id);
    }
  }
  return { ok: true, value: incoming };
}
