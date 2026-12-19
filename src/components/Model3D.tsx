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

export default function Model3D({ units, highlight, selected, onSelect, labels }: Props) {
  const lobby = useMemo(() => ["11", "12", "13", "14", "15", "16"].map((p) => FOOTPRINTS[p]), []);
  const sandW = 40;
  return (
    <Canvas camera={{ position: [150, 120, 145], fov: 35, near: 1, far: 1200 }} dpr={[1, 2]} frameloop="demand" shadows={false} onPointerMissed={() => (document.body.style.cursor = "default")}>
      <color attach="background" args={["#f3eee4"]} />
      <hemisphereLight args={["#ffffff", "#c9c2a8", 0.9]} />
      <directionalLight position={[60, 120, 40]} intensity={1.6} />
      {/* ground, sand and sea */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[260, 260]} />
        <meshStandardMaterial color="#e9e2d3" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[wx(BEACH_X) + sandW / 2, 0.02, 0]}>
        <planeGeometry args={[sandW, 260]} />
        <meshStandardMaterial color="#ecdcb5" />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[wx(BEACH_X) + sandW + 60, 0.03, 0]}>
        <planeGeometry args={[120, 260]} />
        <meshStandardMaterial color="#1f7fae" roughness={0.25} />
      </mesh>
      <Html position={[wx(BEACH_X) + sandW + 30, 0.5, 0]} center style={{ pointerEvents: "none" }}>
        <span className="text-sm tracking-wide text-white/90">{labels.sea}</span>
      </Html>
      {/* pool courtyard */}
      <mesh rotation-x={-Math.PI / 2} position={[wx(800), 0.05, wz(472)]}>
        <planeGeometry args={[28, 20]} />
        <meshStandardMaterial color="#6cc3c4" />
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
      <OrbitControls makeDefault enableDamping target={[0, 6, 0]} minDistance={40} maxDistance={420} maxPolarAngle={Math.PI / 2.15} />
    </Canvas>
  );
}
