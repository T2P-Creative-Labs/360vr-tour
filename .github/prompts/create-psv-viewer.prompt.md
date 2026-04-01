---
name: "Create PSV Viewer Component"
description: "Use when: creating a Next.js client viewer component with @photo-sphere-viewer/core and the equirectangular tiles adapter for tiled VR360 panoramas"
argument-hint: "Initial node id, tile path pattern, container behavior, and any UI controls to expose"
agent: "agent"
---
Create a production-ready Next.js client component for this workspace that renders a tiled VR360 panorama with Photo Sphere Viewer.

Follow [AGENTS.md](../../AGENTS.md) and the installed dependencies in [package.json](../../package.json).

Requirements:
- Use `@photo-sphere-viewer/core` with `@photo-sphere-viewer/equirectangular-tiles-adapter`.
- Keep all viewer code in a client component.
- Use strict TypeScript and the `@/*` import alias when shared modules are needed.
- Preserve the tiled equirectangular workflow for 8K 2:1 panoramas.
- Assume each panorama has a low-resolution `baseUrl` plus tiled high-resolution images.
- Keep any tour data passed from server to client fully serializable. Do not require function-valued fields in `src/features/tour`.
- Import the required CSS for Photo Sphere Viewer.
- Create and destroy the viewer instance safely with React lifecycle code.
- Avoid accessing browser-only APIs from server components.
- Keep the component reusable: accept typed props for container sizing, panorama config, and optional callbacks.

Implementation expectations:
- Place the main component under `src/components/viewer`.
- Read tour and panorama data from modules under `src/features/tour` instead of hardcoding scene config in JSX.
- Prefer a focused component and small helper types over large inline logic.
- Use a ref for the container element and ensure the container has an explicit size.
- Build the tiles adapter callback inside the client component from serializable metadata such as `tilePathTemplate`.
- If the task calls for multi-resolution tiles, use the installed adapter's multi-level shape with `levels` and `tileUrl(col, row, level)`.
- Consider mobile constraints: optionally clamp maximum tile level on smaller screens rather than duplicating scene data.
- Default to node identifiers in the form `p01` through `p15` unless the prompt input overrides that convention.
- Support light scene preloading only when the task asks for it, ideally at a lower level such as 1024.
- Add only the minimal code needed to render the initial panorama correctly.
- If the repo structure needs a new helper module, place it under `src` with clear responsibility boundaries.

Return:
- The files created or updated.
- Any required imports, CSS imports, and prop types.
- A short note on how the component should be used from `src/app`.
