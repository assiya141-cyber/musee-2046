# Globe data

`earth.json`: land outlines and country borders from Natural Earth 1:50m
(public domain, https://www.naturalearthdata.com), via the `world-atlas` 2.0.2 package.

Rebuild with
`node scripts/globe/build-geo.mjs <world-atlas>/countries-50m.json public/geo/earth.json`.
Islets under 0.35° are dropped and points closer than 0.07° merged. The format is
described at the top of that script.
