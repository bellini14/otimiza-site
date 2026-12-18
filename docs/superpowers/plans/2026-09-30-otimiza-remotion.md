# Otimiza Remotion Implementation Plan

> **For agentic workers:** Use subagent-driven-development for the independent geometry, render tooling and motion review tasks. Keep animation implementation with the primary agent.

**Goal:** Deliver a new deterministic 180-frame Remotion signature and its editable source, based exclusively on the official SVG.

**Architecture:** Isolated project at `outputs/otimiza-remotion`. Exact SVG data preparation; pure frame state; independent React SVG components; Remotion Studio and renderer share one composition.

**Tech Stack:** React, TypeScript, Remotion 4.0.530, SVG, Node test runner. Version 4.0.531 was rejected after verifying an empty queue.js in the official CLI tarball; the previous release has the required Studio implementation.

---

## Task 1 — Official geometry

- [ ] Add `scripts/prepare-brand.mjs`, `public/logo-oficial.svg`, `src/brand/generated.ts`.
- [ ] Preserve every original d/points/fill and paint order; export analytic bounds and SHA256 provenance.
- [ ] Run `npm run brand:check` against the copied official source.

## Task 2 — Frame timeline and React composition

- [ ] Write `src/motion.test.ts` for deterministic seeking, static hold, blank endpoints and safe recomposition; confirm initial failure.
- [ ] Add `src/motion.ts`, `src/layout.ts` and six focused component files plus `Symbol.tsx`.
- [ ] Register `OtimizaSignature` in `src/Root.tsx` / `src/index.ts`: 1600 × 1200, 30 fps, 180 frames.
- [ ] Run tests and TypeScript checks. All animation state must derive from `useCurrentFrame()` and pure interpolation; no autonomous CSS or clocks.

## Task 3 — Preview and render

- [ ] Install pinned isolated dependencies, add `remotion.config.ts`, `scripts/render.mjs` and Studio/render commands.
- [ ] Render representative frames through Remotion; inspect sheet and full motion, with independent motion review.
- [ ] Render MP4 through official Remotion renderer; check decoded 180-frame/30-fps/1600×1200 metadata, static hold and blank endpoints.

## Task 4 — Delivery

- [ ] Document components, timeline, SVG preparation, Studio and render commands in README.
- [ ] Package editable source without dependencies or transient render files.
- [ ] Open preview and deliver MP4 plus source archive using absolute file links.

Existing site files and prior delivered artifacts are outside this new implementation.
