---
name: "Create Panorama Tour Types"
description: "Use when: defining TypeScript data models for panorama nodes, links, markers, map data, and plan data for a Photo Sphere Viewer virtual tour"
argument-hint: "Any overrides for node ids, tile path pattern, marker schema, map image data, or GPS plan data"
agent: "agent"
---
Create strict TypeScript data models for the VR360 tour in this workspace.

Follow [AGENTS.md](../../AGENTS.md) and align with the installed Photo Sphere Viewer packages in [package.json](../../package.json).

Requirements:
- Define typed models for panorama nodes, links between nodes, markers, map metadata, and plan metadata.
- Optimize the design for a tour with 15 panorama points.
- Keep the models compatible with `@photo-sphere-viewer/virtual-tour-plugin`, `@photo-sphere-viewer/markers-plugin`, `@photo-sphere-viewer/map-plugin`, and `@photo-sphere-viewer/plan-plugin`.
- Prefer typed data structures over hardcoded JSX.
- Keep the types practical for tiled equirectangular panoramas.
- Support future growth without overengineering.
- Include marker definitions as a first-class part of each node model.
- Support both map modes used by this workspace: a static image map for the Map plugin and GPS coordinates for the Plan plugin.
- Keep all tour data serializable across the Server Component to Client Component boundary.

Implementation expectations:
- Put shared types in `src/features/tour/types.ts` and sample or seed data in `src/features/tour/data.ts` unless the prompt input overrides this.
- Model the panorama tile source explicitly, including `width`, `cols`, `rows`, `baseUrl`, and a serializable tile path template.
- When multi-resolution tiles are needed, model level metadata explicitly, for example with `levels`, `tileSize`, `maxLevelMobile`, and `maxLevelDesktop`.
- Default node identifiers to `p01` through `p15` and make cross-node links explicit and type-safe.
- Include fields needed for markers and for per-node map or plan hotspot metadata.
- Model static map metadata with image-based coordinates and plan metadata with GPS coordinates.
- Do not put executable callbacks such as `tileUrl` in the shared data module. The client viewer should derive those callbacks.
- If values are not known yet, structure the types and sample data so placeholders are obvious and easy to replace.

Return:
- The files created or updated.
- The exported types and any sample seed data structure.
- A short explanation of how the models map onto Photo Sphere Viewer plugins.
