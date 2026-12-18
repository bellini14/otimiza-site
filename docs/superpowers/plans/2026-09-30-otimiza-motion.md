# Otimiza Official SVG Motion Implementation Plan

**Goal:** Implement a fresh live-vector signature from the official SVG with one GSAP timeline.

**Architecture:** Preserve canonical contours and paint order, wrap original elements in semantic groups, animate clipping and rigid transforms, and rasterize only the final captured video frames. Centralize parameters.

**Tech stack:** SVG, GSAP/CustomEase, Playwright/Chrome, Sharp, PyAV.

- [x] Inspect the three official SVGs and identify canonical source, semantic parts and exact palette.
- [x] Retire rejected implementation and create a separate live SVG project.
- [x] Preserve official source files and all ten geometry elements.
- [x] Implement one central timeline with organization, activation, recomposition, lettering, stabilization, hold and exit.
- [x] Review assembly rhythm independently and correct the premature visual stop.
- [x] Verify geometry equality, colors, no raster, duration, final identity transforms, static hold and positive lettering clearance.
- [x] Review full live playback and key frames independently.
- [x] Capture native, Full HD and 4K videos from the actual final GSAP timeline.
- [x] Decode all 180 frames per file and verify metadata, endpoint purity and hold equality.
- [x] Package editable source and deliver preview plus videos.
