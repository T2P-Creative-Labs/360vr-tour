<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Product Context

- This project uses Photo Sphere Viewer to render VR360 panoramas.
- Source media is tiled equirectangular imagery at 8K in a 2:1 aspect ratio.
- The tour contains 15 panorama points.
- Core product features are tour navigation, markers, map, and plan views.
- Prefer official Photo Sphere Viewer packages and plugins for viewer, tour, markers, map, and plan features before building custom viewer logic.

## Architecture

- The app uses the Next.js App Router under `src/app`.
- Keep Photo Sphere Viewer integration in client components. Do not access `window`, `document`, or WebGL APIs from server components.
- Separate viewer integration, tour data, and page UI into distinct modules as the codebase grows.
- Represent panoramas, links between points, markers, and map or plan metadata with typed TypeScript data structures instead of hardcoded JSX.

## Build And Validation

- Install dependencies with `npm install`.
- Start local development with `npm run dev`.
- Validate changes with `npm run lint`.
- Build production output with `npm run build`.
- No test framework is configured yet. If tests are added, keep setup minimal and add the command to `package.json`.

## Conventions

- Preserve the tiled equirectangular workflow. Do not replace it with single-image loading unless the task explicitly requires it.
- Optimize for large panorama assets and browser memory use. Avoid unnecessary client-side copies or eager loading of all 15 scenes.
- Use strict TypeScript and the `@/*` import alias for shared code under `src`.
- This repo uses Tailwind CSS v4 and React Compiler. Follow existing config instead of assuming older Tailwind or React patterns.
- When implementing Photo Sphere Viewer features, check the current library documentation and match plugin APIs to the installed version before coding.
