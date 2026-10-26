# Navigation link

- **Source:** `artifacts/algovision/src/index.css:61-63`; examples in
  `artifacts/algovision/src/App.tsx:83,86`.
- **Source form:** router `Link` elements with `.nav-link` and an active class.
- **Variants:** inactive and current-page states.
- **Behavior:** retain the consumer's router, accessible current-page state,
  hover surface/text change, and small horizontal hover shift. Use `asChild`
  with the application's router link.
- **Dependencies:** React and Radix Slot for router composition.
