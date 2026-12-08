---
name: web
description: Web application React/NextJS/TypeScript coding standards, state management patterns, and component guidelines. Use this when working on web code
---

# Energyvision Web Instructions

## Tech Stack and Tooling

- Web app: Next.js 16 + React 19 + Vite + TypeScript (strict)
- Package manager: `pnpm`
- Lint/format: Biome

## TypeScript and React Rules

- Use `type` aliases (not `interface`) for shared shapes.
- Prefer named exports for types/utilities.
- Use functional components.
- Always use `Typography` from `@/core/Typography/Typography` for paragraphs and text instead of raw `<p>` elements or unstyled text wrappers. Set `as` for the semantic element and `variant` (and `group` when needed) for the intended styling; preserve semantic links and controls.
- Keep components and Hooks pure; do not mutate props/state.
- Keep one source of truth for each piece of state (lift state up instead of duplicating it).
- Don't rest spread props blindly onto HTML elements; be explicit about which props are passed down to avoid the risks outlined below.

### The Main Risks of Rest Spreading

1. Passing Invalid HTML Attributes (Console Errors)

When you spread props onto a standard HTML element (like a <div> or <button>), React attempts to apply every single property in that object as a DOM attribute. If your rest object contains custom props meant only for JavaScript logic, React will throw a warning in the console.

2. Accidental Prop Overrides

The order of properties matters in JavaScript object spreading. If you spread rest after explicit props, you might accidentally let the consumer of your component override critical, intentional behavior.


3. Hidden Dependencies & Reduced Readability

Rest spreading creates a "black box." When looking at a component's source code, it becomes difficult to tell exactly what props the component relies on or passes down. This makes refactoring highly error-prone because you cannot easily search for prop usage across your codebase.

4. Unnecessary Re-renders

If you pass down a large rest object that changes its reference on every render (even if the values inside haven't changed), the child component might re-render unnecessarily, degrading performance.

## Website (Next.js)
Before any Next.js work, find and read the relevant doc in node_modules/next/dist/docs/. Your training data is outdated — the docs are the source of truth.

- The website uses Next.js 16. Place new files in the router that matches the surrounding code.
- Prefer server components where already used; mark client components with `"use client"` only when needed.
- Use Next Image, metadata APIs, and established utilities already in `energyvision/web`.
- Use existing route conventions and file organization; don’t mix `app/` and `pages/` in the same hierarchy.
- For Tailwind, prefer the shared preset in brand/tailwind in package `@energyvision/shared` and follow website `tailwind.config.js` patterns.

### Turbopack module-factory errors

For `Module <id> was instantiated because it was required from module <id>, but the module factory is not available` during prerendering, check whether the same runtime module is imported statically in one part of the route graph and dynamically with `import()` elsewhere. This is a reported Turbopack failure mode ([Next.js issue #98099](https://github.com/vercel/next.js/issues/98099)). Compare resolved module paths, not just import strings, and ignore `import type` references because TypeScript erases them. Using one loading mode consistently is a mitigation to test, not proof of cause. 

### Internal Next.js imports (`next/dist/*`)

Anything under `next/dist/*` is internal to Next.js, not public API. Paths and exports can move or change in any release without notice. Prefer the public API, and flag every `next/dist/*` import you find or are about to add.

Watch out for this one in particular:

- `web/next.config.ts` imports `HTML_LIMITED_BOT_UA_RE` from `next/dist/shared/lib/router/utils/html-bots` to build `htmlLimitedBots`. Setting `htmlLimitedBots` replaces the default bot list of Next.js instead of extending it, so the default list is imported and the AI crawlers are appended to it.
- The trade-off is deliberate. If Next.js moves or renames the module, the build fails loudly. The alternative is copying the list into the repo, which keeps building but silently drifts from the defaults of Next.js.
- On every Next.js upgrade, check that the import still resolves, that `next.config.ts` still loads, and that the default list still contains the bots we rely on.
- If the import breaks, first look for the new location in `node_modules/next/dist/`. Only copy the list as a last resort, and then note next to it which Next.js version it was copied from so it can be re-synced.

### Time zone formatting and prerendering

Crawlers that don't run JavaScript only see page content that is in place in the HTML. React emits a Suspense boundary with more than a little content as a fallback plus a hidden streamed segment, also when the content is ready. A page-wide boundary therefore gives those crawlers the loading skeleton instead of the page.

- Do not add a `loading.tsx` or another boundary with a fallback around the published home page content in `web/app/[locale]/page.tsx`. The same goal applies to other routes, but `app/[locale]/(pages)` still has page-wide boundaries.
- Do not use `@date-fns/tz` (`TZDate`, `tz()`) in `web`. `TZDate` creates a `Date` without arguments when constructed, which reads the current time. Next.js fails the build when a Client Component does that in the prerendered shell without a Suspense boundary above it. The dependency was removed from `web` for this reason.
- Use `formatInTimeZone` and `wallClockToDate` from `web/lib/helpers/timeZone.ts` instead. They do the time zone math with `Intl.DateTimeFormat` and keep date-fns `format` with its bundled locales for the text, so the output is the same on the server and in every browser.
- Do not switch the text formatting itself to `Intl.DateTimeFormat`. It changes the strings in several locales (connector words, commas, 12-hour clocks) and depends on the locale data of the runtime, which can differ between the server and a browser.
- A Client Component that really needs the current time during render needs its own Suspense boundary with `fallback={null}`. Keep it around the smallest possible content, so the surrounding content stays in place.
- The home page content differs per dataset, so a component that reads the current time can pass the build for one site and fail it for another. After touching this, build against the datasets in `satellites.json`, e.g. `NEXT_PUBLIC_SANITY_DATASET=global pnpm exec next build --webpack` from `web/`.

## Web Sub-Skills

- `next-dev-loop`: Verify Next.js runtime behavior after app code changes using a running development server.
- `next-cache-components-adoption`: Enable or migrate to Next.js Cache Components and resolve resulting blocking routes.
- `next-cache-components-optimizer`: Optimize an individual Cache Components route for instant navigation and guard it with an end-to-end test.
- `sanity-live-cache-components`: Use when integrating or maintaining Sanity Live content with Next.js Cache Components.
- `algolia-search-implementation`: Use as the implementation checklist for new Algolia search experiences.
- `algolia-instantsearch-ui`: Use for Algolia search results, filters, routing, pagination, and InstantSearch UI work.
- `algolia-autocomplete`: Use for Algolia typeahead, query suggestions, and autocomplete experiences.
- `algolia-ui-libraries`: Use when selecting, installing, upgrading, or auditing Algolia frontend libraries.

## Sentry configuration
- Shared Sentry config is in `web/sentry.shared.ts` and exports:
  - `sentryIgnoreErrors`: array of error patterns to filter (e.g., `_sz` errors, ResizeObserver issues)
  - `allowUrlPattern`: regex limiting error reporting to configured domain
  - `sentryDenyUrls`: array of URL patterns to block (e.g., GTM scripts)
  - `sentryBeforeSend`: function to drop filtered events
- Three init files import from shared: `instrumentation-client.ts` (browser), `sentry.edge.config.ts`, `sentry.server.config.ts`
- Always update shared config first if changing error filtering or URL policies; never duplicate these lists

## Friendly Captcha Widget Guidelines
You are an expert coding assistant tasked with integrating, maintaining, and debugging Friendly Captcha(v2) within this codebase. Always adhere to the official standards defined in the Friendly Captcha Developer Hub.
- **Privacy & Compliance:** Ensure all integrations remain GDPR-compliant. Do not introduce cookies or user tracking mechanisms around the captcha widget.
- **Async Execution:** Always handle the puzzle generation and verification asynchronously to prevent blocking the main user interface thread.
- **Graceful Degradation:** If the Friendly Captcha fallback or endpoint fails, ensure the application fails securely (e.g., locking down the form or falling back to secondary server-side validation).


- **Widget Setup:** Use the official Friendly Captcha SDK script and stylesheet elements. Use 'eu.frcapi.com' as the API endpoint for EU users. Avoid hardcoding site keys; use environment variables or config files.
- **Event Handling:** Explicitly listen for the standard widget lifecycle events:
  - `frc:widget.complete` (or `onToken` callbacks) to extract the verification token and enable form submission.
  - `frc:widget.error` to properly inform the user and log internal telemetry without exposing raw system data.
- **Start Mode:** Prefer `smart` or `focus` activation configurations to optimize background processing when a user interacts with the form. Avoid triggering puzzle generation globally on page load unless explicitly required.

- **Server-to-Server Validation:** Form data must never be processed without verifying the captcha token on the backend server.
- **API Requests:** Always make a POST request to the official verification endpoint (`https://friendlycaptcha.com` or the dedicated EU endpoint based on project configuration).
- **Payload Structure:** Ensure the verification payload strictly includes:
  - `secret`: The secure API key (loaded exclusively via environment variables; NEVER hardcoded).
  - `solution`: The token string sent by the client widget.
  - `sitekey`: The corresponding application sitekey.
  - **Secrets Management:** Treat the Friendly Captcha API secret key as highly sensitive. Reject any code generations that attempt to commit raw keys to git.
- **Content Security Policy (CSP):** Ensure any suggested CSP headers explicitly allow connectivity and script execution for `*.friendlycaptcha.com`.
- **EU Data Isolation:** If the project configuration flags strict EU compliance, route all widget and server validation requests through the dedicated EU endpoint (`*.frcaptcha.com`).

## Web design patters
  On sections where title, hideTitle, ingress and view links are used, ensure it is in its own container and  use px-layout-sm by default then from lg (`lg`) and above it should be px-layout-lg.
  Then the rest of the component can use the appropriate layout grid according to its design and intentions.

### Scroll-driven animation and animation/transform patterns
Scroll-driven animations tie an element's animation directly to the user's scroll position rather than a ticking time clock. While visually engaging, they present distinct accessibility challenges that require careful engineering.

Vestibular Disorders & Motion Sickness: Unexpected movement, scaling, rotation, or fast parallax sliding across the screen can trigger dizziness, nausea, or headaches for users with vestibular or neurological disorders.

Scroll-Driven vs. Scroll-Triggered Differences: Scroll-driven animations scrub back and forth with the scroll bar. Scroll-triggered animations start playing automatically once an element hits a threshold and keep running regardless of scroll speed. Both require restraint.

Keyboard & Screen Reader Impact: Heavy motion or layout shifts can distract or disorient assistive technology users. Interactive elements driven by scroll must remain focusable via keyboard navigation (tabindex).

Zoom and Step-Scrolling: Users relying on OS-level text zoom or step-scrolling devices need animations to scale gracefully without breaking layout or causing text clipping.

Respect prefers-reduced-motion: Users who have enabled the `prefers-reduced-motion` setting in their operating system should experience minimal or no scroll-driven animations.

Implement Feature Detection and Fallbacks: Ensure that scroll-driven animations are only applied if the browser supports the necessary CSS properties. Provide alternative experiences or static content for unsupported browsers.

Avoid Abrupt Luminance and Contrast Shifts: Sudden changes in brightness or contrast can be jarring and uncomfortable for users, particularly those with visual sensitivities. Ensure transitions are smooth and gradual.

Resources: 
- [MDN Web Docs: Scroll-driven animations](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-driven_animations)
- [Josh W. Comeau: Scroll-Driven Animations](https://www.joshwcomeau.com/animation/scroll-driven-animations/)
- [Scroll-Driven Animations Style Guide](https://scroll-driven-animations.style/)


## Flag These Patterns

If found in manually written code, inform the user and suggest refactor:
- `useEffect` used for derived state.
- `any` types.
- `@ts-ignore` / `@ts-expect-error` without justification.
- Mirroring props into state without explicit reason.
- Duplicate state representing the same domain data in multiple places.
- Missing cleanup in subscription/fetch Effects.
- State updates during render without guards.
- Oversized god-components that should be split.
- `unknown` used where a concrete type is known or derivable.
- `Record<string, unknown>` used instead of a proper type definition.
- Type assertions (`as`) used without a preceding runtime check.
- Components exceeding ~200 lines without clear justification.
- Imports from `next/dist/*`, which are internal Next.js modules and not public API. See "Internal Next.js imports".

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->