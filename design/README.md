# Design

Owned by the design role. The source of truth is the design system: https://claude.ai/artifact/Lh7RThZG7sFRZwfpm6PKa2

- design-system/: a copy of its files (tokens.json, README and sections, components with previews, the renderer bundle.js).
  Sections: 1-screens (inventory), 2-slots (slot-size matrix, type per radio), 3-interaction (keys, wheel, touch),
  4-playbook (gate-1 SOP, mockup checklist, render-snapshot review), 5-findings (findings for Gihad).
- mockup-template.html: copy to start a mockup (gate 1).
- reference-3.1.0/: renders of the real 3.1.0 paint code (render harness + render-extra-shots.lua).
- bundle.src.js + build.py: renderer source; build.py injects tokens.json into components/bundle.js.
  previews.py regenerates the screen and component previews. blobs.json maps reference renders to the design system's uploads.
