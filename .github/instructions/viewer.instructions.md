---
name: "Photo Sphere Viewer Rules"
description: "Use when: creating, editing, refactoring, or debugging viewer components, Photo Sphere Viewer integration, WebGL code, client components, or files under src/components/viewer. Covers client-only boundaries, CSS imports, lifecycle cleanup, and browser API safety."
applyTo: "src/components/viewer/**/*.{ts,tsx}"
---
# Photo Sphere Viewer Rules

- All Photo Sphere Viewer integration must live in client components.
- Add `'use client';` at the top of viewer entry components before any imports.
- Never access `window`, `document`, WebGL, `ResizeObserver`, or DOM refs from server components.
- Import Photo Sphere Viewer CSS in the viewer layer that owns the integration. Keep core, plugin, and Leaflet CSS imports explicit and close to the component or module that requires them.
- Create the viewer instance only after the container element ref is available.
- Destroy the viewer instance during cleanup to avoid leaked WebGL contexts, event listeners, and duplicated plugin state.
- Cleanup must also detach any custom listeners, timers, or observers added around the viewer.
- Keep the container element at a defined size. Do not assume the viewer can infer layout dimensions.
- Read node, marker, map, and plan data from typed modules under `src/features/tour` instead of hardcoding scene configuration in JSX.
- Keep data passed from Server Components to Client Components fully serializable. Do not store callback functions such as `tileUrl` inside `src/features/tour` data modules.
- Preserve the tiled equirectangular workflow. Use `@photo-sphere-viewer/equirectangular-tiles-adapter` with serializable tile metadata in data modules, then build the adapter callback inside the client viewer.
- Prefer tile metadata shaped for production use: `baseUrl`, `tilePathTemplate`, tile size, and optional multi-resolution `levels` data.
- When implementing multi-resolution panoramas, follow the installed adapter API: provide a `levels` array and build `tileUrl(col, row, level)` inside the client viewer.
- For App Router, import third-party global CSS from the root global stylesheet or another allowed global entry, not from a Server Component body.
- Prefer small viewer-focused modules over one large component that mixes data modeling, plugin setup, and page UI.
- Keep plugin setup aligned with workspace defaults: markers enabled, Map plugin uses image coordinates, Plan plugin uses GPS coordinates.
- Default tile generation workflow should favor a Node.js script using `sharp` and 512px tiles, with multiple levels such as 512, 1024, 2048, 4096, and 8192 when source assets support it.
- If mobile performance is a concern, clamp the requested tile level on the client instead of duplicating scene definitions.
- Avoid eager loading all 15 high-resolution scenes unless the task explicitly requires it.
- When exposing callbacks or props, keep them typed and stable enough for React lifecycle usage.
