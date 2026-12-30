"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  createAmberGlassMaterial,
  createBrushedMetalMaterial,
  createBrushedMetalTexture,
  createLightLineMaterial,
  PARTICLE_FRAGMENT,
  PARTICLE_VERTEX,
} from "./journeyMaterials";

interface SocialMediaSculptureProps {
  presenceRef: React.MutableRefObject<number>;
  localTRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}

/**
 * Rounded slim phone-shaped glass panel geometry (original sculptural form,
 * zero platform logos or cartoon icons).
 */
function buildPhonePanelGeometry(w: number, h: number, r: number, depth: number) {
  const s = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  g.center();
  return g;
}

/**
 * Scene 02 — Social Media
 * Floating phone-shaped amber glass panels rising along an architectural spiral,
 * surrounded by delicate rising reaction particles.
 */
export function SocialMediaSculpture({
  presenceRef,
  localTRef,
  pointerRef,
  isMobile,
}: SocialMediaSculptureProps) {
  const { gl } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const spiralRef = useRef<THREE.Group>(null);
  const panelRefs = useRef<Array<THREE.Group | null>>([]);

  const metalTex = useMemo(() => createBrushedMetalTexture(), []);
  const amberGlassMat = useMemo(() => createAmberGlassMaterial(0.46), []);
  const amberBarMat = useMemo(() => createAmberGlassMaterial(0.92), []);
  const metalMat = useMemo(() => createBrushedMetalMaterial(metalTex), [metalTex]);
  const lineCreamMat = useMemo(() => createLightLineMaterial("#EDE6D8", 0.34), []);
  const lineAccentMat = useMemo(() => createLightLineMaterial("#E8931A", 0.55), []);

  const panelGeo = useMemo(() => buildPhonePanelGeometry(0.66, 1.18, 0.08, 0.028), []);
  const panelEdgeGeo = useMemo(() => new THREE.EdgesGeometry(panelGeo, 24), [panelGeo]);
  const barGeo = useMemo(() => new THREE.BoxGeometry(0.42, 0.025, 0.012), []);
  const cardSlotGeo = useMemo(() => new THREE.PlaneGeometry(0.46, 0.52), []);

  // Ascending spiral axis line
  const panelCount = isMobile ? 6 : 9;
  const { spiralAxisObj, spiralAxisGeo, panelConfigs } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const cfg: Array<{ angle: number; y: number; radius: number; lead: boolean }> = [];

    for (let i = 0; i < panelCount; i++) {
      const f = i / Math.max(panelCount - 1, 1);
      const angle = f * Math.PI * 2.15 - 0.6;
      const y = -1.35 + f * 2.75;
      const radius = 0.88 + Math.sin(f * Math.PI) * 0.24;
      cfg.push({ angle, y, radius, lead: i === Math.floor(panelCount * 0.55) });
    }

    const curvePts = 96;
    for (let i = 0; i < curvePts; i++) {
      const f = i / (curvePts - 1);
      const angle = f * Math.PI * 2.15 - 0.6;
      const y = -1.45 + f * 2.95;
      const radius = 0.88 + Math.sin(f * Math.PI) * 0.24;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    }

    const g = new THREE.BufferGeometry().setFromPoints(pts);
    return {
      spiralAxisObj: new THREE.Line(g, lineAccentMat),
      spiralAxisGeo: g,
      panelConfigs: cfg,
    };
  }, [panelCount, lineAccentMat]);

  // Rising reaction particles (warm amber & cream motes drifting upward)
  const particleCount = isMobile ? 28 : 68;
  const { sparkGeo, sparkMat } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const seed = i + 17;
      const r1 = Math.sin(seed * 12.9898) * 43758.5453;
      const r2 = Math.sin(seed * 78.233) * 24634.6345;
      const u = r1 - Math.floor(r1);
      const v = r2 - Math.floor(r2);
      const rad = 0.45 + u * 1.15;
      const ang = v * Math.PI * 2;

      positions[i * 3] = Math.cos(ang) * rad;
      positions[i * 3 + 1] = (u - 0.5) * 3.0;
      positions[i * 3 + 2] = Math.sin(ang) * rad;

      scales[i] = 0.7 + ((seed * 0.43) % 1) * 1.3;
      speeds[i] = 0.65 + v * 0.9;
      phases[i] = (i / particleCount + u * 0.2) % 1;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const m = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.75) },
        uRise: { value: 1.0 },
        uColor: { value: new THREE.Color("#E8931A") },
        uOpacity: { value: 0.72 },
      },
    });
    return { sparkGeo: g, sparkMat: m };
  }, [particleCount, gl]);

  useEffect(() => {
    return () => {
      panelGeo.dispose();
      panelEdgeGeo.dispose();
      barGeo.dispose();
      cardSlotGeo.dispose();
      spiralAxisGeo.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      amberGlassMat.dispose();
      amberBarMat.dispose();
      metalMat.dispose();
      metalTex?.dispose();
      lineCreamMat.dispose();
      lineAccentMat.dispose();
    };
  }, [
    panelGeo,
    panelEdgeGeo,
    barGeo,
    cardSlotGeo,
    spiralAxisGeo,
    sparkGeo,
    sparkMat,
    amberGlassMat,
    amberBarMat,
    metalMat,
    metalTex,
    lineCreamMat,
    lineAccentMat,
  ]);

  useFrame((state, delta) => {
    const p = presenceRef.current;
    const grp = rootRef.current;
    if (!grp) return;

    grp.visible = p > 0.004;
    if (!grp.visible) return;

    const t = state.clock.getElapsedTime();
    const d = Math.min(delta, 0.05);
    const localT = localTRef.current;

    const s = (0.4 + p * 0.6) * (isMobile ? 0.72 : 0.94);
    grp.scale.setScalar(s);

    // Buoyant ascending rotation reacting subtly to pointer + scroll
    const targetY = pointerRef.current.x * 0.34 + localT * 1.4 + t * 0.14;
    const targetX = pointerRef.current.y * -0.16 + 0.08;
    grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, targetY, 1 - Math.exp(-5.0 * d));
    grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, targetX, 1 - Math.exp(-5.0 * d));

    amberGlassMat.opacity = 0.44 * p;
    amberBarMat.opacity = 0.92 * p;
    lineCreamMat.opacity = 0.34 * p;
    lineAccentMat.opacity = 0.52 * p;
    sparkMat.uniforms.uTime.value = t;
    sparkMat.uniforms.uOpacity.value = 0.72 * p;

    if (spiralRef.current) {
      spiralRef.current.position.y = Math.sin(t * 0.75) * 0.08;
    }

    panelConfigs.forEach((cfg, i) => {
      const pGrp = panelRefs.current[i];
      if (!pGrp) return;
      const lift = Math.sin(t * 0.95 + i * 0.7) * 0.06;
      const a = cfg.angle + localT * 0.45;
      pGrp.position.set(
        Math.cos(a) * cfg.radius,
        cfg.y + lift,
        Math.sin(a) * cfg.radius
      );
      // Face outward along the spiral tangent for crisp depth & glass light play
      pGrp.rotation.y = -a + Math.PI * 0.5;
      pGrp.rotation.x = Math.sin(t * 0.6 + i) * 0.04;
      pGrp.scale.setScalar(cfg.lead ? 1.18 : 0.92);
    });
  });

  return (
    <group ref={rootRef} visible={false}>
      <group ref={spiralRef}>
        {/* Hairline spiral guide axis */}
        <primitive object={spiralAxisObj} />

        {/* Floating phone-shaped amber glass panels */}
        {panelConfigs.map((cfg, i) => (
          <group
            key={i}
            ref={(el) => {
              panelRefs.current[i] = el;
            }}
          >
            {/* Outer slim brushed-metal frame silhouette */}
            <mesh geometry={panelGeo} material={amberGlassMat} />
            <lineSegments
              geometry={panelEdgeGeo}
              material={cfg.lead ? lineAccentMat : lineCreamMat}
            />

            {/* Minimal internal editorial layout bars (zero logos / cartoon UI) */}
            <mesh
              geometry={cardSlotGeo}
              material={metalMat}
              position={[0, 0.14, 0.024]}
            />
            <mesh
              geometry={barGeo}
              material={cfg.lead ? amberBarMat : metalMat}
              position={[-0.02, -0.26, 0.032]}
            />
            <mesh
              geometry={barGeo}
              material={metalMat}
              scale={[0.68, 0.7, 1]}
              position={[-0.08, -0.36, 0.032]}
            />
          </group>
        ))}
      </group>

      {/* Rising engagement/reaction particles */}
      <points geometry={sparkGeo} material={sparkMat} />
    </group>
  );
}
