# SwordHall website workspace

This repository owns the public-facing SwordHall web content.

## Site layout
- `site/index.html` + `site/hall.css`: SwordHall studio homepage for `swordhall.tech`.
- `site/hall.svg`: shared SwordHall sword mark and favicon.
- `site/support/index.html`: central support portal at `swordhall.tech/support/`.
- `site/mechasim/`: MechaSim product website for `sim.swordhall.tech` (separate Vercel project root).

## Ownership boundary
The MechaSim marketing site and future marketing media belong here. The actual MechaSim simulator, solver source, test suite, engineering docs and application releases remain in `BayazidHabibSiddikee/MechaSim`.

Kathchorki is separately hosted at `https://kathchorki.swordhall.tech/`; the SwordHall homepage links to it as the stories and wooden-products shop.

## Updating content
Keep the studio homepage and the MechaSim product site as separate static roots. Add MechaSim marketing images and video assets inside `site/mechasim/assets/`, then reference them from `site/mechasim/index.html`. Do not place simulator application source in this repository.
