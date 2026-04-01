---
name: refactor-by-flow-solid
description: 'Refactor an existing feature by following runtime flow first, then applying SOLID without changing intended behavior. Use for reducing large components, separating responsibilities, and stabilizing complex integrations.'
argument-hint: 'Target feature, current pain points, required behavior to preserve, and whether to extract modules, hooks, or data mappers'
user-invocable: true
disable-model-invocation: false
---

# Refactor By Flow SOLID

## When To Use

- Refactor a large component or module without changing user-visible behavior.
- Split code by runtime flow instead of by arbitrary file size.
- Apply SOLID principles to existing feature code that already works but is hard to extend or debug.
- Untangle mixed concerns such as view rendering, data mapping, side effects, plugin wiring, and error handling.
- Clean up experimental code after debugging or rapid prototyping.

## Core Idea

- Start from the actual execution flow, not from abstract design ideals.
- Identify what the code does in order: input, mapping, initialization, side effects, updates, teardown, UI feedback.
- Preserve that behavior first.
- Then separate responsibilities so each unit has one clear reason to change.
- Prefer small modules with explicit boundaries over one large "smart" file.

## Refactor Goals

- Keep behavior stable.
- Make flow easier to trace.
- Isolate side effects.
- Reduce coupling between data, UI, and infrastructure.
- Improve testability and debuggability.
- Keep changes minimal and reversible.

## Procedure

1. Read the current implementation before proposing structure changes.
2. Map the runtime flow in order:
   - inputs and props
   - derived configuration
   - setup and initialization
   - async loading or network steps
   - event wiring
   - update path when inputs change
   - cleanup and teardown
   - loading, empty, and error UI
3. Mark each code block by responsibility:
   - pure data mapping
   - state management
   - side effects
   - third-party integration
   - rendering
   - diagnostics and logging
4. Identify the current pain points:
   - duplicated logic
   - hidden coupling
   - mixed responsibilities
   - difficult lifecycle cleanup
   - unstable dependencies or repeated re-runs
   - feature-specific logic embedded in generic UI
5. Refactor in the same order as the runtime flow. Do not reorder behavior casually.
6. Extract pure logic first:
   - config builders
   - data mappers
   - formatting helpers
   - marker or node transformers
7. Extract integration-specific logic second:
   - plugin sync helpers
   - viewer lifecycle helpers
   - animation orchestration
   - asset preflight helpers
8. Keep rendering last and as thin as possible.
9. Re-check SOLID after the flow is clear:
   - Single Responsibility: each module should have one main reason to change
   - Open/Closed: add new behavior through new helpers or modules, not by branching one giant file endlessly
   - Liskov: preserve expected contracts when replacing helpers or abstractions
   - Interface Segregation: keep props and helper inputs narrow and specific
   - Dependency Inversion: keep feature code depending on typed interfaces and mappers rather than hardcoded concrete details when practical
10. Validate that setup, update, and cleanup still happen in the correct order.
11. Run lint and any available checks after refactoring.

## Decision Rules

- If logic is pure and reusable, extract it.
- If logic touches browser APIs, lifecycle, or plugins, keep it in a client integration layer.
- If logic exists only to support a single render branch, keep it close unless it obscures the main flow.
- If a helper needs many unrelated inputs, the boundary is probably wrong.
- If a component owns setup, update, cleanup, diagnostics, and rendering all together, split at least the non-render pieces.
- If debugging code becomes permanent, either formalize it as diagnostics or remove it after verification.

## Quality Checks

- The runtime flow can be explained top to bottom in a few steps.
- No extracted module has a vague purpose like "utils" without a clear domain.
- Side effects are not hidden inside pure mapping functions.
- Cleanup is explicit for listeners, timers, animations, observers, and viewer instances.
- Derived config is built in one place.
- User-visible behavior remains the same unless the task explicitly changes it.
- New files are named by responsibility, not by implementation accident.

## Expected Outputs

- Smaller modules aligned with execution flow.
- Clear separation between pure mapping, integration logic, and rendering.
- Reduced repeated logic and easier debugging.
- Focused, minimal refactor patches instead of broad rewrites.

## Example Prompts

- Refactor this viewer component by flow and SOLID. Keep behavior the same.
- Split this feature into mapping, lifecycle, and UI modules without changing output.
- Clean up this plugin integration using flow-first refactoring.
- Extract pure helpers from this component, then isolate side effects.

## Related Customizations

- Use [panorama-feature](../panorama-feature/SKILL.md) when the refactor is specifically about the Photo Sphere Viewer feature in this workspace.
