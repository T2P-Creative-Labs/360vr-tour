---
name: "Wire Scene Data"
description: "Use when: connecting an existing panorama data module to a Photo Sphere Viewer component or Virtual Tour plugin configuration"
argument-hint: "Viewer file, data module, start node, and whether to wire map, plan, and markers"
agent: "agent"
---
Connect an existing tour data module in this workspace to the viewer implementation.

Follow [AGENTS.md](../../AGENTS.md), [viewer.instructions.md](../instructions/viewer.instructions.md), and the installed Photo Sphere Viewer packages in [package.json](../../package.json).

Requirements:
- Use the existing typed data module under `src/features/tour` if present.
- Wire the data into either the viewer component under `src/components/viewer` or directly into `@photo-sphere-viewer/virtual-tour-plugin`, depending on the current code structure.
- Ensure markers, static map metadata, and GPS plan metadata are connected when the data provides them.
- Keep the integration in client components only.
- Respect the Server Component to Client Component boundary: if the data module is imported by a Server Component, keep it serializable and rebuild any required tile callbacks inside the client viewer.

Implementation expectations:
- Reuse the repo's node schema instead of re-declaring ad hoc local types.
- Keep data transformation thin and explicit. Avoid hidden shape conversions unless necessary for plugin compatibility.
- If the viewer expects plugin-specific shapes, create small adapter helpers under `src/features/tour` or `src/components/viewer` rather than embedding transformations inline.
- When wiring multi-resolution tiles, map serializable `levels` or template fields into `tileUrl(col, row, level)` on the client side.
- If preload behavior is required, preload a lower-resolution level for linked scenes rather than the heaviest assets.
- Preserve lifecycle safety: do not recreate the viewer unnecessarily and keep cleanup intact.
- Call out any missing fields that prevent full wiring.

Return:
- The files created or updated.
- How the data was mapped into viewer or plugin configuration.
- Any blockers or assumptions about missing fields.
