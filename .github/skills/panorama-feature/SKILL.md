---
name: panorama-feature
description: 'Build or extend the Photo Sphere Viewer panorama feature in this workspace. Use for end-to-end tasks that combine tour types, panorama data, viewer components, plugin wiring, and demo page updates for tiled VR360 scenes with markers, map, and plan support.'
argument-hint: 'Feature goal, target files, start node, data assumptions, and whether to create demo UI'
user-invocable: true
disable-model-invocation: false
---

# Panorama Feature

## When To Use

- Build a new panorama viewer flow from scratch.
- Add or restructure tour data, typed models, and viewer integration in one task.
- Wire Photo Sphere Viewer core, tiled panorama adapter, virtual tour, markers, map, and plan together.
- Update a demo page after changing viewer or tour modules.

## Workspace Defaults

- Viewer components live under `src/components/viewer`.
- Tour types, data, and adapter helpers live under `src/features/tour`.
- Panorama ids default to `p01` through `p15` unless the task says otherwise.
- Each panorama uses tiled equirectangular imagery with `baseUrl` plus high-resolution tiles.
- Shared tour data must stay serializable across the Server Component to Client Component boundary.
- Prefer serializable tile metadata such as `tilePathTemplate`, tile size, and optional multi-resolution level arrays over function-valued fields in the data module.
- Markers are enabled.
- The Map plugin uses image coordinates.
- The Plan plugin uses GPS coordinates.
- Default tile generation workflow should use Node.js with `sharp`, `fs-extra`, and `path`.
- Default production tile size is 512px.
- Default multi-resolution levels are 512, 1024, 2048, 4096, and 8192 unless the source panorama or device constraints require different values.

## Procedure

1. Read [AGENTS.md](../../../AGENTS.md) and [viewer instructions](../../instructions/viewer.instructions.md).
2. Inspect existing files under `src/components/viewer`, `src/features/tour`, and `src/app` before changing structure.
3. Decide whether the task needs one or more of these building blocks:
   - typed tour models and sample data
   - a client viewer component with safe lifecycle cleanup
   - Virtual Tour, Markers, Map, and Plan plugin wiring
   - page integration under `src/app`
4. Keep viewer logic in client components only.
5. Reuse or create typed modules under `src/features/tour` for nodes, links, markers, static map metadata, and GPS plan metadata.
6. Keep tour data serializable. Build `tileUrl` callbacks only inside client viewer code.
7. If the task includes tile generation, create or update a Node.js script using `sharp` that produces a tile pyramid under scene-specific folders.
8. For multi-resolution panoramas, follow the installed adapter API: provide `levels` metadata and derive `tileUrl(col, row, level)` in the client viewer.
9. Import required CSS explicitly for Photo Sphere Viewer core, relevant plugins, and Leaflet when plan view is active.
10. Configure the tiles adapter with the serializable scene metadata plus a client-side callback.
11. If the task includes performance work, preload linked scenes at a low level such as 1024 and clamp maximum requested tile level on mobile when appropriate.
12. Create the viewer only after the container ref exists, and destroy it during cleanup.
13. Avoid eager loading all heavy assets unless the task explicitly requires it.
14. If the task touches app UI, keep the page shell separate from viewer internals.
15. Run `npm run lint` after code changes when feasible.

## Expected Outputs

- Minimal, typed source changes that match the current repo structure.
- Clear separation between viewer code, tour data, and page UI.
- A tile generation workflow that can be rerun deterministically when new panoramas arrive.
- Notes about assumptions for missing panorama assets, map image coordinates, or GPS data.

## Related Customizations

- Use [Create PSV Viewer Component](../../prompts/create-psv-viewer.prompt.md) for viewer-only work.
- Use [Create Panorama Tour Types](../../prompts/create-panorama-types.prompt.md) for data modeling only.
- Use [Create PSV Tour Skeleton](../../prompts/create-psv-tour-skeleton.prompt.md) for a runnable initial integration.
- Use [Add Panorama Node](../../prompts/add-panorama-node.prompt.md) to extend the tour data.
- Use [Wire Scene Data](../../prompts/wire-scene-data.prompt.md) to connect existing data to the viewer.
- Use [Create Panorama Tiles Script](../../prompts/create-panorama-tiles-script.prompt.md) to add or update a Sharp-based tile generation script.
