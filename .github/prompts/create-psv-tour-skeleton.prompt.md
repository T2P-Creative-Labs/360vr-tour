---
name: "Create PSV Tour Skeleton"
description: "Use when: wiring a working Photo Sphere Viewer skeleton with virtual tour, markers, map, and plan plugins in a Next.js client component"
argument-hint: "Start node, map image asset, plan GPS data, and any layout or control requirements"
agent: "agent"
---
Build a working skeleton viewer for this workspace using the installed Photo Sphere Viewer ecosystem.

Follow [AGENTS.md](../../AGENTS.md) and the dependencies declared in [package.json](../../package.json).

Requirements:
- Use `@photo-sphere-viewer/core`.
- Wire in `@photo-sphere-viewer/equirectangular-tiles-adapter`.
- Wire in `@photo-sphere-viewer/virtual-tour-plugin`.
- Wire in `@photo-sphere-viewer/markers-plugin`.
- Wire in both `@photo-sphere-viewer/map-plugin` and `@photo-sphere-viewer/plan-plugin`.
- Import the required CSS for core, plugins, and Leaflet when plan view is used.
- Keep the viewer implementation in client components only.
- Use typed data modules for tour configuration instead of embedding everything directly in JSX.
- Include marker support in the initial skeleton.
- Keep shared scene data serializable and build adapter callbacks only in the client viewer layer.

Implementation expectations:
- Use this workspace structure by default:
	- `src/components/viewer` for the client viewer component
	- `src/features/tour` for types, sample data, and viewer configuration helpers
- Separate viewer setup, tour data, and page-level UI into distinct modules when more than one file is needed.
- Start from a minimal but runnable skeleton instead of a fully styled product UI.
- Default to a 15-node tour with ids `p01` through `p15` unless the prompt input overrides that convention.
- Choose plugin configuration that matches the workspace defaults: manual positions for tour links, image coordinates for the Map plugin, and geographic coordinates for the Plan plugin.
- Assume each panorama provides a low-resolution `baseUrl` plus high-resolution tiles, and support multi-resolution levels when the task asks for them.
- If the task includes performance tuning, preload linked scenes lightly at a lower tile level and clamp maximum level on mobile.
- Avoid loading all heavy assets eagerly unless the task explicitly requires it.
- Ensure cleanup is handled correctly when the component unmounts.

Return:
- The files created or updated.
- The plugin setup used and why.
- Any assumptions about missing map images, node coordinates, or marker data.
