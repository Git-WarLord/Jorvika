"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createAmberGlassMaterial,
  createBrushedMetalMaterial,
  createBrushedMetalTexture,
  createLightLineMaterial,
} from "./journeyMaterials";

interface DigitalMarketingSculptureProps {
  presenceRef: React.MutableRefObject<number>;
  localTRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}

/**
 * Scene 01 — Digital Marketing
 * Original orbit system where four tilted connected rings and sculpted amber
 * channel beacons circle one dark-metal & amber brand monolith.
 * Disposes every geometry, material, and texture cleanly on unmount.
 */
export function DigitalMarketingSculpture({
  presenceRef,
  localTRef,
  pointerRef,
  isMobile,
}: DigitalMarketingSculptureProps) {
  const rootRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const ringRefs = useRef<Array<THREE.Group | null>>([]);
  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);

  const metalTex = useMemo(() => createBrushedMetalTexture(), []);
  const amberMat = useMemo(() => createAmberGlassMaterial(0.92), []);
  const metalMat = useMemo(() => createBrushedMetalMaterial(metalTex), [metalTex]);
  const lineAccentMat = useMemo(() => createLightLineMaterial("#E8931A", 0.62), []);
  const lineCreamMat = useMemo(() => createLightLineMaterial("#EDE6D8", 0.28), []);
  const lineMutedMat = useMemo(() => createLightLineMaterial("#9C9486", 0.34), []);

  // Core faceted monolith representing the single brand
  const coreGeo = useMemo(() => {
    const g = new THREE.OctahedronGeometry(0.56, 0);
    g.scale(0.86, 1.32, 0.86);
    return g;
  }, []);
  const coreEdgeGeo = useMemo(() => new THREE.EdgesGeometry(coreGeo, 15), [coreGeo]);

  // Collar ring surrounding the brand core
  const collarGeo = useMemo(() => new THREE.TorusGeometry(0.76, 0.025, 10, 48), []);
  const nodeGeo = useMemo(() => new THREE.OctahedronGeometry(0.11, 0), []);
  const miniNodeGeo = useMemo(() => new THREE.BoxGeometry(0.12, 0.12, 0.12), []);

  // Four architecturally tilted connected channel rings
  const rings = useMemo(() => {
    const defs = [
      { r: 1.28, rx: 1.05, ry: 0.2, rz: 0.24, speed: 0.34, mat: lineAccentMat, phase: 0.0 },
      { r: 1.56, rx: 0.58, ry: -0.62, rz: -0.35, speed: -0.26, mat: lineCreamMat, phase: 1.4 },
      { r: 1.84, rx: -0.82, ry: 0.38, rz: 0.42, speed: 0.2, mat: lineMutedMat, phase: 2.9 },
      ...(isMobile
        ? []
        : [{ r: 2.12, rx: 0.26, ry: 0.92, rz: -0.52, speed: -0.16, mat: lineAccentMat, phase: 4.3 }]),
    ];

    return defs.map((def) => {
      const pts: THREE.Vector3[] = [];
      const seg = isMobile ? 64 : 112;
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * def.r, Math.sin(a) * def.r, 0));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      return { ...def, lineObj: new THREE.LineLoop(g, def.mat), geo: g };
    });
  }, [isMobile, lineAccentMat, lineCreamMat, lineMutedMat]);

  // Dynamic curved signal filaments connecting orbiting channel beacons straight to the brand center
  const filamentObjects = useMemo(() => {
    return rings.map(() => {
      const g = new THREE.BufferGeometry();
      const arr = new Float32Array(2 * 3);
      g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
      return { line: new THREE.Line(g, lineAccentMat), geo: g };
    });
  }, [rings, lineAccentMat]);

  useEffect(() => {
    return () => {
      coreGeo.dispose();
      coreEdgeGeo.dispose();
      collarGeo.dispose();
      nodeGeo.dispose();
      miniNodeGeo.dispose();
      rings.forEach((r) => r.geo.dispose());
      filamentObjects.forEach((f) => f.geo.dispose());
      amberMat.dispose();
      metalMat.dispose();
      metalTex?.dispose();
      lineAccentMat.dispose();
      lineCreamMat.dispose();
      lineMutedMat.dispose();
    };
  }, [
    coreGeo,
    coreEdgeGeo,
    collarGeo,
    nodeGeo,
    miniNodeGeo,
    rings,
    filamentObjects,
    amberMat,
    metalMat,
    metalTex,
    lineAccentMat,
    lineCreamMat,
    lineMutedMat,
  ]);

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const p = presenceRef.current;
    const grp = rootRef.current;
    if (!grp) return;

    grp.visible = p > 0.004;
    if (!grp.visible) return;

    const t = state.clock.getElapsedTime();
    const d = Math.min(delta, 0.05);
    const localT = localTRef.current;

    // Smooth entry/exit scale morph from the Amber Core shard
    const s = (0.35 + p * 0.65) * (isMobile ? 0.72 : 1.0);
    grp.scale.setScalar(s);

    // Weighted subtle cursor tilt + graceful orbit evolution across scroll
    const targetY = pointerRef.current.x * 0.32 + localT * 1.1 + t * 0.08;
    const targetX = pointerRef.current.y * -0.18 + 0.14;
    grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetY, 1 - Math.exp(-5.0 * d));
    grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, targetX, 1 - Math.exp(-5.0 * d));

    amberMat.opacity = Math.min(1, p * 1.15) * 0.92;
    lineAccentMat.opacity = 0.62 * p;
    lineCreamMat.opacity = 0.28 * p;
    lineMutedMat.opacity = 0.34 * p;

    // Central brand monolith gently breathes
    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.22;
      coreRef.current.position.y = Math.sin(t * 0.95) * 0.04;
    }

    // Update each tilted ring, beacon, and connecting filament back into the brand core
    rings.forEach((def, i) => {
      const rGrp = ringRefs.current[i];
      const node = nodeRefs.current[i];
      const fil = filamentObjects[i];
      if (!rGrp || !node) return;

      rGrp.rotation.set(def.rx, def.ry + Math.sin(t * 0.22 + i) * 0.08, def.rz);
      const a = def.phase + t * def.speed + localT * (i % 2 === 0 ? 1.8 : -1.4);
      node.position.set(Math.cos(a) * def.r, Math.sin(a) * def.r, 0);
      node.rotation.y = t * 0.8 + i;
      node.rotation.x = t * 0.45;

      // Compute node position in root local coordinates for direct radial filament line
      tmpPos.copy(node.position).applyEuler(rGrp.rotation);
      const posAttr = fil.geo.attributes.position as THREE.BufferAttribute;
      posAttr.setXYZ(0, 0, 0, 0);
      posAttr.setXYZ(1, tmpPos.x, tmpPos.y, tmpPos.z);
      posAttr.needsUpdate = true;
    });
  });

  return (
    <group ref={rootRef} visible={false}>
      {/* Central Brand Monolith — Amber Glass + Dark Brushed Metal Collar */}
      <group ref={coreRef}>
        <mesh geometry={coreGeo} material={amberMat} />
        <lineSegments geometry={coreEdgeGeo} material={lineCreamMat} />
        <mesh geometry={collarGeo} material={metalMat} rotation={[Math.PI * 0.5, 0, 0]} />
      </group>

      {/* Tilted Connected Channel Rings + Orbiting Channel Beacons */}
      {rings.map((def, i) => (
        <group
          key={def.r}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
        >
          <primitive object={def.lineObj} />
          <mesh
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            geometry={i % 2 === 0 ? nodeGeo : miniNodeGeo}
            material={i % 2 === 0 ? amberMat : metalMat}
          />
        </group>
      ))}

      {/* Fine light filaments linking every channel straight into the brand core */}
      {filamentObjects.map((fil, i) => (
        <primitive key={`fil-${i}`} object={fil.line} />
      ))}
    </group>
  );
}
