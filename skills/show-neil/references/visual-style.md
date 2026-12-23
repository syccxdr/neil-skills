# Technical diagram visual style

Read this reference only for custom SVG or interactive HTML. Pick the closest example below and inspect only that SVG unless the composition genuinely combines two patterns.

The bundled `visualize` skill owns typography, theme tokens, responsive behavior, accessibility, file handling, and response behavior. This reference owns only semantic roles, composition patterns, and example selection. Follow `visualize` whenever a rule or example here differs from it.

## Visual grammar

- Treat the examples' 680-unit grid as composition evidence, not an output requirement. Size from the actual host container and reflow when needed.
- Let `visualize` supply the font family, size, line height, and weight. Do not define a separate type system here.
- Use flat shapes with restrained radii and structural strokes. Avoid gradients, shadows, 3D effects, decorative icons, and ornamental chrome.
- Label important values and paths directly. Add a legend only when direct labels cannot explain multiple series.
- Use a concise title, an optional one-line subtitle, one causal or structural center, and a visible payoff or conclusion. Add a muted source footer only when a real source exists.
- Give every SVG `role="img"`, a useful `<title>`, and a short `<desc>`. Pair semantic color with text, position, line style, or shape.

## Semantic palette

Keep semantic meanings stable and implement them with the host theme and series tokens required by `visualize`. The roles below describe intent, not literal hues or CSS values.

| Role | Typical use |
|---|---|
| Neutral | history, scaffolding, axes, inactive regions |
| Normal | ordinary process, primary series, current path |
| Correct | safe, kept, valid, recommended, completed |
| Transition | summary, boundary, warning, transformation |
| Failure | overflow, invalid choice, stop condition, error |
| Merge | composition, injection, aggregation, derived context |

Keep large-area fills subtle and the canvas transparent unless the depicted product needs an opaque surface.

## Composition patterns

| Topic shape | Closest example |
|---|---|
| Algorithm plus scaling evidence | [01-binary-search.svg](examples/01-binary-search.svg) |
| Threshold, stop point, or decision comparison | [02-budget-cutpoint.svg](examples/02-budget-cutpoint.svg) |
| Timeline, cut point, split, or merge | [03-split-merge-timeline.svg](examples/03-split-merge-timeline.svg) |
| Experiment curve or position-dependent effect | [04-lost-in-the-middle.svg](examples/04-lost-in-the-middle.svg) |
| Lifecycle plus before/after payoff | [05-compaction-pipeline.svg](examples/05-compaction-pipeline.svg) |
| Layered architecture or ranked structure | [06-system-prompt-layers.svg](examples/06-system-prompt-layers.svg) |
| Source order transformed into a selected or reordered runtime projection | [07-source-to-projection.svg](examples/07-source-to-projection.svg) |

For source-to-projection diagrams, place the persisted sequence on the left and the runtime result on the right. Keep matching items the same color across both sides; use straight connectors for preserved order, curved connectors for moved items, and dashed connectors for skipped items. Put the non-obvious invariant in a quiet attention strip at the bottom.

These examples are composition evidence, not a rendering contract. Translate their hierarchy, spacing relationships, direct labeling, and semantic roles into the host sizing, typography, and theme tokens required by `visualize`.
