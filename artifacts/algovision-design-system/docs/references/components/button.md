# Button

- **Source:** `artifacts/algovision/src/index.css:64-69`; examples in
  `artifacts/algovision/src/App.tsx:90,104-106,121,129`.
- **Source form:** native `button` and router `Link` elements sharing `.btn`.
- **Variants:** default surface, primary action, and quiet/ghost action.
- **States:** hover lifts by one pixel and changes surface; disabled controls dim
  and stop moving; keyboard focus uses a 3px primary-tinted outline.
- **Behavior:** preserve native button behavior. `asChild` lets a consuming
  router render its own link element without a nested interactive element.
- **Dependencies:** React and Radix Slot for `asChild`.
