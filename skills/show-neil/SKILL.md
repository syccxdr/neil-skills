---
name: show-neil
description: Help users understand relationships, flows, comparisons, thresholds, timelines, or mechanisms through a concise visual explanation when they explicitly invoke this skill.
---

# Show Neil

Make the current topic visible. Skip the preamble. Let the visual carry the explanation, then add only conclusions, source links, and material limits that the visual cannot express clearly.

## Resolve the subject

Use an explicitly named subject first; otherwise use the current conversation topic. Ask one concise question only when the context contains multiple plausible subjects.

## Choose the smallest clear view

Choose by information structure; the formats below are options, not a priority order:

- Use pseudocode, a call tree, component tree, or shallow file tree for logic or ownership.
- Use Mermaid when labeled nodes and edges fully explain a static relationship, sequence, or flow. When the user asks for Mermaid only, return one Mermaid fence and no visualization file.
- Use a focused diff or complete code shape when the point is a change or copyable structure.
- Use a custom static visual when comparison, causality, thresholds, timelines, charts, selection or reordering, or layered structure need more composition.
- Use interactive HTML only when changing an input materially changes understanding, or the user explicitly requests interaction.

Use at most one main visual. Split into two only for two independent conclusions or when one visual would become clearly unreadable.

## Render custom visuals

For a custom visual, load and follow the installed `visualize` skill. It is authoritative for typography, theme tokens, responsive layout, accessibility, the in-conversation file, and the response contract. The local style reference may guide semantic roles, composition, and example selection only; when the two differ, follow `visualize`.

- Static: write the thinnest HTML fragment containing one self-contained inline SVG. Use no JavaScript or controls.
- Interactive: keep one dominant visual and only the controls needed to expose the causal relationship. The first state must already be useful.
- Real product UI: match the product's actual visual language. For technical concepts, follow [references/visual-style.md](references/visual-style.md).
- Export: provide a standalone `.svg` only when the user explicitly asks to export.
- Revision: replace the current version for the same topic; preserve both only when the user asks to compare variants.

## Facts and labels

Use real labels and available data. Reasonable teaching values are allowed when marked `示意` or `约`; never attach a fabricated source. Put only a short source name inside the visual, such as `Liu et al. (2023)`, and put clickable sources plus material caveats in the prose.

## Completion gate

Before responding, render and inspect the result. Confirm that text is not clipped or overlapping, arrows point to the intended target, important labels remain readable, contrast works in the active theme, and meaning is not carried by color alone. For interactive output, change every primary control once and confirm that the visual updates.

Return the visual beside its short conclusion. Do not narrate implementation details or repeat what is already obvious in the visual.
