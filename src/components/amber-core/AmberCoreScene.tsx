"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  Noise,
  ToneMapping,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { buildAmberCoreShards } from "./crystalGeometry";
import {
  AMBER_FRAGMENT_SHADER,
  AMBER_VERTEX_SHADER,
  DUST_FRAGMENT_SHADER,
  DUST_VERTEX_SHADER,
  LIGHT_RAY_FRAGMENT_SHADER,
  LIGHT_RAY_VERTEX_SHADER,
} from "./amberShaders";

export type LayoutTier = "mobile" | "tablet" | "desktop";

interface AmberCoreWorldProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  impulseRef: React.MutableRefObject<{ vx: number; vy: number }>;
  tier: LayoutTier;
  weakDevice: boolean;
  onActiveShardChange: (index: number) => void;
}

/** Smooth bell curve peaking at 1.0 when `x` hits center `c` with half-width `w`. */
function smoothBell(x: number, c: number, w: number): number {
  const d = Math.abs(x - c) / w;
  if (d >= 1) return 0;
  const t = 1 - d;
  return t * t * (3 - 2 * t);
}

function AmberCoreWorld({
  scrollProgressRef,
  pointerRef,
  impulseRef,
  tier,
  weakDevice,
  onActiveShardChange,
}: AmberCoreWorldProps) {
  const { gl, camera } = useThree();

  // Master scene groups — notice we separate assembled crystal rotation from world-space showcase!
  const crystalGroupRef = useRef<THREE.Group>(null);
  const shardRefs = useRef<Array<THREE.Group | null>>([]);
  const inclusionRefs = useRef<Array<THREE.Mesh | null>>([]);
  const nucleusRef = useRef<THREE.Group>(null);
  const nucleusLightRef = useRef<THREE.PointLight>(null);
  const haloRef = useRef<THREE.Group>(null);
  const haloRingARef = useRef<THREE.LineLoop>(null);
  const haloRingBRef = useRef<THREE.LineLoop>(null);
  const rayMatRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);
  const dustRef = useRef<THREE.Points>(null);

  // Reusable scratch vectors (zero per-frame allocations = locked 60fps!)
  const tmpTargetPos = useMemo(() => new THREE.Vector3(), []);
  const tmpWorldCenter = useMemo(() => new THREE.Vector3(), []);
  const tmpLookAt = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpEuler = useMemo(() => new THREE.Euler(), []);

  // Weighted inertia state
  const rotState = useRef({
    yaw: -0.24,
    pitch: 0.08,
    vyaw: 0,
    vpitch: 0,
  });
  const loadStartRef = useRef<number | null>(null);
  const activeShardReportedRef = useRef(-1);

  // Build original 6 irregular raw amber shards once
  const shards = useMemo(() => buildAmberCoreShards(), []);

  // Precompute each shard's local geometric center so when it flies into the
  // spotlight it rotates gracefully around ITS OWN center instead of swinging wildly!
  const shardCenters = useMemo(() => {
    return shards.map((s) => {
      s.geometry.computeBoundingBox();
      const c = new THREE.Vector3();
      if (s.geometry.boundingBox) s.geometry.boundingBox.getCenter(c);
      return c;
    });
  }, [shards]);

  // Per-shard custom amber GLSL materials
  const shardMaterials = useMemo(() => {
    return shards.map(
      (shard) =>
        new THREE.ShaderMaterial({
          vertexShader: AMBER_VERTEX_SHADER,
          fragmentShader: AMBER_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: true,
          side: THREE.DoubleSide,
          uniforms: {
            uTime: { value: 0 },
            uKeyLightPos: { value: new THREE.Vector3(5.0, 4.2, 5.2) },
            uRimLightPos: { value: new THREE.Vector3(-4.8, 2.0, -3.5) },
            uInclusionPos: { value: shard.inclusionPos.clone() },
            uInclusionPulse: { value: 0 },
            uHighlight: { value: 0 },
            uOpacity: { value: 1 },
          },
        })
    );
  }, [shards]);

  // Subtle dark fossilized resin inclusions with warm internal fire
  const inclusionMaterials = useMemo(
    () =>
      shards.map(
        () =>
          new THREE.MeshStandardMaterial({
            color: "#181613",
            roughness: 0.45,
            metalness: 0.2,
            emissive: "#E8931A",
            emissiveIntensity: 0.45,
          })
      ),
    [shards]
  );

  const edgeLineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#EDE6D8",
        transparent: true,
        opacity: 0.22,
      }),
    []
  );

  // Delicate architectural spotlight halo that wraps whichever shard is active
  const { haloRingAObj, haloRingBObj } = useMemo(() => {
    const makeRing = (rx: number, ry: number, color: string, opacity: number) => {
      const pts: THREE.Vector3[] = [];
      const seg = 96;
      for (let i = 0; i < seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, 0));
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      return new THREE.LineLoop(g, m);
    };
    return {
      haloRingAObj: makeRing(1.55, 1.55, "#E8931A", 0.42),
      haloRingBObj: makeRing(1.88, 1.05, "#EDE6D8", 0.18),
    };
  }, []);

  // Soft volumetric light shafts
  const rayGeo = useMemo(() => new THREE.PlaneGeometry(3.4, 9.0), []);
  const rayConfigs = useMemo(
    () => [
      { pos: [-0.9, 1.5, -2.8] as [number, number, number], rotZ: -0.44, scale: [1.0, 1.0, 1] as [number, number, number], baseIntensity: 0.072 },
      { pos: [0.45, 1.85, -3.2] as [number, number, number], rotZ: -0.22, scale: [1.35, 1.15, 1] as [number, number, number], baseIntensity: 0.052 },
      { pos: [1.35, 0.9, -2.9] as [number, number, number], rotZ: -0.58, scale: [0.8, 0.92, 1] as [number, number, number], baseIntensity: 0.044 },
    ],
    []
  );

  // Slow-drifting fine dust particles (scaled cleanly by device tier)
  const particleCount = tier === "mobile" ? 42 : weakDevice ? 72 : 128;
  const { dustGeo, dustMat } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const phases = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const seed = i + 1;
      const r1 = Math.sin(seed * 12.9898) * 43758.5453;
      const r2 = Math.sin(seed * 78.233) * 24634.6345;
      const r3 = Math.sin(seed * 37.719) * 19384.2943;
      const u = r1 - Math.floor(r1);
      const v = r2 - Math.floor(r2);
      const w = r3 - Math.floor(r3);

      positions[i * 3] = (u - 0.5) * 12.5;
      positions[i * 3 + 1] = (v - 0.5) * 8.4;
      positions[i * 3 + 2] = (w - 0.5) * 7.8 - 0.4;

      scales[i] = 0.65 + ((seed * 0.37) % 1) * 1.55;
      phases[i] = u * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERTEX_SHADER,
      fragmentShader: DUST_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.75) },
        uColor: { value: new THREE.Color("#EDE6D8") },
      },
    });

    return { dustGeo: geo, dustMat: mat };
  }, [particleCount, gl]);

  // Clean GPU resource disposal on unmount
  useEffect(() => {
    return () => {
      shards.forEach((s) => {
        s.geometry.dispose();
        s.edgeGeometry.dispose();
        s.inclusionGeometry.dispose();
      });
      shardMaterials.forEach((m) => m.dispose());
      inclusionMaterials.forEach((m) => m.dispose());
      edgeLineMaterial.dispose();
      haloRingAObj.geometry.dispose();
      (haloRingAObj.material as THREE.Material).dispose();
      haloRingBObj.geometry.dispose();
      (haloRingBObj.material as THREE.Material).dispose();
      rayGeo.dispose();
      rayMatRefs.current.forEach((m) => m?.dispose());
      dustGeo.dispose();
      dustMat.dispose();
    };
  }, [
    shards,
    shardMaterials,
    inclusionMaterials,
    edgeLineMaterial,
    haloRingAObj,
    haloRingBObj,
    rayGeo,
    dustGeo,
    dustMat,
  ]);

  // Responsive resting pose & active-shard showcase anchor in world space
  const layout = useMemo(() => {
    if (tier === "mobile") {
      return {
        corePos: new THREE.Vector3(0, 0.56, -0.2),
        coreScale: 0.68,
        spotlightPos: new THREE.Vector3(0, 0.72, 1.35),
        spotlightScale: 0.88,
        orbitRx: 1.55,
        orbitRy: 1.25,
        orbitZ: -1.65,
        camBase: new THREE.Vector3(0, 0.12, 6.2),
      };
    }
    if (tier === "tablet") {
      return {
        corePos: new THREE.Vector3(0, 0.62, -0.08),
        coreScale: 0.88,
        spotlightPos: new THREE.Vector3(0, 0.75, 1.5),
        spotlightScale: 1.02,
        orbitRx: 2.35,
        orbitRy: 1.55,
        orbitZ: -1.8,
        camBase: new THREE.Vector3(0, 0.12, 6.15),
      };
    }
    return {
      corePos: new THREE.Vector3(1.12, 0.08, 0.0),
      coreScale: 1.06,
      spotlightPos: new THREE.Vector3(1.18, 0.08, 1.85),
      spotlightScale: 1.16,
      orbitRx: 3.15,
      orbitRy: 1.85,
      orbitZ: -1.9,
      camBase: new THREE.Vector3(0, 0.1, 6.2),
    };
  }, [tier]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (loadStartRef.current === null) loadStartRef.current = t;

    // On load: fragments drift in smoothly from darkness & lock in 1.55s
    const elapsedLoad = Math.min((t - loadStartRef.current) / 1.55, 1);
    const loadEase = 1 - Math.pow(1 - elapsedLoad, 3.4);
    const entrySpread = 1 - loadEase;

    const p = scrollProgressRef.current;

    // Smooth global split envelope:
    //  0.00 - 0.08 : crystal intact, gentle tension buildup
    //  0.08 - 0.88 : full 6-service cinematic world-space orbital showcase
    //  0.88 - 1.00 : all 6 shards glide magnetically back into ONE solid core
    let splitAmount = 0;
    if (p < 0.08) {
      splitAmount = (p / 0.08) * 0.18;
    } else if (p < 0.88) {
      const mid = (p - 0.08) / 0.8;
      // Ramps cleanly up to 1.0 and stays wide open throughout all 6 shards
      const rampIn = Math.min(mid / 0.09, 1);
      const rampOut = Math.min((1 - mid) / 0.09, 1);
      splitAmount = 0.18 + Math.min(rampIn, rampOut) * 0.82;
    } else {
      const re = (p - 0.88) / 0.12;
      const reEase = re * re * (3 - 2 * re);
      splitAmount = (1 - reEase) * 0.18;
    }

    // Continuous 6-service chapter selection (ZERO dead-gap flickering!)
    let activeIdx = -1;
    let seq = 0;
    if (p >= 0.08 && p <= 0.88) {
      seq = (p - 0.08) / 0.8; // 0..1 across 6 shards
      activeIdx = Math.min(5, Math.max(0, Math.floor(seq * 6)));
    }

    if (activeIdx !== activeShardReportedRef.current) {
      activeShardReportedRef.current = activeIdx;
      onActiveShardChange(activeIdx);
    }

    // Weighted inertia rotation from pointer & horizontal swipe impulse
    const rs = rotState.current;
    rs.vyaw += impulseRef.current.vx * 0.12;
    rs.vpitch += impulseRef.current.vy * 0.08;
    impulseRef.current.vx *= Math.exp(-6.2 * d);
    impulseRef.current.vy *= Math.exp(-6.2 * d);

    rs.yaw += rs.vyaw;
    rs.pitch += rs.vpitch;
    rs.vyaw *= Math.exp(-4.0 * d);
    rs.vpitch *= Math.exp(-4.0 * d);

    const idleYaw = -0.24 + t * 0.14 + pointerRef.current.x * 0.42 + rs.yaw;
    const idlePitch =
      THREE.MathUtils.clamp(
        0.08 + Math.sin(t * 0.28) * 0.05 + pointerRef.current.y * -0.2 + rs.pitch,
        -0.55,
        0.55
      );

    // Cinema crane camera choreography during scroll for jaw-dropping 3D parallax!
    const camArcAngle = seq * Math.PI * 1.15;
    const camTargetX =
      layout.camBase.x +
      Math.sin(camArcAngle) * 0.52 * splitAmount +
      pointerRef.current.x * 0.28;
    const camTargetY =
      layout.camBase.y +
      Math.cos(camArcAngle * 1.5) * 0.22 * splitAmount -
      pointerRef.current.y * 0.16;
    const camTargetZ =
      layout.camBase.z -
      splitAmount * (tier === "mobile" ? 0.35 : 0.62);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, 1 - Math.exp(-3.4 * d));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, 1 - Math.exp(-3.4 * d));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 1 - Math.exp(-3.4 * d));

    const lookX =
      tier === "desktop"
        ? THREE.MathUtils.lerp(0.15, 0.35, splitAmount)
        : 0;
    const lookY = tier === "desktop" ? 0.06 : 0.42;
    tmpLookAt.set(lookX, lookY, 0);
    camera.lookAt(tmpLookAt);

    // Master crystal group stays aligned cleanly without hiding shards behind it
    if (crystalGroupRef.current) {
      const exitDrop = p > 0.9 ? ((p - 0.9) / 0.1) * -0.45 : 0;
      crystalGroupRef.current.position.set(
        layout.corePos.x,
        layout.corePos.y + Math.sin(t * 0.65) * 0.06 + exitDrop,
        layout.corePos.z
      );
      crystalGroupRef.current.scale.setScalar(layout.coreScale);
      // Smoothly damp base rotation only when assembled — while split, shards live in world-space!
      const assembledRotWeight = 1 - splitAmount;
      crystalGroupRef.current.rotation.set(
        idlePitch * assembledRotWeight,
        idleYaw * assembledRotWeight,
        0
      );
    }

    // Molten glowing amber nucleus revealed at the heart of the split crystal
    const breath = 0.5 + 0.5 * Math.sin(t * 1.35);
    if (nucleusRef.current) {
      const nScale = splitAmount * (0.88 + breath * 0.16) * loadEase;
      nucleusRef.current.scale.setScalar(Math.max(nScale, 0.001));
      nucleusRef.current.position.copy(layout.corePos);
      nucleusRef.current.rotation.y = t * 0.55;
      nucleusRef.current.rotation.x = t * 0.32;
      nucleusRef.current.visible = nScale > 0.03;
    }
    if (nucleusLightRef.current) {
      nucleusLightRef.current.position.copy(layout.corePos);
      nucleusLightRef.current.intensity = splitAmount * (2.6 + breath * 1.4);
    }

    // Spotlight crystalline halo rings orbiting the currently active service shard
    if (haloRef.current) {
      const haloVisible = splitAmount > 0.25 && activeIdx >= 0;
      haloRef.current.visible = haloVisible;
      if (haloVisible) {
        haloRef.current.position.lerp(layout.spotlightPos, 1 - Math.exp(-5.0 * d));
        const hScale =
          (tier === "mobile" ? 0.66 : tier === "tablet" ? 0.86 : 1.0) *
          (0.88 + splitAmount * 0.18);
        haloRef.current.scale.setScalar(hScale);
      }
    }
    if (haloRingARef.current) {
      haloRingARef.current.rotation.z = t * 0.24 + seq * Math.PI * 2;
      haloRingARef.current.rotation.x = 0.65 + Math.sin(t * 0.5) * 0.12;
    }
    if (haloRingBRef.current) {
      haloRingBRef.current.rotation.z = -t * 0.18 - seq * Math.PI * 1.5;
      haloRingBRef.current.rotation.y = 0.55 + Math.cos(t * 0.45) * 0.14;
    }

    // Dynamic key light shifting with cursor + slight dramatic sweep per shard
    const keyX = 4.6 + pointerRef.current.x * 2.5 + Math.sin(camArcAngle) * 1.6;
    const keyY = 3.8 - pointerRef.current.y * 1.8;
    const keyZ = 5.6;

    // Position every single shard seamlessly in world-local space!
    shards.forEach((shard, i) => {
      const grp = shardRefs.current[i];
      const mat = shardMaterials[i];
      const incMat = inclusionMaterials[i];
      const incMesh = inclusionRefs.current[i];
      if (!grp || !mat || !incMat) return;

      const center = shardCenters[i];

      // Smooth focus weight per shard during the continuous 6-service scroll
      const shardCenterT = (i + 0.5) / 6;
      const focusRaw = p >= 0.08 && p <= 0.88 ? smoothBell(seq, shardCenterT, 0.16) : 0;
      const focus = focusRaw * splitAmount;

      // World-space orbital background halo slot for non-active shards
      const orbitAngle = shard.angleCenter + seq * Math.PI * 2 + t * 0.18;
      tmpWorldCenter.set(
        layout.corePos.x + Math.cos(orbitAngle) * layout.orbitRx,
        layout.corePos.y + Math.sin(orbitAngle * 1.15) * layout.orbitRy,
        layout.orbitZ + Math.sin(orbitAngle) * 0.65
      );

      // Blend non-active orbital position → hero front spotlight position
      tmpTargetPos.copy(tmpWorldCenter).lerp(layout.spotlightPos, focus);

      // Convert target world center directly into local crystalGroup space
      // Because inner shard geometry is offset by -center, grp.position IS the shard's exact pivot!
      const invScale = 1 / Math.max(layout.coreScale, 0.01);
      const splitPivotX = (tmpTargetPos.x - layout.corePos.x) * invScale;
      const splitPivotY = (tmpTargetPos.y - layout.corePos.y) * invScale;
      const splitPivotZ = (tmpTargetPos.z - layout.corePos.z) * invScale;

      // Assembled pivot = center; Split pivot = orbital/spotlight world position; Load = dark drift
      const tx = center.x + shard.entryOffset.x * entrySpread + (splitPivotX - center.x) * splitAmount;
      const ty = center.y + shard.entryOffset.y * entrySpread + (splitPivotY - center.y) * splitAmount;
      const tz = center.z + shard.entryOffset.z * entrySpread + (splitPivotZ - center.z) * splitAmount;

      grp.position.set(
        THREE.MathUtils.lerp(grp.position.x, tx, 1 - Math.exp(-8.5 * d)),
        THREE.MathUtils.lerp(grp.position.y, ty, 1 - Math.exp(-8.5 * d)),
        THREE.MathUtils.lerp(grp.position.z, tz, 1 - Math.exp(-8.5 * d))
      );

      // Orientation: assembled = aligned cleanly into crystal;
      // spotlight shard = faces outward & turns smoothly across the warm key light so facets SHINE!
      const faceYaw = -shard.angleCenter + Math.PI * 0.5 + Math.sin(t * 0.72 + i) * 0.35 + pointerRef.current.x * 0.45;
      const facePitch = 0.08 + Math.cos(t * 0.58 + i) * 0.14 - pointerRef.current.y * 0.25;

      tmpEuler.set(
        (shard.splitRot.x * entrySpread * 1.4) + (facePitch * focus) + ((Math.sin(t * 0.45 + i) * 0.28) * (splitAmount - focus)),
        (shard.splitRot.y * entrySpread * 1.4) + (faceYaw * focus) + ((orbitAngle + t * 0.25) * (splitAmount - focus)),
        (shard.splitRot.z * entrySpread * 1.4) + (Math.sin(t * 0.35 + i) * 0.08 * focus)
      );
      tmpQuat.setFromEuler(tmpEuler);
      grp.quaternion.slerp(tmpQuat, 1 - Math.exp(-7.0 * d));

      // Scale: spotlight shard swells boldly forward with real presence
      const sScale = 1 + focus * (layout.spotlightScale / layout.coreScale - 1) * 0.85 - (splitAmount - focus) * 0.28;
      grp.scale.setScalar(
        THREE.MathUtils.lerp(grp.scale.x, Math.max(sScale, 0.58), 1 - Math.exp(-7.5 * d))
      );

      // Animate embedded darker fossilized inclusion inside each shard
      if (incMesh) {
        incMesh.rotation.y = t * 0.48 + i * 0.9;
        incMesh.rotation.x = Math.sin(t * 0.52 + i) * 0.3;
        incMesh.scale.setScalar(1 + focus * 0.35);
      }

      // Custom amber shader uniforms
      mat.uniforms.uTime.value = t;
      mat.uniforms.uKeyLightPos.value.set(keyX, keyY, keyZ);
      mat.uniforms.uInclusionPulse.value = 0.5 + 0.5 * Math.sin(t * 1.55 + i * 1.1);
      mat.uniforms.uHighlight.value = focus;
      mat.uniforms.uOpacity.value =
        THREE.MathUtils.lerp(0.22, 1.0, Math.min(loadEase * 1.25, 1)) *
        (1.0 - (splitAmount - focus) * 0.46);

      // Inner darker inclusion glows dramatically when its service shard is active
      incMat.emissiveIntensity = 0.36 + breath * 0.32 + focus * 1.15;
    });

    // Parallax drift on dust & soft rays
    if (dustRef.current) {
      dustRef.current.rotation.y = seq * 0.35 + pointerRef.current.x * 0.04;
      dustRef.current.position.z = splitAmount * 0.45;
    }
    dustMat.uniforms.uTime.value = t;

    rayMatRefs.current.forEach((rm, idx) => {
      if (!rm) return;
      rm.uniforms.uTime.value = t;
      rm.uniforms.uIntensity.value =
        rayConfigs[idx].baseIntensity *
        loadEase *
        (0.9 + breath * 0.24 + splitAmount * 0.35);
    });
  });

  return (
    <>
      <color attach="background" args={["#0E0D0B"]} />
      <fog attach="fog" args={["#0E0D0B", 7.8, 17.5]} />

      {/* Calibrated warm studio key + thin rim light + rich deep shadows */}
      <ambientLight color="#EDE6D8" intensity={0.22} />
      <directionalLight
        color="#EDE6D8"
        position={[5.0, 4.2, 5.2]}
        intensity={1.75}
      />
      <directionalLight
        color="#E8931A"
        position={[-4.8, 2.0, -3.5]}
        intensity={1.35}
      />

      {/* Restrained procedural environment reflections (zero external HDR download) */}
      <Environment resolution={128} frames={1} environmentIntensity={0.26}>
        <mesh position={[4, 3, 4]} scale={[3, 6, 1]}>
          <planeGeometry />
          <meshBasicMaterial color="#EDE6D8" />
        </mesh>
        <mesh position={[-5, 1, -3]} scale={[2.5, 5, 1]}>
          <planeGeometry />
          <meshBasicMaterial color="#E8931A" />
        </mesh>
      </Environment>

      {/* Volumetric light shafts behind the crystal */}
      <group
        position={[
          tier === "desktop" ? 1.15 : 0,
          tier === "desktop" ? 0.2 : 0.72,
          -2.1,
        ]}
      >
        {rayConfigs.map((cfg, i) => (
          <mesh
            key={`ray-${i}`}
            geometry={rayGeo}
            position={cfg.pos}
            rotation={[0, 0, cfg.rotZ]}
            scale={cfg.scale}
          >
            <shaderMaterial
              ref={(el) => {
                rayMatRefs.current[i] = el;
              }}
              vertexShader={LIGHT_RAY_VERTEX_SHADER}
              fragmentShader={LIGHT_RAY_FRAGMENT_SHADER}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              uniforms={{
                uTime: { value: 0 },
                uIntensity: { value: cfg.baseIntensity },
              }}
            />
          </mesh>
        ))}
      </group>

      {/* Warm molten-amber nucleus exposed when the 6 shards split apart */}
      <group ref={nucleusRef} visible={false}>
        <mesh>
          <octahedronGeometry args={[0.26, 0]} />
          <meshBasicMaterial color="#E8931A" />
        </mesh>
        <mesh scale={1.55}>
          <octahedronGeometry args={[0.26, 0]} />
          <meshBasicMaterial
            color="#E8931A"
            transparent
            opacity={0.18}
            wireframe
          />
        </mesh>
      </group>
      <pointLight
        ref={nucleusLightRef}
        color="#E8931A"
        intensity={0}
        distance={7.5}
        decay={2}
      />

      {/* Razor-thin architectural halo framing the currently showcased service shard */}
      <group ref={haloRef} visible={false}>
        <primitive ref={haloRingARef} object={haloRingAObj} />
        <primitive ref={haloRingBRef} object={haloRingBObj} />
      </group>

      {/* Main 6-Shard Irregular Raw Baltic Amber Crystal */}
      <group
        ref={crystalGroupRef}
        position={[layout.corePos.x, layout.corePos.y, layout.corePos.z]}
        scale={layout.coreScale}
      >
        {shards.map((shard, i) => {
          const c = shardCenters[i];
          return (
            <group
              key={shard.id}
              ref={(el) => {
                shardRefs.current[i] = el;
              }}
              position={[c.x, c.y, c.z]}
            >
              {/* Inner offset makes the outer group rotate cleanly around the shard's own center */}
              <group position={[-c.x, -c.y, -c.z]}>
                {/* Outer irregular raw amber crystal shard */}
                <mesh geometry={shard.geometry} material={shardMaterials[i]} />

                {/* Crisp crystalline cleavage ridge glints */}
                <lineSegments
                  geometry={shard.edgeGeometry}
                  material={edgeLineMaterial}
                />

                {/* Embedded darker glowing inclusion (one per service) */}
                <mesh
                  ref={(el) => {
                    inclusionRefs.current[i] = el;
                  }}
                  geometry={shard.inclusionGeometry}
                  material={inclusionMaterials[i]}
                  position={shard.inclusionPos}
                />
              </group>
            </group>
          );
        })}
      </group>

      {/* Fine slow-drifting dust */}
      <points ref={dustRef} geometry={dustGeo} material={dustMat} />

      {/* Restrained cinematic postprocessing */}
      {!weakDevice && tier !== "mobile" ? (
        <EffectComposer multisampling={2}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.84}
            luminanceSmoothing={0.38}
            intensity={0.32}
          />
          <DepthOfField
            focusDistance={0.014}
            focalLength={0.032}
            bokehScale={1.25}
          />
          <Noise opacity={0.032} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.86}
            luminanceSmoothing={0.36}
            intensity={0.22}
          />
          <Noise opacity={0.026} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  );
}

interface AmberCoreSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  impulseRef: React.MutableRefObject<{ vx: number; vy: number }>;
  tier: LayoutTier;
  weakDevice: boolean;
  active: boolean;
  onActiveShardChange: (index: number) => void;
}

export default function AmberCoreScene({
  scrollProgressRef,
  pointerRef,
  impulseRef,
  tier,
  weakDevice,
  active,
  onActiveShardChange,
}: AmberCoreSceneProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={tier === "mobile" || weakDevice ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.1, 6.2], fov: 38, near: 0.1, far: 30 }}
      gl={{
        antialias: !weakDevice && tier !== "mobile",
        powerPreference: "high-performance",
        alpha: false,
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
      role="img"
      aria-label="The Amber Core: an irregular raw amber crystal splitting into six luminous service shards on scroll"
    >
      <AmberCoreWorld
        scrollProgressRef={scrollProgressRef}
        pointerRef={pointerRef}
        impulseRef={impulseRef}
        tier={tier}
        weakDevice={weakDevice}
        onActiveShardChange={onActiveShardChange}
      />
    </Canvas>
  );
}
