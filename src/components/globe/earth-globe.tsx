"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

import { advanceGlobe, CENTER_Y, FOV, framing, globeMotion, RADIUS, type GlobeId } from "./globe-motion";

export { CENTER_Y, FOV, RADIUS };

/**
 * The hero's 3D Earth as a wireframe: champagne-gold coastlines with a
 * faint gold wash on the land, fine white-blue country borders, and a
 * white-blue grid of meridians and parallels, turning slowly on its tilted
 * axis. Lines facing the visitor are clear; the far side shows through
 * faintly. It keeps the place, size and camera framing of the former sculpture.
 *
 * Map data: /public/geo/earth.json (Natural Earth, see CREDITS.md there).
 */

/** Earth's axial tilt. */
const TILT = THREE.MathUtils.degToRad(23.4);
/** One turn in ~90 s, the pace of the former sculpture. */
export const SPIN = 0.07;
/** Starting rotation: longitude 15° E (Europe and Africa) faces the visitor. */
const START_ROTATION = THREE.MathUtils.degToRad(-15);
/** Grid spacing in degrees. */
const GRID_STEP = 20;

const COAST_COLOR = "#f0d6a6";
const LINE_BLUE = "#c4dcea";

/* ── Camera ───────────────────────────────────────────────────────────── */

/**
 * Same framing as the former sculpture, so the globe sits exactly where it
 * did: the piece (y = 0 to 4.8) is fitted inside the canvas whatever its
 * shape, and a narrow canvas moves the camera back instead of cropping.
 */
function FitCamera() {
  const camera = useThree((s) => s.camera);
  const { width, height } = useThree((s) => s.size);
  // In "demand" mode (reduced motion, or off screen) ask for a frame after refitting.
  const invalidate = useThree((s) => s.invalidate);

  useLayoutEffect(() => {
    const { distance, y, target } = framing(width / Math.max(height, 1));
    camera.position.set(0, y, distance);
    camera.lookAt(0, target, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, width, height, invalidate]);

  return null;
}

/* ── Geometry ─────────────────────────────────────────────────────────── */

/** Longitude 0 faces +z, north is +y. */
function toXYZ(lon: number, lat: number, r: number): [number, number, number] {
  const la = THREE.MathUtils.degToRad(lat);
  const lo = THREE.MathUtils.degToRad(lon);
  return [r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)];
}

function segments(positions: number[]) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

/** Meridians every 20° (stopping short of the poles), parallels from 60° S to 60° N. */
function graticule() {
  const out: number[] = [];
  for (let lon = -180; lon < 180; lon += GRID_STEP)
    for (let lat = -80; lat < 80; lat += 2) out.push(...toXYZ(lon, lat, RADIUS), ...toXYZ(lon, lat + 2, RADIUS));
  for (let lat = -60; lat <= 60; lat += GRID_STEP) {
    if (lat === 0) continue; // the equator has its own, clearer line
    for (let lon = -180; lon < 180; lon += 2) out.push(...toXYZ(lon, lat, RADIUS), ...toXYZ(lon + 2, lat, RADIUS));
  }
  return segments(out);
}

type GeoData = { land: number[][]; borders: number[][] };

/** Undo the file's delta encoding: [lon, lat, dLon, dLat, …] in 1/100° → [lon, lat, …] in degrees. */
function decode(list: number[]) {
  const out = new Array<number>(list.length);
  let lon = 0;
  let lat = 0;
  for (let i = 0; i < list.length; i += 2) {
    lon += list[i];
    lat += list[i + 1];
    out[i] = lon / 100;
    out[i + 1] = lat / 100;
  }
  return out;
}

/**
 * Polylines lifted just above the grid. Map edges that are not real coast
 * (Antarctica's ring along the pole, cuts at the 180° meridian) are skipped.
 */
function lines(polylines: number[][], lift: number) {
  const out: number[] = [];
  const r = RADIUS * lift;
  for (const line of polylines)
    for (let i = 0; i + 3 < line.length; i += 2) {
      const [lon1, lat1, lon2, lat2] = [line[i], line[i + 1], line[i + 2], line[i + 3]];
      if (lat1 < -89.9 && lat2 < -89.9) continue;
      if (Math.abs(lon1) > 179.99 && Math.abs(lon2) > 179.99) continue;
      out.push(...toXYZ(lon1, lat1, r), ...toXYZ(lon2, lat2, r));
    }
  return segments(out);
}

/** The equator, drawn a touch clearer than the rest of the grid. */
function equator() {
  const out: number[] = [];
  for (let lon = -180; lon < 180; lon += 2) out.push(...toXYZ(lon, 0, RADIUS), ...toXYZ(lon + 2, 0, RADIUS));
  return segments(out);
}

/** Land as a white-on-black equirectangular mask, for the faint wash on the continents. */
function landMask(rings: number[][]) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  for (const ring of rings)
    for (let i = 0; i < ring.length; i += 2) {
      const x = ((ring[i] + 180) / 360) * canvas.width;
      const y = ((90 - ring[i + 1]) / 180) * canvas.height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  ctx.fillStyle = "#fff";
  ctx.fill("evenodd");
  const texture = new THREE.CanvasTexture(canvas);
  // No mipmaps: the longitude seam in the shader would otherwise draw a hairline.
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  return texture;
}

/* ── Material ─────────────────────────────────────────────────────────── */

/** Thin lines, clear where the sphere faces the camera, faint on the far side. */
function lineMaterial(color: string, front: number, back: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uFront: { value: front },
      uBack: { value: back },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying float vFacing;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normalize(position));
        vFacing = dot(n, normalize(-mv.xyz));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uFront;
      uniform float uBack;
      uniform float uOpacity;
      varying float vFacing;
      void main() {
        gl_FragColor = vec4(uColor, mix(uBack, uFront, smoothstep(-0.05, 0.25, vFacing)) * uOpacity);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/** A faint champagne wash on the land, on the near side only, fading towards the limb. */
function landMaterial(mask: THREE.Texture, color: string, strength: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMask: { value: mask },
      uColor: { value: new THREE.Color(color) },
      uStrength: { value: strength },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      varying float vFacing;
      void main() {
        vDir = normalize(position);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vFacing = dot(normalize(normalMatrix * vDir), normalize(-mv.xyz));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMask;
      uniform vec3 uColor;
      uniform float uStrength;
      uniform float uOpacity;
      varying vec3 vDir;
      varying float vFacing;
      void main() {
        // Same mapping as toXYZ(): longitude 0 faces +z, north is +y.
        vec2 uv = vec2(atan(vDir.x, vDir.z) / 6.28318530718 + 0.5, asin(clamp(vDir.y, -1.0, 1.0)) / 3.14159265359 + 0.5);
        float land = texture2D(uMask, uv).r;
        gl_FragColor = vec4(uColor, land * uStrength * smoothstep(0.0, 0.45, vFacing) * uOpacity);
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}

/* ── Earth ────────────────────────────────────────────────────────────── */

type Shapes = {
  grid: THREE.BufferGeometry;
  equator: THREE.BufferGeometry;
  borders: THREE.BufferGeometry;
  coast: THREE.BufferGeometry;
  sphere: THREE.SphereGeometry;
  mask: THREE.Texture;
};

/**
 * Geometry and land mask are built once per page and shared by every
 * instance (three.js uploads them to each canvas separately), so the
 * travelling globe of the journey appears without re-parsing the map.
 * They live as long as the page and are never disposed.
 */
let shapes: Shapes | undefined;

function shapesFor(raw: string): Shapes {
  if (!shapes) {
    const data = JSON.parse(raw) as GeoData;
    const land = data.land.map(decode);
    shapes = {
      grid: graticule(),
      equator: equator(),
      borders: lines(data.borders.map(decode), 1.001),
      coast: lines(land, 1.002),
      sphere: new THREE.SphereGeometry(RADIUS * 0.998, 96, 64),
      mask: landMask(land),
    };
  }
  return shapes;
}

const center = new THREE.Vector3();

/**
 * The wireframe Earth, centred at (0, CENTER_Y, 0) on its tilted axis.
 *
 * - `spin`: radians per second (0 = still). The angle itself is shared by
 *   every instance (see globe-motion.ts).
 * - `id`: names an on-page instance ("home", "dome"). It then reports
 *   where it is on screen, and stays undrawn while the journey's travelling
 *   globe stands in for it.
 * - `opacity`: optional live value (0 … 1) for fading the whole globe.
 */
export function Earth({ spin, id, opacity }: { spin: number; id?: GlobeId; opacity?: RefObject<number> }) {
  const outer = useRef<THREE.Group>(null);
  const spinner = useRef<THREE.Group>(null);
  const raw = useLoader(THREE.FileLoader, "/geo/earth.json") as string;
  const geo = shapesFor(raw);

  const materials = useMemo(
    () => ({
      grid: lineMaterial(LINE_BLUE, 0.2, 0.04),
      equator: lineMaterial(LINE_BLUE, 0.36, 0.06),
      borders: lineMaterial(LINE_BLUE, 0.18, 0),
      coast: lineMaterial(COAST_COLOR, 0.95, 0.12),
      land: landMaterial(geo.mask, COAST_COLOR, 0.13),
    }),
    [geo],
  );
  useEffect(
    () => () => {
      for (const material of Object.values(materials)) material.dispose();
    },
    [materials],
  );

  useFrame(({ camera, gl }) => {
    const group = outer.current;
    if (!group || !spinner.current) return;
    spinner.current.rotation.y = START_ROTATION + advanceGlobe(performance.now(), spin);

    const fade = opacity?.current ?? 1;
    for (const material of Object.values(materials)) material.uniforms.uOpacity.value = fade;

    if (!id) return;
    group.visible = !globeMotion.hidden[id];
    // Where this globe is on screen: centre and apparent radius in client px.
    const rect = gl.domElement.getBoundingClientRect();
    center.setFromMatrixPosition(group.matrixWorld);
    const distance = camera.position.distanceTo(center);
    center.project(camera);
    const fov = (camera as THREE.PerspectiveCamera).fov ?? FOV;
    const r = (Math.tan(Math.asin(Math.min(RADIUS / distance, 1))) / Math.tan(THREE.MathUtils.degToRad(fov / 2))) * (rect.height / 2);
    globeMotion.screens[id] = {
      x: rect.left + ((center.x + 1) / 2) * rect.width,
      y: rect.top + ((1 - center.y) / 2) * rect.height,
      r,
      at: performance.now(),
    };
  });

  return (
    <group ref={outer} position={[0, CENTER_Y, 0]} rotation={[0, 0, TILT]}>
      <group ref={spinner} rotation={[0, START_ROTATION, 0]}>
        {/* Near-side land wash first, then lines from faintest to clearest. */}
        <mesh geometry={geo.sphere} material={materials.land} renderOrder={0} />
        <lineSegments geometry={geo.grid} material={materials.grid} renderOrder={1} />
        <lineSegments geometry={geo.equator} material={materials.equator} renderOrder={1} />
        <lineSegments geometry={geo.borders} material={materials.borders} renderOrder={2} />
        <lineSegments geometry={geo.coast} material={materials.coast} renderOrder={3} />
      </group>
    </group>
  );
}

/* ── Scene ────────────────────────────────────────────────────────────── */

export default function EarthGlobe({ id, still, active }: { id?: GlobeId; still: boolean; active: boolean }) {
  return (
    <Canvas
      dpr={[1, 2]}
      // Draws every frame only while it is on screen and motion is allowed.
      frameloop={still || !active ? "demand" : "always"}
      camera={{ position: [0, 1.1, 11.5], fov: FOV }}
      gl={{ antialias: true, alpha: true }}
    >
      <FitCamera />
      <Suspense fallback={null}>
        <Earth id={id} spin={still ? 0 : SPIN} />
      </Suspense>
    </Canvas>
  );
}
