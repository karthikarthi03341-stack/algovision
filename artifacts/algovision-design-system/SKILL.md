# AlgoVision Design System

## Source and fidelity

This system is extracted from `artifacts/algovision/src/index.css` and
`artifacts/algovision/src/App.tsx`. The source app defines UI styles and a small
set of shared compositions, but no standalone component package. The component
inventory records the reusable patterns; product-specific algorithm content and
navigation data remain in the app.

The source has no separate logo asset. It uses an Activity icon in the app shell,
while its favicon is a plain orange square; neither is treated as a finished
brand logo here. The preview uses the system name as its heading and does not
invent or retain a logo.

## Extracted design guidance

The source has no formal design-guidelines document. These rules are derived
from its theme and repeated component structure:

- The app opens in dark mode and offers a light theme. Preserve both source
  palettes: navy/indigo with cyan accents in dark mode, and warm ivory/green with
  terracotta accents in light mode.
- Use DM Sans for interface and body text, Manrope for display headings, and DM
  Mono for code, compact labels, and algorithm metadata.
- Use the 4px spacing step. Source panels use 16px corners; buttons and fields
  use 9px corners; category tags are fully rounded.
- Keep large page titles visually distinct from their descriptions. Use small
  uppercase monospace eyebrows for section context.
- Panels group related content; tags label a category or short state and should
  not look interactive.
- Preserve visible keyboard focus. Hover treatments are restrained: controls
  and navigation links lift or shift slightly, while active navigation uses a
  low-opacity brand surface.

## Consumer boundary

Use this package for foundations and reusable visual primitives. Keep route
state, topic data, algorithm traces, and product-specific screen compositions in
AlgoVision. See `docs/references/component-inventory.md` for the component build
contracts.
