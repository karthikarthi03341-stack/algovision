# Field

- **Source:** `artifacts/algovision/src/index.css:70`; examples in
  `artifacts/algovision/src/App.tsx:253,260,296-298,357-358,397-398`.
- **Source form:** native `<input>` and `<select>` with the shared `.field` class.
- **Variants:** text inputs and native selects share a full-width, 40px-minimum
  control, 9px radius, 12px horizontal padding, and semantic input border.
- **Behavior:** preserve native keyboard, validation, disabled, and form-control
  behavior. `Field` and `FieldSelect` are thin typed wrappers.
- **Dependencies:** React only.
