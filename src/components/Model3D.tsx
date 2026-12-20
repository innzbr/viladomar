"use client";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls, Html, Edges } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FOOTPRINTS, CORES, PX, FLOOR_H, CENTER, BEACH_X } from "@/lib/layout3d";
import type { Unit } from "@/lib/types";

type Props = {
  units: Unit[];
  highlight: Set<string>; // ids that match the current filters
  selected: string | null;
  onSelect: (id: string) => void;
  labels: { available: string; sold: string; sea: string };
};

const GOLD = "#f2bf52";
const SEA = "#1a9e9a";
const SOLD = "#ffffff"; // white facade, like the real building
const SAND = "#f5efe4"; // home
const WOOD = "#c8a06a"; // slab edge cladding seen in the renders
const HONEY = "#f8e2ad";
const DIM = SAND;

/** plan px -> world metres; x east, z south, y up */
const wx = (x: number) => (x - CENTER.x) * PX;
const wz = (y: number) => (y - CENTER.y) * PX;

function Box({ u, color, opacity, onSelect, selected, label }: { u: Unit; color: string; opacity: number; onSelect: (id: string) => void; selected: boolean; label: string }) {
  const [hover, setHover] = useState(false);
  const pos = u.apto.slice(1);
  const fp = FOOTPRINTS[pos];
  if (!fp) return null;
  const [x0, x1, y0, y1] = fp;
  // the duplex upper level is the open solarium, so the volume is one storey (same level as the 4th floor)
  const h = FLOOR_H - 0.3;
  const w = (x1 - x0) * PX;
  const d = (y1 - y0) * PX;
  const y = u.andar * FLOOR_H + h / 2 + 0.6;
  const clickable = u.status === "disponivel";
  const av = opacity >= 1;
  const body = selected ? SEA : av ? color : "#f6f3ec";
  // available units keep the facade geometry (balcony, glass balustrade) and are painted gold in plane
  const iw = w - 1.8, id = d - 1.8;
  const bh = h;
  const hi = av || selected;
  // back wing facing Av. João Maurício: solid white wall with a regular grid of punched windows (Book render)
  if (!hi && ["12", "13", "14", "15"].includes(pos)) {
    const nWin = Math.max(2, Math.round(d / 2.6));
    return (
      <group position={[wx((x0 + x1) / 2), y, wz((y0 + y1) / 2)]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w - 0.2, h + 0.32, d - 0.1]} />
          <meshStandardMaterial color="#f7f5f0" roughness={0.85} />
        </mesh>
        {Array.from({ length: nWin }, (_, k) => (
          <mesh key={k} position={[-w / 2 + 0.06, 0.15, -d / 2 + (d / nWin) * (k + 0.5)]}>
            <boxGeometry args={[0.1, 1.45, 1.05]} />
            <meshStandardMaterial color="#3d4a56" roughness={0.3} />
          </mesh>
        ))}
        {/* recessed vertical strips between bays */}
        <mesh position={[-w / 2 - 0.25, 0, d / 2 - 0.3]}><boxGeometry args={[0.5, h + 0.32, 0.6]} /><meshStandardMaterial color="#ffffff" roughness={0.8} /></mesh>
        {/* wood/gold band crowning the facade */}
        {u.andar === 5 && <mesh position={[-w / 2 - 0.05, h / 2 + 0.05, 0]}><boxGeometry args={[0.3, 0.55, d]} /><meshStandardMaterial color={WOOD} roughness={0.6} /></mesh>}
      </group>
    );
  }
  return (
    <group position={[wx((x0 + x1) / 2), y, wz((y0 + y1) / 2)]}>
      <mesh
        castShadow
        onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = clickable ? "pointer" : "default"; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = "default"; }}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (clickable) onSelect(u.id); }}
      >
        <boxGeometry args={[iw, bh, id]} />
        <meshStandardMaterial color={body} roughness={av ? 0.45 : 0.85} metalness={av ? 0.1 : 0} emissive={av || selected ? body : "#000"} emissiveIntensity={selected ? 0.3 : av ? (hover ? 0.45 : 0.22) : 0} />
        {av && <Edges color={selected ? "#0f6f6c" : "#b98a2a"} />}
      </mesh>
      {/* glazing bands on the unavailable units read as windows */}
      {!av && !selected && (
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[iw + 0.04, h * 0.62, id + 0.04]} />
          <meshStandardMaterial color="#9db4c4" roughness={0.2} />
        </mesh>
      )}
      {/* glass balustrade around the balcony */}
      {[[0, d / 2 - 0.1, w, 0.08], [0, -d / 2 + 0.1, w, 0.08], [w / 2 - 0.1, 0, 0.08, d], [-w / 2 + 0.1, 0, 0.08, d]].map(([gx, gz, gw, gd], i) => (
        <mesh key={i} position={[gx, -h / 2 + 0.55, gz]}>
          <boxGeometry args={[gw, 1.05, gd]} />
          <meshStandardMaterial color={hi ? body : "#cfe6ee"} transparent opacity={hi ? 0.7 : 0.35} roughness={0.05} emissive={hi ? body : "#000"} emissiveIntensity={hi ? 0.25 : 0} />
        </mesh>
      ))}
      {(hover || selected) && (
        <Html center position={[0, h / 2 + 1.2, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-md bg-ink/90 px-2 py-1 text-xs text-white shadow">{u.apto} · {label}</div>
        </Html>
      )}
    </group>
  );
}


/** Coconut palm: slim trunk and a crown of drooping fronds. */
function Palm({ x, z, h = 9, r = 0 }: { x: number; z: number; h?: number; r?: number }) {
  const fronds = [0, 1, 2, 3, 4, 5, 6];
  return (
    <group position={[x, 0, z]} rotation-y={r}>
      <mesh position={[0, h / 2, 0]} rotation-z={0.06} castShadow>
        <cylinderGeometry args={[0.18, 0.3, h, 6]} />
        <meshStandardMaterial color="#9b7b57" roughness={0.9} />
      </mesh>
      {fronds.map((i) => (
        <mesh key={i} position={[Math.cos((i / 7) * Math.PI * 2) * 1.6, h + 0.1, Math.sin((i / 7) * Math.PI * 2) * 1.6]} rotation={[0, -(i / 7) * Math.PI * 2, -0.55]} castShadow>
          <boxGeometry args={[3.6, 0.08, 0.9]} />
          <meshStandardMaterial color={i % 2 ? "#5aa865" : "#6dbb74"} roughness={0.8} side={2} />
        </mesh>
      ))}
    </group>
  );
}

/** Deterministic PRNG so the city looks the same on every render. */
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// neighbours in cool, quiet greys so the project (white, wood and gold) stands out
const FACADES = ["#e3e6e8", "#d8dde1", "#e9eaea", "#cfd5da", "#dcdfe0", "#c9d0d6"];
type Bldg = { x: number; z: number; w: number; d: number; h: number; c: string };
type Tree = { x: number; z: number; s: number };

/**
 * Surrounding neighbourhood (Jardim Oceania / Bessa): street grid with lots,
 * low-rise buildings by the sea and towers rising inland, as the local
 * height limit for the waterfront prescribes.
 */
function buildCity(siteX0: number, siteX1: number, siteZ: number) {
  const r = rng(7);
  const blocks: { x0: number; x1: number; z0: number; z1: number }[] = [];
  const street = 14;
  const xs: [number, number][] = [[siteX0, siteX1]];
  for (let x1 = siteX0 - 24, i = 0; i < 6; i++) { const x0 = x1 - 62; xs.push([x0, x1]); x1 = x0 - street; }
  const zs: [number, number][] = [];
  for (let z0 = siteZ + street, i = 0; i < 6; i++) { const z1 = z0 + 70; zs.push([z0, z1]); zs.push([-z1, -z0]); z0 = z1 + street; }
  // along the beachfront the neighbouring lots touch the site on both sides (no side streets)
  const zsBeach: [number, number][] = [];
  for (let z0 = siteZ, i = 0; i < 7; i++) { const z1 = z0 + 84; zsBeach.push([z0, z1]); zsBeach.push([-z1, -z0]); z0 = z1; }
  xs.forEach(([x0, x1], c) => {
    for (const [z0, z1] of c === 0 ? zsBeach : zs) {
      blocks.push({ x0, x1, z0, z1 });
    }
    if (c > 0) blocks.push({ x0, x1, z0: -siteZ, z1: siteZ });
  });
  const bldgs: Bldg[] = [];
  const trees: Tree[] = [];
  const houses: { x: number; z: number; w: number; d: number }[] = [];
  const lawns: { x0: number; x1: number; z0: number; z1: number }[] = [];
  const W = siteX1 - siteX0;
  for (const b of blocks) {
    // immediate side neighbours, as seen in the Book's aerial photo of the beachfront
    if (b.x0 === siteX0 && b.z0 === siteZ) {
      // south: a house with tiled roof right next to the site, then low white buildings
      houses.push({ x: siteX1 - 18, z: siteZ + 9, w: 14, d: 13 });
      trees.push({ x: siteX1 - 6, z: siteZ + 4, s: 1 }, { x: siteX1 - 30, z: siteZ + 14, s: 0.9 });
      bldgs.push({ x: siteX0 + W * 0.3, z: siteZ + 10, w: W * 0.4, d: 16, h: 2 * 3.1, c: "#ecebe6" });
      bldgs.push({ x: siteX0 + W * 0.55, z: siteZ + 38, w: W * 0.75, d: 22, h: 4 * 3.1, c: "#f0efea" });
      bldgs.push({ x: siteX0 + W * 0.5, z: siteZ + 68, w: W * 0.7, d: 20, h: 3 * 3.1, c: "#e3e6e8" });
      continue;
    }
    if (b.x0 === siteX0 && b.z1 === -siteZ) {
      // north: an open grass lot, then small houses and a mid-rise
      lawns.push({ x0: siteX0, x1: siteX1, z0: -siteZ - 46, z1: -siteZ });
      houses.push({ x: siteX1 - 16, z: -siteZ - 55, w: 12, d: 12 }, { x: siteX1 - 40, z: -siteZ - 56, w: 11, d: 12 }, { x: siteX1 - 16, z: -siteZ - 70, w: 12, d: 11 });
      bldgs.push({ x: siteX0 + W * 0.3, z: -siteZ - 64, w: W * 0.4, d: 22, h: 6 * 3.1, c: "#dcdfe0" });
      continue;
    }
    const inland = siteX1 - (b.x0 + b.x1) / 2; // metres from the avenue
    const cols = b.x1 - b.x0 > 80 ? 3 : 2;
    const rows = 2;
    const cw = (b.x1 - b.x0) / cols, cd = (b.z1 - b.z0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const empty = r() < 0.1;
      const cx = b.x0 + cw * (i + 0.5), cz = b.z0 + cd * (j + 0.5);
      if (empty) { for (let k = 0; k < 3; k++) trees.push({ x: cx + (r() - 0.5) * cw * 0.7, z: cz + (r() - 0.5) * cd * 0.7, s: 0.8 + r() * 0.6 }); continue; }
      const w = cw * (0.55 + r() * 0.3), d = cd * (0.55 + r() * 0.3);
      const floors = inland < 170 ? 2 + Math.floor(r() * 4) : inland < 250 ? 8 + Math.floor(r() * 10) : 12 + Math.floor(r() * 18);
      bldgs.push({ x: cx + (r() - 0.5) * (cw - w) * 0.6, z: cz + (r() - 0.5) * (cd - d) * 0.6, w, d, h: floors * 3.1, c: FACADES[Math.floor(r() * FACADES.length)] });
      if (r() < 0.7) trees.push({ x: cx + (cw / 2 - 3) * (r() < 0.5 ? -1 : 1), z: cz + (cd / 2 - 3) * (r() < 0.5 ? -1 : 1), s: 0.7 + r() * 0.6 });
    }
    // street trees along the block edges
    for (let z = b.z0 + 6; z < b.z1 - 4; z += 16) { trees.push({ x: b.x0 + 2, z, s: 0.9 }); trees.push({ x: b.x1 - 2, z, s: 0.9 }); }
  }
  return { blocks, bldgs, trees, houses, lawns };
}

function Building({ b }: { b: Bldg }) {
  const bands = Math.max(1, Math.floor(b.h / 3.1));
  return (
    <group position={[b.x, 0, b.z]}>
      <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[b.w, b.h, b.d]} />
        <meshStandardMaterial color={b.c} roughness={0.85} />
      </mesh>
      {/* glazing bands suggest floors and windows */}
      {bands > 2 && Array.from({ length: Math.min(bands, 30) }, (_, k) => (
        <mesh key={k} position={[0, 1.9 + k * 3.1, 0]}>
          <boxGeometry args={[b.w + 0.06, 1.1, b.d + 0.06]} />
          <meshStandardMaterial color="#8fa9bd" roughness={0.3} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, b.h + 0.6, 0]}>
        <boxGeometry args={[b.w * 0.35, 1.2, b.d * 0.35]} />
        <meshStandardMaterial color="#cfc9bd" />
      </mesh>
    </group>
  );
}

/** Two-storey house with a terracotta hip roof. */
function House({ x, z, w, d }: { x: number; z: number; w: number; d: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 3, 0]} castShadow receiveShadow><boxGeometry args={[w, 6, d]} /><meshStandardMaterial color="#f3efe6" roughness={0.9} /></mesh>
      <mesh position={[0, 7.4, 0]} rotation-y={Math.PI / 4} scale={[w / Math.SQRT2 / 1, 1, d / Math.SQRT2 / 1]} castShadow>
        <coneGeometry args={[1.05, 2.8, 4]} />
        <meshStandardMaterial color="#d9744a" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

function Tree3({ t }: { t: Tree }) {
  return (
    <group position={[t.x, 0, t.z]} scale={t.s}>
      <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.18, 0.25, 2.8, 5]} /><meshStandardMaterial color="#8a6a48" /></mesh>
      <mesh position={[0, 4, 0]} castShadow><icosahedronGeometry args={[2.3, 0]} /><meshStandardMaterial color="#5f9c5a" roughness={0.9} flatShading /></mesh>
    </group>
  );
}

/** Beach umbrella with two loungers. */
function Umbrella({ x, z, c }: { x: number; z: number; c: string }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.05, 0.05, 2.4, 5]} /><meshStandardMaterial color="#e9e4da" /></mesh>
      <mesh position={[0, 2.5, 0]} castShadow><coneGeometry args={[1.6, 0.6, 10]} /><meshStandardMaterial color={c} roughness={0.7} /></mesh>
      <mesh position={[0.9, 0.2, 0.5]}><boxGeometry args={[1.8, 0.15, 0.6]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0.9, 0.2, -0.5]}><boxGeometry args={[1.8, 0.15, 0.6]} /><meshStandardMaterial color="#ffffff" /></mesh>
    </group>
  );
}

/** Plan rectangle (plan px) laid flat on the ground. */
function Flat({ r, y = 0.02, color, children }: { r: [number, number, number, number]; y?: number; color?: string; children?: ReactNode }) {
  const [x0, x1, y0, y1] = r;
  return (
    <mesh rotation-x={-Math.PI / 2} position={[wx((x0 + x1) / 2), y, wz((y0 + y1) / 2)]} receiveShadow>
      <planeGeometry args={[(x1 - x0) * PX, (y1 - y0) * PX]} />
      {children ?? <meshStandardMaterial color={color} roughness={1} />}
    </mesh>
  );
}

/** Raised plan rectangle (plan px). */
function Block({ r, y0 = 0, h, color, ...m }: { r: [number, number, number, number]; y0?: number; h: number; color: string; roughness?: number }) {
  const [x0, x1, z0, z1] = r;
  return (
    <mesh position={[wx((x0 + x1) / 2), y0 + h / 2, wz((z0 + z1) / 2)]} castShadow receiveShadow>
      <boxGeometry args={[(x1 - x0) * PX, h, (z1 - z0) * PX]} />
      <meshStandardMaterial color={color} roughness={m.roughness ?? 0.8} />
    </mesh>
  );
}

/** Courtyard trees (frangipani and broadleaf) traced from the courtyard render. */
const GARDEN_TREES: [number, number, number][] = [
  [580, 405, 1], [615, 420, 0.9], [655, 405, 1.1], [700, 418, 1], [745, 402, 0.9], [790, 420, 1.1], [830, 405, 0.9],
  [585, 540, 1], [630, 520, 1.1], [680, 545, 0.9], [725, 525, 1], [770, 548, 1.1], [815, 522, 0.9], [850, 545, 1],
  [640, 375, 0.8], [760, 372, 0.8], [700, 575, 0.8], [600, 575, 0.8],
];

function GTree({ x, z, s = 1, y0 = 0 }: { x: number; z: number; s?: number; y0?: number }) {
  return (
    <group position={[x, y0, z]} scale={s}>
      <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.15, 0.22, 2.4, 5]} /><meshStandardMaterial color="#8a6a48" /></mesh>
      <mesh position={[0, 3.2, 0]} castShadow><icosahedronGeometry args={[2, 1]} /><meshStandardMaterial color="#4f8f4a" roughness={0.9} flatShading /></mesh>
      <mesh position={[0.9, 3.9, 0.4]}><icosahedronGeometry args={[1.1, 0]} /><meshStandardMaterial color="#6aa85e" roughness={0.9} flatShading /></mesh>
    </group>
  );
}

/**
 * Ground floor as drawn in the Book (Pavimento Térreo): stone paving, central
 * garden with pergola, pool complex next to the beach gate (adult pool,
 * lap lane, kids pool, wooden deck island, spa) and the mini football pitch.
 */
function SiteGround() {
  const water = <meshPhysicalMaterial color="#22b8c4" roughness={0.04} clearcoat={1} emissive="#0c6f78" emissiveIntensity={0.25} />;
  return (
    <group>
      <Flat r={[262, BEACH_X, 37, 928]} y={0.01} color="#efe8d8" />
      {/* central garden (Book render of the courtyard): lawns, stone path, dense frangipani and hedges */}
      <Flat r={[560, 860, 392, 452]} y={0.03} color="#86b96d" />
      <Flat r={[560, 860, 486, 560]} y={0.03} color="#86b96d" />
      <Flat r={[560, 1140, 452, 486]} y={0.032} color="#f4eee2" />
      <Flat r={[560, 1140, 336, 348]} y={0.033} color="#5f9a52" />
      <Flat r={[560, 1140, 580, 592]} y={0.033} color="#5f9a52" />
      {GARDEN_TREES.map(([x, y, sc], i) => <GTree key={`g${i}`} x={wx(x)} z={wz(y)} s={sc} />)}
      {/* pergola (caramanchão) over the path */}
      {[0, 1, 2, 3, 4, 5].map((i) => <Block key={i} r={[600 + i * 14, 606 + i * 14, 440, 498]} y0={2.6} h={0.25} color={WOOD} />)}
      {[[600, 442], [600, 494], [676, 442], [676, 494]].map(([x, y], i) => <Block key={`pp${i}`} r={[x, x + 3, y, y + 3]} h={2.6} color="#f4f1ea" />)}
      {/* pool complex next to the beach gate: island deck (NW), adult pool (E), lap lane (S), kids pool (N), spa (SE) */}
      <Flat r={[852, 1140, 362, 584]} y={0.035} color="#f7f2e8" />
      <Flat r={[862, 1132, 372, 574]} y={0.06}>{water}</Flat>
      <Flat r={[1040, 1120, 468, 500]} y={0.07}><meshPhysicalMaterial color="#6fdcd4" roughness={0.05} clearcoat={1} /></Flat>
      <Flat r={[1036, 1124, 378, 402]} y={0.075}><meshPhysicalMaterial color="#8be3dc" roughness={0.05} clearcoat={1} /></Flat>
      <Block r={[866, 1030, 376, 492]} h={0.45} color="#b98a5a" roughness={0.7} />
      <Block r={[1030, 1034, 376, 410]} h={0.5} color="#d8d2c4" />
      {/* cabana, umbrellas and trees on the deck island */}
      <group position={[wx(990), 0.45, wz(460)]}>
        <mesh position={[0, 1.4, 0]} castShadow><boxGeometry args={[3.2, 2.8, 3.2]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.85} /></mesh>
        <mesh position={[0, 3.05, 0]}><boxGeometry args={[3.6, 0.3, 3.6]} /><meshStandardMaterial color="#f2efe8" /></mesh>
      </group>
      {[[890, 395], [930, 392], [970, 398], [905, 440]].map(([x, y], i) => <Umbrella key={`pd${i}`} x={wx(x)} z={wz(y)} c="#f1e6d2" />)}
      {[[950, 430], [1010, 405], [880, 470]].map(([x, y], i) => <GTree key={`dt${i}`} x={wx(x)} z={wz(y)} s={0.9} y0={0.45} />)}
      {/* sun loungers on the south terrace */}
      {[880, 902, 924, 946, 968, 990, 1012].map((x, i) => (
        <mesh key={`sl${i}`} position={[wx(x), 0.25, wz(579)]} castShadow><boxGeometry args={[0.7, 0.2, 1.9]} /><meshStandardMaterial color="#1a9e9a" /></mesh>
      ))}
      {/* spa pergola over the south-east corner */}
      {[0, 1, 2, 3].map((i) => <Block key={`s${i}`} r={[1066 + i * 16, 1072 + i * 16, 514, 574]} y0={2.6} h={0.25} color={WOOD} />)}
      {/* rear: entrance canopy, glazed lobby and garage on Av. João Maurício, garden strip with trees */}
      <Block r={[365, 367, 430, 515]} h={3.2} color="#3d4a56" roughness={0.3} />
      <Block r={[348, 368, 425, 520]} y0={3.4} h={0.4} color={WOOD} roughness={0.6} />
      <Block r={[363, 366, 240, 290]} h={2.8} color="#2b2f33" />
      <Flat r={[300, 352, 240, 300]} y={0.03} color="#c9c3b6" />
      <Flat r={[268, 300, 60, 900]} y={0.03} color="#7fae66" />
      {[90, 160, 330, 400, 860].map((y, i) => <GTree key={`rt${i}`} x={wx(284)} z={wz(y)} s={1.1} />)}
      {/* mini pitch and playground */}
      <Flat r={[262, 383, 559, 812]} y={0.03} color="#5fa860" />
      <Flat r={[262, 383, 470, 559]} y={0.03} color="#9cc788" />
      {/* beach gate wall */}
      <Block r={[1140, 1150, 37, 928]} h={1.2} color={SAND} />
    </group>
  );
}

/**
 * Floor slabs with balcony overhang and the wood-clad slab edges seen in the
 * renders, plus planted roof terraces on top of each stack.
 */
function Slabs({ units, selected }: { units: Unit[]; selected: string | null }) {
  const items = useMemo(() => {
    const top: Record<string, number> = {};
    const out: { pos: string; andar: number; duplex: boolean }[] = [];
    for (const u of units) {
      const pos = u.apto.slice(1);
      if (!FOOTPRINTS[pos]) continue;
      const duplex = u.categoria === "Cobertura" && u.tipo === 6;
      out.push({ pos, andar: u.andar, duplex });
      top[pos] = Math.max(top[pos] ?? 0, u.andar + 1);
    }
    return { out, top };
  }, [units]);
  return (
    <group>
      {items.out.map(({ pos, andar }, i) => {
        const [x0, x1, y0, y1] = FOOTPRINTS[pos];
        const w = (x1 - x0) * PX + 0.7, d = (y1 - y0) * PX + 0.7;
        const y = andar * FLOOR_H + 0.45;
        return (
          <group key={i} position={[wx((x0 + x1) / 2), y, wz((y0 + y1) / 2)]}>
            <mesh castShadow receiveShadow><boxGeometry args={[w, 0.3, d]} /><meshStandardMaterial color="#fbf8f2" roughness={0.7} /></mesh>
            <mesh position={[0, -0.2, 0]}><boxGeometry args={[w + 0.05, 0.12, d + 0.05]} /><meshStandardMaterial color={WOOD} roughness={0.6} /></mesh>
          </group>
        );
      })}
      {Object.entries(items.top).map(([pos, n]) => {
        const [x0, x1, y0, y1] = FOOTPRINTS[pos];
        const w = (x1 - x0) * PX, d = (y1 - y0) * PX;
        const at: [number, number, number] = [wx((x0 + x1) / 2), n * FLOOR_H + 0.3, wz((y0 + y1) / 2)];
        // stacks that stop below the full height carry the solarium of the unit above (Book, 4th/5th floor plans)
        // a duplex penthouse (type 6) owns the solarium on its own roof
        const owner = units.find((u) => u.apto.slice(1) === pos && u.andar === n - 1 && u.categoria === "Cobertura" && u.tipo === 6);
        const tint = owner && owner.status === "disponivel" ? (owner.id === selected ? SEA : GOLD) : undefined;
        if (["12", "13", "14", "15"].includes(pos)) return <PlainRoof key={`r${pos}`} at={at} w={w} d={d} />;
        return n < 6 ? <Rooftop key={`r${pos}`} at={at} w={w} d={d} north={at[2] < 0} tint={tint} /> : <Roof key={`r${pos}`} at={at} w={w} d={d} />;
      })}
    </group>
  );
}

const GREEN = "#6fa865";

/** Final roof: white slab with planted edges. */
function Roof({ at, w, d }: { at: [number, number, number]; w: number; d: number }) {
  return (
    <group position={at}>
      <mesh receiveShadow><boxGeometry args={[w + 0.7, 0.3, d + 0.7]} /><meshStandardMaterial color="#f4f1ea" roughness={0.9} /></mesh>
      <mesh position={[0, 0.45, d / 2 - 0.1]}><boxGeometry args={[w + 0.6, 0.6, 0.7]} /><meshStandardMaterial color={GREEN} roughness={1} /></mesh>
      <mesh position={[0, 0.45, -d / 2 + 0.1]}><boxGeometry args={[w + 0.6, 0.6, 0.7]} /><meshStandardMaterial color={GREEN} roughness={1} /></mesh>
    </group>
  );
}

/**
 * Private solarium, as drawn for the penthouses: porcelain deck, planters on
 * the perimeter, quarter-round wooden deck with jacuzzi, loungers and an
 * outdoor dining table.
 */
function Rooftop({ at, w, d, north, tint }: { at: [number, number, number]; w: number; d: number; north: boolean; tint?: string }) {
  const r = Math.min(w, d) * 0.42;
  const cx = w / 2 - 0.9, cz = (north ? -1 : 1) * (d / 2 - 0.9); // beach-side outer corner
  const t0 = north ? Math.PI : Math.PI / 2; // sector opens toward the deck
  return (
    <group position={at}>
      <mesh receiveShadow><boxGeometry args={[w + 0.7, 0.3, d + 0.7]} /><meshStandardMaterial color={tint ?? "#cfd1ce"} roughness={0.8} emissive={tint ?? "#000"} emissiveIntensity={tint ? 0.25 : 0} /></mesh>
      {/* perimeter planters and glass parapet */}
      {[[0, d / 2, w + 0.6, 0.8], [0, -d / 2, w + 0.6, 0.8], [w / 2, 0, 0.8, d], [-w / 2, 0, 0.8, d]].map(([x, z, pw, pd], i) => (
        <mesh key={i} position={[x, 0.45, z]}><boxGeometry args={[pw, 0.6, pd]} /><meshStandardMaterial color={GREEN} roughness={1} /></mesh>
      ))}
      {/* wooden deck and jacuzzi */}
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0.17, cz]}>
        <circleGeometry args={[r, 24, t0, Math.PI / 2]} />
        <meshStandardMaterial color="#9c6b3f" roughness={0.7} />
      </mesh>
      <group position={[cx - r * 0.45, 0.4, cz + (north ? 1 : -1) * r * 0.45]}>
        <mesh><cylinderGeometry args={[1.1, 1.1, 0.5, 24]} /><meshStandardMaterial color="#f7f7f4" /></mesh>
        <mesh position={[0, 0.26, 0]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.85, 24]} /><meshStandardMaterial color="#5fd0d6" roughness={0.1} /></mesh>
      </group>
      {/* loungers */}
      {[-1.5, -0.5, 0.5, 1.5].map((x, i) => (
        <mesh key={`l${i}`} position={[x - w * 0.1, 0.3, (north ? 1 : -1) * (d / 2 - 2.2)]}><boxGeometry args={[0.65, 0.2, 1.9]} /><meshStandardMaterial color="#8c8a76" /></mesh>
      ))}
      {/* dining table and outdoor kitchen */}
      <mesh position={[-w * 0.15, 0.55, (north ? -1 : 1) * d * 0.12]} castShadow><boxGeometry args={[2.4, 0.08, 1]} /><meshStandardMaterial color="#9c6b3f" /></mesh>
      <mesh position={[-w / 2 + 1.1, 0.6, 0]} castShadow><boxGeometry args={[0.6, 0.9, Math.min(3.2, d - 2)]} /><meshStandardMaterial color="#2b2f33" /></mesh>
    </group>
  );
}

/** Facade direction of each position, used to fly the camera to a selected unit. */
function facing(pos: string): [number, number] {
  const n = Number(pos);
  let dx = 0.35, dz = 0;
  if (n <= 6) dz = -1; else if (n <= 11) dz = 1; else if (n <= 15) { dx = -1; dz = 0.25; } else if (n <= 20) dz = -1; else dz = 1;
  if ([6, 7, 20, 21].includes(n)) dx += 1.1;
  const l = Math.hypot(dx, dz);
  return [dx / l, dz / l];
}

/** Smoothly moves camera and orbit target to look straight at the selected unit's facade. */
function CameraRig({ target }: { target: Unit | null }) {
  const { camera, controls, invalidate } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update: () => void } | null; invalidate: () => void };
  const anim = useRef<{ t: number; fromP: THREE.Vector3; toP: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3 } | null>(null);
  const prev = useRef(target?.id ?? null);
  useEffect(() => {
    // fly only when the user picks another unit; the opening view stays the overview
    if (!target || !controls || prev.current === target.id) return;
    prev.current = target.id;
    const fp = FOOTPRINTS[target.apto.slice(1)];
    if (!fp) return;
    const [x0, x1, y0, y1] = fp;
    const c = new THREE.Vector3(wx((x0 + x1) / 2), target.andar * FLOOR_H + 2, wz((y0 + y1) / 2));
    const [dx, dz] = facing(target.apto.slice(1));
    const dist = window.innerWidth < 640 ? 95 : 75;
    anim.current = { t: 0, fromP: camera.position.clone(), toP: new THREE.Vector3(c.x + dx * dist, c.y + 30, c.z + dz * dist), fromT: controls.target.clone(), toT: c };
    invalidate();
  }, [target, camera, controls, invalidate]);
  useFrame((_, dt) => {
    const a = anim.current;
    if (!a || !controls) return;
    a.t = Math.min(1, a.t + dt / 1.1);
    const e = 1 - Math.pow(1 - a.t, 3);
    camera.position.lerpVectors(a.fromP, a.toP, e);
    controls.target.lerpVectors(a.fromT, a.toT, e);
    controls.update();
    if (a.t < 1) invalidate(); else anim.current = null;
  });
  return null;
}

/** Back wing roof: plain light-beige slab with plant rooms, as in the rear render. */
function PlainRoof({ at, w, d }: { at: [number, number, number]; w: number; d: number }) {
  return (
    <group position={at}>
      <mesh receiveShadow><boxGeometry args={[w + 0.3, 0.3, d + 0.2]} /><meshStandardMaterial color="#d9cfbb" roughness={0.95} /></mesh>
      <mesh position={[-w / 2 + 0.1, 0.35, 0]}><boxGeometry args={[0.25, 0.4, d]} /><meshStandardMaterial color={WOOD} /></mesh>
      <mesh position={[w * 0.1, 0.7, d * 0.1]} castShadow><boxGeometry args={[3.2, 1.1, 2.4]} /><meshStandardMaterial color="#eeeae2" /></mesh>
    </group>
  );
}

export default function Model3D({ units, highlight, selected, onSelect, labels }: Props) {
  const lobby = useMemo(() => ["11", "12", "13", "14", "15", "16"].map((p) => FOOTPRINTS[p]), []);
  const shore = wx(BEACH_X) + 40; // waterline, east of avenue, promenade and sand
  const avW = 12;
  const palms = useMemo(() => {
    const out: [number, number, number, number][] = [];
    for (let z = -308; z <= 308; z += 14) out.push([shore - 22, z + (z % 28 ? 3 : 0), 8 + ((z / 14) % 3), z * 0.37]);
    // palm rows lining the pool courtyard and the beach gate (Book, ground floor plan)
    for (let x = 800; x <= 1130; x += 30) { out.push([wx(x), wz(343), 9 + ((x / 30) % 3), x]); out.push([wx(x), wz(585), 9 + ((x / 30) % 3), x + 1]); }
    return out;
  }, [shore]);
  const umbrellas = useMemo(() => {
    const out: [number, number][] = [];
    for (let z = -195; z <= 195; z += 15) out.push([shore - 8 + ((z / 15) % 2) * 3, z]);
    return out;
  }, [shore]);
  const city = useMemo(() => buildCity(wx(300) - 4, shore - 25 - avW - 2, 57), [shore]);
  return (
    <Canvas style={{ background: "linear-gradient(180deg,#5fa9dc 0%,#a8d4ef 55%,#e3f1f8 100%)" }} camera={{ position: (typeof window !== "undefined" && window.innerWidth < 640 ? [185, 105, 55] : [140, 70, 45]) as [number, number, number], fov: 35, near: 1, far: 5000 }} dpr={[1, 2]} frameloop="demand" shadows onPointerMissed={() => (document.body.style.cursor = "default")}>
      <fog attach="fog" args={["#e3f1f8", 380, 900]} />
      <hemisphereLight args={["#eaf6ff", "#e8d9b5", 0.85]} />
      <directionalLight position={[90, 110, 60]} intensity={2} color="#fff3dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-120} shadow-camera-right={120} shadow-camera-top={120} shadow-camera-bottom={-120} />
      {/* city ground and the garden of the site */}
      <mesh rotation-x={-Math.PI / 2} position={[-300, 0, 0]} receiveShadow>
        <planeGeometry args={[1000, 2000]} />
        <meshStandardMaterial color="#9a9b97" />
      </mesh>
      <SiteGround />
      {/* beachfront avenue, promenade, sand */}
      <mesh rotation-x={-Math.PI / 2} position={[shore - 25 - avW / 2, 0.02, 0]} receiveShadow>
        <planeGeometry args={[avW, 2000]} />
        <meshStandardMaterial color="#4a5361" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[shore - 25 + 3, 0.03, 0]} receiveShadow>
        <planeGeometry args={[6, 2000]} />
        <meshStandardMaterial color="#efe6d3" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[shore - 11, 0.025, 0]} receiveShadow>
        <planeGeometry args={[28, 2000]} />
        <meshStandardMaterial color="#f2dfb2" roughness={1} />
      </mesh>
      {/* wet sand, foam, turquoise shallows, deep Atlantic */}
      <mesh rotation-x={-Math.PI / 2} position={[shore + 1.5, 0.03, 0]}>
        <planeGeometry args={[3, 2000]} />
        <meshStandardMaterial color="#d8c497" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[shore + 3.4, 0.05, 0]}>
        <planeGeometry args={[1.2, 2000]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.85} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[shore + 4 + 22, 0.04, 0]}>
        <planeGeometry args={[44, 2000]} />
        <meshPhysicalMaterial color="#3cc2b8" roughness={0.15} clearcoat={1} transmission={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[shore + 48 + 800, 0.03, 0]}>
        <planeGeometry args={[1600, 2000]} />
        <meshPhysicalMaterial color="#1d5f8f" roughness={0.12} clearcoat={1} />
      </mesh>
      <Html position={[shore + 60, 0.5, 0]} center style={{ pointerEvents: "none" }}>
        <span className="whitespace-nowrap text-sm font-medium tracking-wide text-white drop-shadow">{labels.sea}</span>
      </Html>
      {/* neighbourhood: lots, buildings and trees */}
      {city.blocks.map((b, i) => (
        <mesh key={`b${i}`} rotation-x={-Math.PI / 2} position={[(b.x0 + b.x1) / 2, 0.015, (b.z0 + b.z1) / 2]} receiveShadow>
          <planeGeometry args={[b.x1 - b.x0, b.z1 - b.z0]} />
          <meshStandardMaterial color="#e9e4d6" roughness={1} />
        </mesh>
      ))}
      {city.bldgs.map((b, i) => <Building key={`bd${i}`} b={b} />)}
      {city.trees.map((t, i) => <Tree3 key={`t${i}`} t={t} />)}
      {city.houses.map((hs, i) => <House key={`h${i}`} {...hs} />)}
      {city.lawns.map((l, i) => (
        <mesh key={`lw${i}`} rotation-x={-Math.PI / 2} position={[(l.x0 + l.x1) / 2, 0.03, (l.z0 + l.z1) / 2]} receiveShadow>
          <planeGeometry args={[l.x1 - l.x0, l.z1 - l.z0]} />
          <meshStandardMaterial color="#79b05e" roughness={1} />
        </mesh>
      ))}
      {/* palms along the promenade and in the garden, umbrellas on the sand */}
      {palms.map(([x, z, h, r], i) => <Palm key={`p${i}`} x={x} z={z} h={h} r={r} />)}
      {umbrellas.map(([x, z], i) => <Umbrella key={`u${i}`} x={x} z={z} c={i % 3 ? "#f6f1e7" : "#1a9e9a"} />)}
      <Slabs units={units} selected={selected} />
      {/* lobby block under the back wing and lift cores */}
      {lobby.map(([x0, x1, y0, y1], i) => (
        <mesh key={`l${i}`} position={[wx((x0 + x1) / 2), 2, wz((y0 + y1) / 2)]}>
          <boxGeometry args={[(x1 - x0) * PX - 0.3, 3.4, (y1 - y0) * PX - 0.3]} />
          <meshStandardMaterial color={DIM} />
        </mesh>
      ))}
      {/* lift cores of the back wing, with the same facade rhythm as the apartments */}
      {CORES.slice(0, 2).map(([x0, x1, y0, y1], i) => (
        <group key={`c${i}`} position={[wx((x0 + x1) / 2), 0, wz((y0 + y1) / 2)]}>
          <mesh position={[0, (FLOOR_H * 6 + 0.3) / 2, 0]} castShadow>
            <boxGeometry args={[(x1 - x0) * PX - 1.8, FLOOR_H * 6 + 0.3, (y1 - y0) * PX - 1.8]} />
            <meshStandardMaterial color="#f6f3ec" roughness={0.85} />
          </mesh>
          {/* stair and lift tower above the roof */}
          <mesh position={[-(x1 - x0) * PX * 0.18, FLOOR_H * 6 + 2.2, 0]} castShadow>
            <boxGeometry args={[(x1 - x0) * PX * 0.45, 4.2, (y1 - y0) * PX * 0.55]} />
            <meshStandardMaterial color="#f6f3ec" roughness={0.85} />
          </mesh>
          {Array.from({ length: 6 }, (_, k) => (
            <group key={k}>
              <mesh position={[0, k * FLOOR_H + 0.6 + FLOOR_H * 0.45, 0]}>
                <boxGeometry args={[(x1 - x0) * PX - 1.76, (FLOOR_H - 0.3) * 0.62, (y1 - y0) * PX - 1.76]} />
                <meshStandardMaterial color="#9db4c4" roughness={0.2} />
              </mesh>
              <mesh position={[0, k * FLOOR_H + 0.45, 0]}>
                <boxGeometry args={[(x1 - x0) * PX + 0.7, 0.3, (y1 - y0) * PX + 0.7]} />
                <meshStandardMaterial color="#fbf8f2" />
              </mesh>
            </group>
          ))}
          <PlainRoof at={[0, 6 * FLOOR_H + 0.3, 0]} w={(x1 - x0) * PX} d={(y1 - y0) * PX} />
        </group>
      ))}
      {units.map((u) => {
        const av = u.status === "disponivel";
        const match = highlight.has(u.id);
        const color = av ? (match ? GOLD : HONEY) : SOLD;
        const opacity = av ? 1 : 0.5;
        return <Box key={u.id} u={u} color={color} opacity={opacity} onSelect={onSelect} selected={selected === u.id} label={av ? labels.available : labels.sold} />;
      })}
      <CameraRig target={units.find((u) => u.id === selected) ?? null} />
      <OrbitControls makeDefault enableDamping target={[5, 6, 0]} minDistance={40} maxDistance={420} maxPolarAngle={Math.PI / 2.15} />
    </Canvas>
  );
}
