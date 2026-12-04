"use client";

import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { eraUniforms } from "../era-sky";
import type { Vec3 } from "../room-frame";
import { DEG, light, seeded } from "./common";

/**
 * Outside the dome (ph.png): the night sky, and a futuristic city of tall
 * towers with lit windows rising above the hall's balconies, a few
 * supertall needles, aircraft and flying cars holding still in the air
 * (Stage A: no motion).
 *
 * The city ground lies well below the hall's floor: the museum stands on
 * high ground, so the towers rise from beyond the wall and fill the band
 * of sky the dome frames, from about 15° to 38° above the horizon.
 */

const GROUND_Y = -40;

/* ── Sky ──────────────────────────────────────────────────────────────── */

const skyShader = {
  uniforms: {
    uStar: { value: new THREE.Vector3(0, 0.5, -1).normalize() },
    uStarSize: { value: 0.0012 },
  },
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vec4 world = modelMatrix * vec4(position, 1.0);
      vDir = world.xyz - cameraPosition;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uStar;
    uniform float uStarSize;
    // The year's sky (era-sky.ts): its two colours, its stars, its aurora.
    uniform vec3 uSkyTop;
    uniform vec3 uSkyHorizon;
    uniform float uStars;
    uniform float uAurora;
    varying vec3 vDir;
    float hash(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
    void main() {
      vec3 d = normalize(vDir);
      float h = clamp(d.y, 0.0, 1.0);
      // The era's horizon low down, its sky colour overhead.
      vec3 col = mix(uSkyHorizon, uSkyTop, smoothstep(0.0, 0.55, h));
      // A faint band of the galaxy, once the night is deep enough.
      // Squares written out: pow() of a negative number is undefined in GLSL (NaN on
      // some GPUs), and the glow pass would spread a NaN pixel over the whole screen.
      float bandT = dot(d, normalize(vec3(0.55, 0.3, 0.78))) * 4.0;
      float band = exp(-bandT * bandT);
      col += vec3(0.04, 0.05, 0.11) * band * smoothstep(0.1, 0.5, h) * uStars;
      // Stars: tiny and sharp, a few brighter (from Crépuscule on).
      vec3 cell = floor(d * 300.0);
      float star = hash(cell);
      vec3 f = fract(d * 300.0) - 0.5;
      float dotStar = smoothstep(0.38, 0.0, length(f)) * step(0.984 - band * 0.01, star);
      col += vec3(0.85, 0.92, 1.0) * dotStar * (0.6 + 1.6 * fract(star * 91.0)) * smoothstep(0.2, 0.45, h) * uStars;
      // Aurora ribbons (Aurore): curtains that wave along the horizon, green below, violet above.
      if (uAurora > 0.001) {
        // Never atan(0, 0) (straight up): undefined in GLSL.
        float az = atan(d.x, -d.z - 1e-5);
        float centre = 0.36 + 0.07 * sin(az * 3.0 + 0.6) + 0.035 * sin(az * 7.0 + 1.9);
        float centre2 = 0.5 + 0.06 * sin(az * 2.0 + 2.4) + 0.03 * sin(az * 9.0);
        float r1 = (h - centre) / 0.055;
        float r2 = (h - centre2) / 0.04;
        float ribbon = exp(-r1 * r1) + 0.6 * exp(-r2 * r2);
        float rays = 0.65 + 0.35 * sin(az * 60.0 + sin(az * 13.0) * 3.0);
        float rise = smoothstep(centre - 0.06, centre + 0.12, h);
        vec3 tint = mix(vec3(0.098, 0.886, 0.565), vec3(0.33, 0.2, 1.0), rise);
        col += tint * ribbon * rays * 0.28 * uAurora * smoothstep(0.08, 0.25, h);
      }
      // The Earth's point of light, where the journey left it: a bright star with a soft halo.
      float a = acos(clamp(dot(d, uStar), -1.0, 1.0));
      float core = smoothstep(uStarSize, uStarSize * 0.35, a);
      float halo = exp(-a / (uStarSize * 2.2)) * 0.35;
      col += vec3(0.85, 0.92, 1.0) * (core * 3.0 + halo);
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `,
};

export function Sky({ star, starSize }: { star: Vec3; starSize: number }) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const invalidate = useThree((s) => s.invalidate);
  // Its own star, the shared uniforms of the year (by reference: EraDriver writes them).
  const params = useMemo(() => ({ ...skyShader, uniforms: { ...THREE.UniformsUtils.clone(skyShader.uniforms), ...eraUniforms } }), []);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    m.uniforms.uStar.value.set(...star);
    m.uniforms.uStarSize.value = starSize;
    invalidate();
  }, [star, starSize, invalidate]);
  return (
    <mesh renderOrder={-10}>
      <sphereGeometry args={[3000, 48, 32]} />
      <shaderMaterial ref={ref} args={[params]} side={THREE.BackSide} depthWrite={false} />
    </mesh>
  );
}

/* ── City ─────────────────────────────────────────────────────────────── */

/*
 * Towers lit from inside: windows are drawn by the shader from each face's
 * size in metres (from the instance's scale), so every tower gets a true
 * grid of floors whatever its size. Some towers have light bands at every
 * few floors, some glowing edges; distance fades them into the night haze.
 */
const cityShader = {
  uniforms: eraUniforms,
  vertexShader: /* glsl */ `
    attribute float aSeed;
    varying vec2 vCell;
    varying float vSeed;
    varying float vRoof;
    varying float vDist;
    varying float vRise;
    void main() {
      vec3 scale = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      float width = abs(normal.x) > 0.5 ? scale.z : scale.x;
      vCell = vec2(uv.x * width / 1.7, uv.y * scale.y / 2.6);
      vRoof = abs(normal.y);
      vSeed = aSeed;
      vRise = uv.y;
      vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vec4 view = viewMatrix * world;
      vDist = -view.z;
      gl_Position = projectionMatrix * view;
    }
  `,
  fragmentShader: /* glsl */ `
    // The year's windows (era-sky.ts): colour, share lit, blackouts.
    uniform vec3 uWindows;
    uniform float uDensity;
    uniform float uBlackout;
    uniform vec3 uSkyHorizon;
    varying vec2 vCell;
    varying float vSeed;
    varying float vRoof;
    varying float vDist;
    varying float vRise;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec2 id = floor(vCell);
      vec2 f = fract(vCell);
      float win = step(0.14, f.x) * step(f.x, 0.86) * step(0.2, f.y) * step(f.y, 0.8);
      float r = hash(id + vSeed * 17.0);
      // Lit windows come in clusters (whole floors on or off), denser in some towers.
      float floorOn = hash(vec2(id.y, vSeed));
      float lit = step(0.62 + 0.3 * fract(vSeed * 3.7) + (1.0 - uDensity) * 0.45, r * 0.6 + floorOn * 0.6) * win;
      // Blackouts: whole blocks of floors go dark, tower by tower.
      lit *= 1.0 - uBlackout * step(0.45, hash(vec2(vSeed * 5.1, floor(vCell.y / 7.0))));
      vec3 cool = vec3(0.55, 0.74, 1.0);
      vec3 warm = vec3(1.0, 0.78, 0.5);
      vec3 lightCol = mix(cool, warm, step(0.62, hash(id.yx + vSeed)));
      lightCol = mix(lightCol, uWindows, 0.8);
      lightCol *= 0.45 + 0.75 * hash(id * 1.3 + 2.0);
      vec3 facade = vec3(0.004, 0.004, 0.005) + vec3(0.003, 0.003, 0.004) * vRise;
      vec3 col = facade + lightCol * lit * 0.6;
      // Bands of light every few floors on some towers, glowing edges on others.
      float banded = step(0.6, fract(vSeed * 7.3));
      col += mix(vec3(0.7, 0.8, 1.0), uWindows, 0.6) * banded * step(0.92, fract(vCell.y / 6.0)) * 0.25 * uDensity;
      float edge = step(0.82, fract(vSeed * 13.1)) * (step(fract(vCell.x / 64.0) * 64.0, 0.12)) ;
      col += mix(vec3(0.35, 0.6, 1.0), uWindows, 0.5) * edge * 0.3 * uDensity;
      col = mix(col, vec3(0.003, 0.003, 0.004), vRoof);
      float haze = smoothstep(500.0, 2200.0, vDist);
      col = mix(col, uSkyHorizon * 0.12, haze * 0.5);
      gl_FragColor = vec4(col, 1.0);
      #include <colorspace_fragment>
    }
  `,
};

type Tower = { x: number; z: number; w: number; d: number; h: number; turn: number };

/** The skyline: towers around the hall, tallest beyond the six displays. */
function towers(): Tower[] {
  const random = seeded(2046);
  const list: Tower[] = [];
  const eyeAbove = 1.65 - GROUND_Y;
  for (let i = 0; i < 760; i++) {
    // More towers in front of the visitor (towards −z), fewer behind.
    const front = random() < 0.72;
    const a = front ? (random() - 0.5) * 200 * DEG : random() * Math.PI * 2;
    const dist = 380 + random() ** 0.9 * 1100;
    // How high it rises in the view (degrees above the horizon): a dense band, with spires above.
    const spire = random() < 0.08;
    let elev = spire ? 27 + random() * 8 : 12 + random() ** 1.3 * 14;
    // Above the central pier the sky stays open: the journey's Earth ends there as a point of light.
    const az = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) / DEG;
    if (az < 11) elev = Math.min(elev, 16 + az * 0.6);
    const h = Math.max(60, Math.tan(elev * DEG) * dist + eyeAbove);
    const w = spire ? 26 + random() * 16 : 30 + random() * 46;
    list.push({ x: Math.sin(a) * dist, z: -Math.cos(a) * dist, w, d: w * (0.6 + random() * 0.8), h, turn: random() * Math.PI });
  }
  return list;
}

/** The landmark needles near the middle of the view (kept clear of the Earth's point of light). */
const NEEDLES = [
  { angle: -9, dist: 700, h: 520, w: 34 },
  { angle: 17, dist: 900, h: 600, w: 40 },
  { angle: -33, dist: 820, h: 540, w: 36 },
];

export function City() {
  const { mesh, beacons, needles } = useMemo(() => {
    const list = towers();
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    geometry.translate(0, 0.5, 0);
    const count = list.length;
    const seeds = new Float32Array(count);
    const mesh = new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial(cityShader), count);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const tips: number[] = [];
    const random = seeded(46);
    list.forEach((t, i) => {
      m.compose(new THREE.Vector3(t.x, GROUND_Y, t.z), q.setFromAxisAngle(up, t.turn), new THREE.Vector3(t.w, t.h, t.d));
      mesh.setMatrixAt(i, m);
      seeds[i] = random() * 10;
      if (random() < 0.3) tips.push(t.x, GROUND_Y + t.h + 2, t.z);
    });
    geometry.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1));
    mesh.frustumCulled = false;

    // Needles: tapered towers with a lit crown and a mast.
    const parts: THREE.BufferGeometry[] = [];
    const crowns: THREE.BufferGeometry[] = [];
    for (const n of NEEDLES) {
      const a = n.angle * DEG;
      const x = Math.sin(a) * n.dist;
      const z = -Math.cos(a) * n.dist;
      parts.push(new THREE.CylinderGeometry(n.w * 0.3, n.w * 0.6, n.h, 6).translate(x, GROUND_Y + n.h / 2, z));
      parts.push(new THREE.CylinderGeometry(0.6, n.w * 0.3, n.h * 0.22, 6).translate(x, GROUND_Y + n.h * 1.11, z));
      for (let k = 0; k < 3; k++) crowns.push(new THREE.CylinderGeometry(n.w * 0.31, n.w * 0.31, 1.6, 6, 1, true).translate(x, GROUND_Y + n.h * (0.8 + k * 0.07), z));
      tips.push(x, GROUND_Y + n.h * 1.22 + 2, z);
    }
    const tipGeo = new THREE.BufferGeometry();
    tipGeo.setAttribute("position", new THREE.Float32BufferAttribute(tips, 3));
    const beacons = new THREE.Points(tipGeo, new THREE.PointsMaterial({ color: light("#ff9a8a", 0.9), size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0.9 }));
    return { mesh, beacons, needles: { body: mergeGeometries(parts), crowns: mergeGeometries(crowns) } };
  }, []);
  return (
    <group>
      <primitive object={mesh} />
      <primitive object={beacons} />
      <mesh geometry={needles.body}>
        <meshStandardMaterial color="#121418" metalness={0.6} roughness={0.4} emissive="#0c0f16" emissiveIntensity={0.5} />
      </mesh>
      <mesh geometry={needles.crowns}>
        <meshBasicMaterial color={light("#d7e0ee", 0.9)} />
      </mesh>
      {/* The city's floor, dark, far below. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y, 0]}>
        <circleGeometry args={[2900, 48]} />
        <meshBasicMaterial color="#060608" />
      </mesh>
    </group>
  );
}

/* ── Aircraft and flying cars ─────────────────────────────────────────── */

/*
 * Held still in the air (Stage A): small dark bodies with a white head
 * light and a red tail light, and a faint trail behind the flying cars,
 * along two sky lanes between the towers. Higher up, a few aircraft.
 */
export function Traffic() {
  const { bodies, heads, tails, trails } = useMemo(() => {
    const random = seeded(99);
    const body: THREE.BufferGeometry[] = [];
    const head: number[] = [];
    const tail: number[] = [];
    const trail: number[] = [];
    const add = (dist: number, angle: number, elev: number, len: number, heading: number, trailLen: number) => {
      const a = angle * DEG;
      const x = Math.sin(a) * dist;
      const z = -Math.cos(a) * dist;
      const y = 1.65 + Math.tan(elev * DEG) * dist;
      const dx = Math.cos(heading);
      const dz = Math.sin(heading);
      const b = new THREE.CapsuleGeometry(len * 0.18, len * 0.64, 3, 8).rotateZ(Math.PI / 2).rotateY(-heading);
      body.push(b.translate(x, y, z));
      head.push(x + dx * len * 0.5, y, z + dz * len * 0.5);
      tail.push(x - dx * len * 0.5, y, z - dz * len * 0.5);
      if (trailLen > 0) trail.push(x - dx * len * 0.5, y, z - dz * len * 0.5, x - dx * (len * 0.5 + trailLen), y + 0.05 * trailLen, z - dz * (len * 0.5 + trailLen));
    };
    // Flying cars, along two lanes.
    for (let i = 0; i < 10; i++) add(260 + random() * 200, -55 + random() * 110, 21 + random() * 4, 4, (random() < 0.5 ? 0 : Math.PI) + (random() - 0.5) * 0.3, 18 + random() * 20);
    for (let i = 0; i < 6; i++) add(420 + random() * 250, -50 + random() * 100, 27 + random() * 3, 4.5, (random() < 0.5 ? 0.2 : Math.PI + 0.2), 25 + random() * 25);
    // Aircraft, high and far.
    for (const [angle, elev, dist] of [
      [-24, 34, 1400],
      [21, 32, 1600],
      [38, 36, 1300],
    ] as const)
      add(dist, angle, elev, 26, random() * Math.PI, 0);
    const points = (arr: number[]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      return g;
    };
    return { bodies: mergeGeometries(body.map((g) => g.toNonIndexed())), heads: points(head), tails: points(tail), trails: points(trail) };
  }, []);
  return (
    <group>
      <mesh geometry={bodies}>
        <meshStandardMaterial color="#15171c" metalness={0.7} roughness={0.3} emissive="#10131a" emissiveIntensity={0.4} />
      </mesh>
      <points geometry={heads}>
        <pointsMaterial color={light("#eaf2ff", 1.2)} size={2.6} sizeAttenuation={false} />
      </points>
      <points geometry={tails}>
        <pointsMaterial color={light("#ff6a5a", 1.0)} size={2} sizeAttenuation={false} />
      </points>
      <lineSegments geometry={trails}>
        <lineBasicMaterial color={light("#8fb4ff", 0.8)} transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
    </group>
  );
}
