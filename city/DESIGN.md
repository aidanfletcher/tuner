# Cornerstone: design notes (working title)

A mobile-first isometric city builder with a retro pixel look. It runs in the browser as one HTML file.

## What the player enjoys most
Planning the layout, watching the town grow, and seeing the residents do well.

## Decisions so far
- **Depth:** middle. Zones (homes, shops, industry), roads, power and a few services. No water pipes or traffic simulation yet.
- **Mode:** a sandbox at your own pace, guided by a chain of goals.
- **Progression:** goals unlock buildings for now; a tech tree comes later. You expand by buying 16×16 plots of land next to the town.
- **View:** isometric 64×64 map, drawn in code (no image files).
- **Setting:** modern town for the prototype. Medieval and space colony settings are still open, and the systems are written to be reskinned.

## How the simulation works (v0.1)
- A zoned lot builds when it has a road within 2 tiles, has power, and there is demand for its zone.
- Demand (the R/C/I bars) balances residents against jobs; higher taxes lower it.
- Land value: water views, parks and services raise it; industry and power plants lower it. It caps how big homes and shops can grow (homes have 4 levels, shops and industry 3).
- Money: monthly tax income from residents and jobs, minus upkeep for roads and services.
- Cars and pedestrians wander the road network, more of them as the town grows.
- Saves to the device, and to the player's Claude account when the game runs as a Claude artifact.

## Ideas for next versions
- Tech tree (eras or research) replacing the goal unlocks
- Day and night cycle with lit windows
- Water service, traffic, landmarks, bigger buildings that take up several tiles
- Disasters (optional), seasons
- Sound and music
- Choose a setting: modern, medieval or space colony
