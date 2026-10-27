# AlgoVision component inventory

Source: the existing `artifacts/algovision` workspace app. Its reusable UI is
implemented as native elements styled by CSS classes, rather than a separately
exported component package. The design-system wrappers preserve those source
styles and native behaviors; router-aware links use `asChild` so the consumer's
router remains in control.

Product-specific compositions such as topic cards, algorithm references, graph
traces, and the global search are intentionally left in AlgoVision.

| Rank | Family | Reference | Dependencies / blockers | Importance evidence | Chunk | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Button | [button.md](components/button.md) | React; Radix Slot only for `asChild` composition | Source `.btn` has default, primary, ghost, hover, and disabled states; used throughout the app | Pilot | implemented |
| 2 | Field | [field.md](components/field.md) | React native input/select | `.field` styles input and select controls across visualizer, graph, structures, and library flows | Pilot | implemented |
| 3 | Panel | [panel.md](components/panel.md) | React; Radix Slot only for semantic composition | `.panel` is the repeated card and content-surface treatment across routes | Pilot | implemented |
| 4 | Badge | [badge.md](components/badge.md) | React native span | `.tag` is used for topic categories, levels, and compact status labels | Pilot | implemented |
| 5 | Navigation link | [navigation-link.md](components/navigation-link.md) | React; Radix Slot for router links | `.nav-link` styles the persistent sidebar navigation and current-page state | Pilot | implemented |
| 6 | Page title | [page-title.md](components/page-title.md) | React | `PageTitle` is shared across workshop pages with an eyebrow, display heading, description, and optional action | Chunk 2 | implemented |
| 7 | Empty state | [empty-state.md](components/empty-state.md) | React; consumer supplies its route-aware action | `EmptyBlock` is reused for empty dashboard sections | Chunk 2 | implemented |
