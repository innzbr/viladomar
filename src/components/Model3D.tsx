"use client";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Html, Edges } from "@react-three/drei";
import { useMemo, useState } from "react";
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
const SOLD = "#e8ebe9";
const DIM = "#b9b49a";

/** plan px -> world metres; x east, z south, y up */
const wx = (x: number) => (x - CENTER.x) * PX;
const wz = (y: number) => (y - CENTER.y) * PX;

function Box({ u, color, opacity, onSelect, selected, label }: { u: Unit; color: string; opacity: number; onSelect: (id: string) => void; selected: boolean; label: string }) {
  const [hover, setHover] = useState(false);
  const pos = u.apto.slice(1);
  const fp = FOOTPRINTS[pos];
  if (!fp) return null;
  const [x0, x1, y0, y1] = fp;
  const duplex = u.categoria === "Cobertura" && u.tipo === 6;
  const h = FLOOR_H * (duplex ? 2 : 1) - 0.35;
  const gap = 0.35;
  const w = (x1 - x0) * PX - gap;
  const d = (y1 - y0) * PX - gap;
  const y = u.andar * FLOOR_H + h / 2 + 0.6;
  const clickable = u.status === "disponivel";
  return (
    <mesh
      position={[wx((x0 + x1) / 2), y, wz((y0 + y1) / 2)]}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = clickable ? "pointer" : "default"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = "default"; }}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (clickable) onSelect(u.id); }}
    >
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color={selected ? SEA : color} transparent={opacity < 1} opacity={opacity} roughness={0.55} metalness={0.05} emissive={selected || hover ? color : "#000"} emissiveIntensity={selected ? 0.25 : hover ? 0.35 : 0} />
      <Edges color={opacity < 1 ? "#c5cbc8" : "#b98a2a"} />
      {(hover || selected) && (
        <Html center position={[0, h / 2 + 1.2, 0]} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-md bg-ink/90 px-2 py-1 text-xs text-white shadow">{u.apto} · {label}</div>
        </Html>
      )}
    </mesh>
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

const FACADES = ["#f4f1ea", "#ece6da", "#e2dfd8", "#f7f3ec", "#d9d4ca", "#e9e2d2", "#cfd6db"];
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
  for (let x1 = siteX0 - street, i = 0; i < 6; i++) { const x0 = x1 - 62; xs.push([x0, x1]); x1 = x0 - street; }
  const zs: [number, number][] = [[-siteZ, siteZ]];
  for (let z0 = siteZ + street, i = 0; i < 6; i++) { const z1 = z0 + 70; zs.push([z0, z1]); zs.push([-z1, -z0]); z0 = z1 + street; }
  for (const [x0, x1] of xs) for (const [z0, z1] of zs) {
    if (x0 === siteX0 && z0 === -siteZ) continue; // the Vila do Mar site itself
    blocks.push({ x0, x1, z0, z1 });
  }
  const bldgs: Bldg[] = [];
  const trees: Tree[] = [];
  for (const b of blocks) {
    const inland = siteX1 - (b.x0 + b.x1) / 2; // metres from the avenue
    const cols = b.x1 - b.x0 > 80 ? 3 : 2;
    const rows = 2;
    const cw = (b.x1 - b.x0) / cols, cd = (b.z1 - b.z0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const empty = r() < 0.1;
      const cx = b.x0 + cw * (i + 0.5), cz = b.z0 + cd * (j + 0.5);
      if (empty) { for (let k = 0; k < 3; k++) trees.push({ x: cx + (r() - 0.5) * cw * 0.7, z: cz + (r() - 0.5) * cd * 0.7, s: 0.8 + r() * 0.6 }); continue; }
      const w = cw * (0.55 + r() * 0.3), d = cd * (0.55 + r() * 0.3);
      const floors = inland < 90 ? 3 + Math.floor(r() * 5) : inland < 250 ? 8 + Math.floor(r() * 10) : 12 + Math.floor(r() * 18);
      bldgs.push({ x: cx + (r() - 0.5) * (cw - w) * 0.6, z: cz + (r() - 0.5) * (cd - d) * 0.6, w, d, h: floors * 3.1, c: FACADES[Math.floor(r() * FACADES.length)] });
      if (r() < 0.7) trees.push({ x: cx + (cw / 2 - 3) * (r() < 0.5 ? -1 : 1), z: cz + (cd / 2 - 3) * (r() < 0.5 ? -1 : 1), s: 0.7 + r() * 0.6 });
    }
    // street trees along the block edges
    for (let z = b.z0 + 6; z < b.z1 - 4; z += 16) { trees.push({ x: b.x0 + 2, z, s: 0.9 }); trees.push({ x: b.x1 - 2, z, s: 0.9 }); }
  }
  return { blocks, bldgs, trees };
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

export default function Model3D({ units, highlight, selected, onSelect, labels }: Props) {
  const lobby = useMemo(() => ["11", "12", "13", "14", "15", "16"].map((p) => FOOTPRINTS[p]), []);
  const shore = wx(BEACH_X) + 40; // waterline, east of avenue, promenade and sand
  const avW = 12;
  const palms = useMemo(() => {
    const out: [number, number, number, number][] = [];
    for (let z = -308; z <= 308; z += 14) out.push([shore - 22, z + (z % 28 ? 3 : 0), 8 + ((z / 14) % 3), z * 0.37]);
    [[300, 180], [380, 760], [980, 120], [1080, 820], [700, 60], [720, 900], [520, 300], [560, 650]].forEach(([x, y], i) => out.push([wx(x), wz(y), 9 + (i % 3), i]));
    return out;
  }, [shore]);
  const umbrellas = useMemo(() => {
    const out: [number, number][] = [];
    for (let z = -195; z <= 195; z += 15) out.push([shore - 8 + ((z / 15) % 2) * 3, z]);
    return out;
  }, [shore]);
  const city = useMemo(() => buildCity(wx(300) - 4, shore - 25 - avW - 2, 57), [shore]);
  return (
    <Canvas style={{ background: "linear-gradient(180deg,#5fa9dc 0%,#a8d4ef 55%,#e3f1f8 100%)" }} camera={{ position: [175, 85, 150], fov: 35, near: 1, far: 5000 }} dpr={[1, 2]} frameloop="demand" shadows onPointerMissed={() => (document.body.style.cursor = "default")}>
      <fog attach="fog" args={["#e3f1f8", 380, 900]} />
      <hemisphereLight args={["#eaf6ff", "#e8d9b5", 0.85]} />
      <directionalLight position={[90, 110, 60]} intensity={2} color="#fff3dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-120} shadow-camera-right={120} shadow-camera-top={120} shadow-camera-bottom={-120} />
      {/* city ground and the garden of the site */}
      <mesh rotation-x={-Math.PI / 2} position={[-300, 0, 0]} receiveShadow>
        <planeGeometry args={[1000, 2000]} />
        <meshStandardMaterial color="#9a9b97" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[wx((300 + BEACH_X) / 2), 0.01, 0]} receiveShadow>
        <planeGeometry args={[(BEACH_X - 300) * PX, 950 * PX]} />
        <meshStandardMaterial color="#a9c79a" roughness={1} />
      </mesh>
      {/* beachfront avenue, promenade, sand */}
      <mesh rotation-x={-Math.PI / 2} position={[shore - 25 - avW / 2, 0.02, 0]} receiveShadow>
        <planeGeometry args={[avW, 2000]} />
        <meshStandardMaterial color="#5b6169" roughness={0.9} />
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
        <meshPhysicalMaterial color="#35c4bd" roughness={0.15} clearcoat={1} transmission={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[shore + 48 + 800, 0.03, 0]}>
        <planeGeometry args={[1600, 2000]} />
        <meshPhysicalMaterial color="#2a9fd0" roughness={0.12} clearcoat={1} />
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
      {/* palms along the promenade and in the garden, umbrellas on the sand */}
      {palms.map(([x, z, h, r], i) => <Palm key={`p${i}`} x={x} z={z} h={h} r={r} />)}
      {umbrellas.map(([x, z], i) => <Umbrella key={`u${i}`} x={x} z={z} c={i % 3 ? "#f6f1e7" : "#1a9e9a"} />)}
      {/* pool courtyard */}
      <mesh rotation-x={-Math.PI / 2} position={[wx(800), 0.05, wz(472)]}>
        <planeGeometry args={[28, 20]} />
        <meshPhysicalMaterial color="#4fd1cf" roughness={0.1} clearcoat={1} />
      </mesh>
      {/* lobby block under the back wing and lift cores */}
      {lobby.map(([x0, x1, y0, y1], i) => (
        <mesh key={`l${i}`} position={[wx((x0 + x1) / 2), 2, wz((y0 + y1) / 2)]}>
          <boxGeometry args={[(x1 - x0) * PX - 0.3, 3.4, (y1 - y0) * PX - 0.3]} />
          <meshStandardMaterial color={DIM} />
        </mesh>
      ))}
      {CORES.map(([x0, x1, y0, y1], i) => (
        <mesh key={`c${i}`} position={[wx((x0 + x1) / 2), (FLOOR_H * 6) / 2, wz((y0 + y1) / 2)]}>
          <boxGeometry args={[(x1 - x0) * PX, FLOOR_H * 4, (y1 - y0) * PX]} />
          <meshStandardMaterial color="#d6d8d4" transparent opacity={0.5} />
        </mesh>
      ))}
      {units.map((u) => {
        const av = u.status === "disponivel";
        const match = highlight.has(u.id);
        const color = av ? (match ? GOLD : "#d9c896") : SOLD;
        const opacity = av ? 1 : 0.55;
        return <Box key={u.id} u={u} color={color} opacity={opacity} onSelect={onSelect} selected={selected === u.id} label={av ? labels.available : labels.sold} />;
      })}
      <OrbitControls makeDefault enableDamping target={[5, 6, 0]} minDistance={40} maxDistance={420} maxPolarAngle={Math.PI / 2.15} />
    </Canvas>
  );
}
