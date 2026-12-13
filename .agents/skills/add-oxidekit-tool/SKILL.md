---
name: add-oxidekit-tool
description: >-
  End-to-end runbook for adding a new developer utility to OxideKit in SvelteKit
  following Spec-Driven Development, Vitest TDD, Tool Registry conventions, and privacy/SEO gates.
---

# Add a New OxideKit Tool (SvelteKit)

Follow these steps in order whenever implementing a new tool from `docs/specs/01-BRD.md`.

## Checklist

1. **Confirm Spec Exists**
   - Create or review `docs/specs/features/<slug>.spec.md` using the `spec-driven-dev` skill.
   - Verify BRD traceability (`FR-*`, `SEC-*`, `NFR-*`) and consolidation rules (BRD Section 10).

2. **Build Pure Tool Engine via Vitest TDD**
   - Follow the `tdd-workflow` skill.
   - Place pure logic in `src/lib/tools/<slug>/` with co-located `*.spec.ts` unit tests.
   - Guarantee 100% client-side execution and zero persistence of user inputs.

3. **Build Svelte 5 Workspace UI**
   - Place UI components in `src/lib/components/tools/<slug>/` using Svelte 5 runes (`$state`, `$derived`, `$props`) and shared OxideKit workspace primitives.
   - Wrap the workspace in `<svelte:boundary>` for fault isolation.
   - Only include actions relevant to this tool (Copy, Clear, Swap, Upload, Download, Sample, Regenerate).
   - Display required security/privacy disclaimers where applicable (JWT, Hashing, Generators).
   - Ensure full keyboard accessibility (`aria-label`, focus states, WCAG AA contrast in Light & Dark themes).

4. **Register in Typed Tool Registry & Prerendered Route**
   - Add the tool entry (slug, title, category, description, search keywords/aliases, SEO metadata, related tools) to the central Tool Registry (`src/lib/registry/tools.ts`).
   - Create the dedicated route `src/routes/tools/<slug>/+page.svelte` with `<svelte:head>` SEO `<title>`, `<meta name="description">`, canonical URL, usage guide, and related tools.
   - Ensure route is prerendered (`prerender = true` inherited from root `+layout.ts`) and heavy parsers are dynamically imported / route-split.

5. **Final Verification Gate**
   - Run `npm test` (100% pass).
   - Run `npm run check` (`svelte-check`, 0 errors).
   - Run `npm run format && npm run lint` (0 errors).
   - Run `npm run build` (clean static prerender build).
   - Verify zero outbound network calls containing user input and zero browser storage of user input.
