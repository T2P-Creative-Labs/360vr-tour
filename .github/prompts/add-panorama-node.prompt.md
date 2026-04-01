---
name: "Add Panorama Node"
description: "Use when: adding a new panorama node to the VR360 tour with links, markers, static map metadata, and GPS plan metadata"
argument-hint: "New node id, tile path pattern, links, markers, static map coordinates, and GPS coordinates"
agent: "agent"
---
Add a new panorama node to the existing VR360 tour data in this workspace.

Follow [AGENTS.md](../../AGENTS.md), [viewer.instructions.md](../instructions/viewer.instructions.md), and the existing tour modules under `src/features/tour`.

Requirements:
- Add one node that follows the workspace schema for tiled equirectangular panoramas.
- Include the full panorama tile source with `width`, `cols`, `rows`, `baseUrl`, and the serializable tile path convention already used in the repo.
- Include node-level markers.
- Include static image map metadata for the Map plugin.
- Include GPS plan metadata for the Plan plugin.
- Add or update links from related nodes so tour navigation remains consistent.

Implementation expectations:
- Default to node ids in the form `p01` through `p15`, or extend the same scheme when adding beyond that range.
- Update the typed data module under `src/features/tour` instead of editing JSX directly.
- Keep the node serializable. Do not add executable callbacks to the shared scene data.
- If the repo uses multi-resolution tiles, include the level metadata or tile template fields required by the existing schema.
- Keep links type-safe and bidirectional when the surrounding tour design expects reciprocal navigation.
- If the existing data module is incomplete, normalize it just enough to add the new node cleanly without unrelated refactors.
- Surface any missing information as explicit placeholders only when the prompt input does not provide a value.

Return:
- The files created or updated.
- The new node definition.
- Any assumptions made about neighboring links, markers, map coordinates, or GPS coordinates.
