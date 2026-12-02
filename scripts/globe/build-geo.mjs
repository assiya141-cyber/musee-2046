// Natural Earth countries (world-atlas TopoJSON, 1:50m) -> compact globe data.
// Usage: node scripts/globe/build-geo.mjs <world-atlas>/countries-50m.json public/geo/earth.json
// Output { land, borders }: each an array of polylines. A polyline is a flat list of
// [lon, lat, dLon, dLat, dLon, dLat, ...] in hundredths of a degree: the first point
// absolute, every later one as the change from the point before (short integers keep the file small).
//   land:    closed outlines of land masses (coastlines; also filled as a faint tint)
//   borders: land borders between countries (arcs shared by two countries)
import { readFileSync, writeFileSync } from "node:fs";

const [src, out] = process.argv.slice(2);
const STEP = 0.07; // merge points closer than this (degrees)
const MIN_EXTENT = 0.35; // drop islets smaller than this (degrees)

const topo = JSON.parse(readFileSync(src, "utf8"));
const [sx, sy] = topo.transform.scale;
const [tx, ty] = topo.transform.translate;
const arcs = topo.arcs.map((arc) => {
  let x = 0, y = 0;
  return arc.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]);
});
const arcPoints = (i) => (i < 0 ? arcs[~i].slice().reverse() : arcs[i]);

function simplify(points) {
  const outPts = [points[0]];
  for (const p of points.slice(1, -1)) {
    const q = outPts[outPts.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= STEP) outPts.push(p);
  }
  outPts.push(points[points.length - 1]);
  return outPts;
}
function flat(points) {
  const outList = [];
  let lastLon = 0, lastLat = 0;
  for (const [lon, lat] of points) {
    const x = Math.round(lon * 100), y = Math.round(lat * 100);
    outList.push(x - lastLon, y - lastLat);
    lastLon = x;
    lastLat = y;
  }
  return outList;
}
const extent = (points) => {
  const lons = points.map((p) => p[0]), lats = points.map((p) => p[1]);
  return Math.max(Math.max(...lons) - Math.min(...lons), Math.max(...lats) - Math.min(...lats));
};

// Land rings: stitch each ring's arcs together.
const land = [];
for (const geom of topo.objects.land.geometries) {
  const polys = geom.type === "Polygon" ? [geom.arcs] : geom.arcs;
  for (const poly of polys)
    for (const ring of poly) {
      const pts = [];
      for (const i of ring) pts.push(...arcPoints(i).slice(pts.length ? 1 : 0));
      if (extent(pts) >= MIN_EXTENT) land.push(flat(simplify(pts)));
    }
}

// Borders: arcs used by two different countries.
const users = new Map();
for (const geom of topo.objects.countries.geometries) {
  const polys = geom.type === "Polygon" ? [geom.arcs] : geom.type === "MultiPolygon" ? geom.arcs : [];
  const seen = new Set();
  for (const poly of polys) for (const ring of poly) for (const i of ring) seen.add(i < 0 ? ~i : i);
  for (const a of seen) users.set(a, (users.get(a) ?? 0) + 1);
}
const borders = [];
for (const [a, n] of users) if (n > 1 && arcs[a].length > 1) borders.push(flat(simplify(arcs[a])));

writeFileSync(out, JSON.stringify({ land, borders }));
const count = (ls) => ls.reduce((s, l) => s + l.length / 2, 0);
console.log(`land rings ${land.length} (${count(land)} pts), borders ${borders.length} (${count(borders)} pts)`);
