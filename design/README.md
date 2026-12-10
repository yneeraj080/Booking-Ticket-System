# Design reference

`stitch-export/` is the UI design generated with **Google Stitch** from a prompt describing
every screen of StagePass. It contains static HTML mockups (one folder per screen) and
`stagepass_design_system.md`, the colour, typography, spacing and motion tokens.

The mockups are reference only. They are not part of the running app. The React frontend in
`frontend/` re-implements these designs as tested components, and its Tailwind theme
(`frontend/src/index.css`) is ported from the design system file.
