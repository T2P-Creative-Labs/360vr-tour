---
name: "Create Panorama Tiles Script"
description: "Use when: creating or updating a Node.js script that converts 8K equirectangular panoramas into multi-level 512px tiles with sharp"
argument-hint: "Input path, output path, tile size, levels, jpeg quality, and whether to write per-scene folders"
agent: "agent"
---
Create or update a Node.js tile generation script for this workspace.

Follow [AGENTS.md](../../AGENTS.md) and keep the output compatible with the Photo Sphere Viewer tiled panorama workflow used in this repo.

Requirements:
- Use `sharp` for image resizing and tile extraction.
- Use `fs-extra` and `path` for file system work.
- Assume the source image is an equirectangular panorama, commonly 8K in a 2:1 aspect ratio.
- Generate 512px tiles by default.
- Support a multi-resolution pyramid by default, for example 512, 1024, 2048, 4096, and 8192.
- Write output in a deterministic folder structure that can be referenced by scene data.

Implementation expectations:
- Prefer a script under `scripts/` unless the repo already uses another tools directory.
- Keep the script rerunnable and idempotent for the same input.
- Make quality, tile size, and levels easy to adjust.
- If the current viewer data schema expects a path template, explain how the generated folder layout maps to that template.
- If the repo needs package updates or npm scripts for running the generator, include them.

Return:
- The files created or updated.
- The command used to run the script.
- The output directory structure the viewer should expect.
