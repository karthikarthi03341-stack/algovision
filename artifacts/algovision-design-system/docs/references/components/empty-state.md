# Empty state

- **Source:** `artifacts/algovision/src/App.tsx:558`; consumers in the dashboard
  recent-topic and bookmark sections.
- **Source form:** `EmptyBlock` function with a title, supporting text, route, and
  action label.
- **Composition:** concise title, muted explanation, then one compact action.
  The design-system version should accept a route-aware action from its consumer
  rather than importing AlgoVision's router.
- **Dependencies:** React only; the consumer supplies its link behavior.
