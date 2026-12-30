"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
import {
  activeChapterIndex,
  chapterLocalT,
  chapterPresence,
  JOURNEY_CHAPTERS,
} from "./journeyScroll";
import { DigitalMarketingSculpture } from "./DigitalMarketingSculpture";
import { SocialMediaSculpture } from "./SocialMediaSculpture";

export type LayoutTier = "mobile" | "tablet" | "desktop";

interface AmberCoreWorldProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  impulseRef: React.MutableRefObject<{ vx: number; vy: number }>;
  tier: LayoutTier;
  weakDevice: boolean;
  onActiveChapterChange: (index: number) => void;
}

function AmberCoreWorld({
  scrollProgressRef,
  pointerRef,
  impulseRef,
  tier,
  weakDevice,
  onActiveChapterChange,
}: AmberCoreWorldProps) {
  const { gl, camera } = useThree();
  const isMobile = tier === "mobile";

  // Refs for Amber Core crystal + morphing travelling shard + scenes
  const crystalGroupRef = useRef<THREE.Group>(null);
  const shardRefs = useRef<Array<THREE.Group | null>>([]);
  const inclusionRefs = useRef<Array<THREE.Mesh | null>>([]);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rayMatRefs = useRef<Array<THREE.ShaderMaterial | null>>([]);
  const dustRef = useRef<THREE.Points>(null);

  // Just-in-time mount flags so unused scenes are unloaded & GPU memory disposed
  const [mountScene01, setMountScene01] = useState(false);
  const [mountScene02, setMountScene02] = useState(false);

  // Imperative refs for zero-overhead 60fps sculpture animation
  const scene01PresenceRef = useRef(0);
  const scene01LocalTRef = useRef(0);
  const scene02PresenceRef = useRef(0);
  const scene02LocalTRef = useRef(0);
  const sceneAnchorRef = useRef<THREE.Group>(null);

  // Placeholder morph shard for Chapters 03–06 during Phase 1 approval preview
  const queueShardRef = useRef<THREE.Group>(null);
  const queueRingRef = useRef<THREE.LineLoop>(null);

  const tmpLookAt = useMemo(() => new THREE.Vector3(), []);
  const tmpLightTarget = useMemo(() => new THREE.Vector3(5.0, 4.2, 5.2), []);
  const rotState = useRef({ yaw: -0.22, pitch: 0.08, vyaw: 0, vpitch: 0 });
  const loadStartRef = useRef<number | null>(null);
  const reportedChapterRef = useRef(-1);

  const shards = useMemo(() => buildAmberCoreShards(), []);
  const shardCenters = useMemo(() => {
    return shards.map((s) => {
      s.geometry.computeBoundingBox();
      const c = new THREE.Vector3();
      if (s.geometry.boundingBox) s.geometry.boundingBox.getCenter(c);
      return c;
    });
  }, [shards]);

  const shardMaterials = useMemo(
    () =>
      shards.map(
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
      ),
    [shards]
  );

  const inclusionMaterials = useMemo(
    () =>
      shards.map(
        () =>
          new THREE.MeshStandardMaterial({
            color: "#181613",
            roughness: 0.45,
            metalness: 0.2,
            emissive: "#E8931A",
            emissiveIntensity: 0.42,
          })
      ),
    [shards]
  );

  const edgeLineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: "#EDE6D8",
        transparent: true,
        opacity: 0.2,
      }),
    []
  );

  // Subtle geometric frame for queued preview chapters (03–06) in Phase 1
  const { queueGeo, queueRingObj } = useMemo(() => {
    const qg = new THREE.OctahedronGeometry(0.62, 0);
    qg.scale(0.8, 1.28, 0.8);
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0));
    }
    const rg = new THREE.BufferGeometry().setFromPoints(pts);
    const rm = new THREE.LineBasicMaterial({
      color: "#E8931A",
      transparent: true,
      opacity: 0.35,
    });
    return { queueGeo: qg, queueRingObj: new THREE.LineLoop(rg, rm) };
  }, []);

  // Soft volumetric light shafts
  const rayGeo = useMemo(() => new THREE.PlaneGeometry(3.4, 9.0), []);
  const rayConfigs = useMemo(
    () => [
      { pos: [-0.9, 1.5, -2.8] as [number, number, number], rotZ: -0.44, scale: [1.0, 1.0, 1] as [number, number, number], baseIntensity: 0.068 },
      { pos: [0.45, 1.85, -3.2] as [number, number, number], rotZ: -0.22, scale: [1.35, 1.15, 1] as [number, number, number], baseIntensity: 0.048 },
      { pos: [1.35, 0.9, -2.9] as [number, number, number], rotZ: -0.58, scale: [0.8, 0.92, 1] as [number, number, number], baseIntensity: 0.04 },
    ],
    []
  );

  const particleCount = isMobile ? 36 : weakDevice ? 64 : 112;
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
      positions[i * 3 + 2] = (w - 0.5) * 7.8 - 0.5;
      scales[i] = 0.65 + ((seed * 0.37) % 1) * 1.45;
      phases[i] = u * Math.PI * 2;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

    const m = new THREE.ShaderMaterial({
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
    return { dustGeo: g, dustMat: m };
  }, [particleCount, gl]);

  // Clean GPU disposal on unmount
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
      queueGeo.dispose();
      queueRingObj.geometry.dispose();
      (queueRingObj.material as THREE.Material).dispose();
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
    queueGeo,
    queueRingObj,
    rayGeo,
    dustGeo,
    dustMat,
  ]);

  // Responsive stage placement:
  //  - Laptop: text left, sculpture strictly right (x = +1.42)
  //  - Tablet/Mobile: sculpture strictly upper half, text strictly underneath
  const stageLayout = useMemo(() => {
    if (tier === "mobile") {
      return {
        corePos: new THREE.Vector3(0, 0.78, -0.25),
        coreScale: 0.62,
        sculpturePos: new THREE.Vector3(0, 0.94, 0.15),
        camZ: 6.3,
        lookY: 0.16,
      };
    }
    if (tier === "tablet") {
      return {
        corePos: new THREE.Vector3(0, 0.78, -0.1),
        coreScale: 0.84,
        sculpturePos: new THREE.Vector3(0, 0.88, 0.2),
        camZ: 6.1,
        lookY: 0.12,
      };
    }
    return {
      corePos: new THREE.Vector3(1.18, 0.08, 0.0),
      coreScale: 1.04,
      sculpturePos: new THREE.Vector3(1.48, 0.06, 0.25),
      camZ: 6.05,
      lookY: 0.04,
    };
  }, [tier]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (loadStartRef.current === null) loadStartRef.current = t;

    const elapsedLoad = Math.min((t - loadStartRef.current) / 1.55, 1);
    const loadEase = 1 - Math.pow(1 - elapsedLoad, 3.4);
    const entrySpread = 1 - loadEase;

    const p = scrollProgressRef.current;

    // Report active chapter only when it changes (zero wasted React renders!)
    const chIdx = activeChapterIndex(p);
    if (chIdx !== reportedChapterRef.current) {
      reportedChapterRef.current = chIdx;
      onActiveChapterChange(chIdx);
    }

    // Just-in-time mount/unmount window around Scenes 01 & 02 so unused GPU assets dispose
    const need01 = p >= 0.04 && p <= 0.34;
    const need02 = p >= 0.17 && p <= 0.47;
    if (need01 !== mountScene01) setMountScene01(need01);
    if (need02 !== mountScene02) setMountScene02(need02);

    // Pure deterministic chapter presence & slowed dwell progress
    scene01PresenceRef.current = chapterPresence(p, JOURNEY_CHAPTERS[0].start, JOURNEY_CHAPTERS[0].end);
    scene01LocalTRef.current = chapterLocalT(p, JOURNEY_CHAPTERS[0].start, JOURNEY_CHAPTERS[0].end);
    scene02PresenceRef.current = chapterPresence(p, JOURNEY_CHAPTERS[1].start, JOURNEY_CHAPTERS[1].end);
    scene02LocalTRef.current = chapterLocalT(p, JOURNEY_CHAPTERS[1].start, JOURNEY_CHAPTERS[1].end);

    // Amber Core crystal visibility: present during intro (0..0.14) and finale (0.88..1.0)
    let coreAlpha = 1.0;
    let coreDive = 0.0;
    if (p < 0.14) {
      const dive = Math.max(0, (p - 0.02) / 0.12);
      coreDive = dive * dive;
      coreAlpha = 1.0 - Math.max(0, (p - 0.07) / 0.07);
    } else if (p < 0.88) {
      coreAlpha = 0.0;
    } else {
      const re = Math.min(1, (p - 0.88) / 0.12);
      coreAlpha = re * re * (3 - 2 * re);
      coreDive = (1 - coreAlpha) * 0.65;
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

    // Per-chapter lighting angle shifts smoothly across the journey
    if (chIdx >= 0) {
      const lp = JOURNEY_CHAPTERS[chIdx].lightPos;
      tmpLightTarget.set(lp[0], lp[1], lp[2]);
    } else {
      tmpLightTarget.set(5.0, 4.2, 5.2);
    }
    if (keyLightRef.current) {
      keyLightRef.current.position.lerp(tmpLightTarget, 1 - Math.exp(-3.2 * d));
    }

    // Cinematic camera move: gently zooms into the Amber Core at intro,
    // settles at balanced focal frame for each sculpture, then glides smoothly out at finale
    const camZ =
      stageLayout.camZ -
      (p < 0.14 ? coreDive * 2.2 : 0) +
      Math.sin(p * Math.PI * 2) * 0.16;
    const camX = pointerRef.current.x * 0.24 + (chIdx >= 0 ? Math.sin(chIdx * 1.4) * 0.18 : 0);
    const camY = pointerRef.current.y * -0.14 + stageLayout.lookY;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camX, 1 - Math.exp(-3.6 * d));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, 1 - Math.exp(-3.6 * d));
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camZ, 1 - Math.exp(-3.6 * d));
    tmpLookAt.set(0, stageLayout.lookY, 0);
    camera.lookAt(tmpLookAt);

    // Update Amber Core crystal (intro & finale)
    if (crystalGroupRef.current) {
      crystalGroupRef.current.visible = coreAlpha > 0.008;
      if (crystalGroupRef.current.visible) {
        crystalGroupRef.current.position.set(
          stageLayout.corePos.x,
          stageLayout.corePos.y + Math.sin(t * 0.65) * 0.06,
          stageLayout.corePos.z + coreDive * 1.1
        );
        crystalGroupRef.current.scale.setScalar(
          stageLayout.coreScale * (1 + coreDive * 0.35)
        );
        crystalGroupRef.current.rotation.y =
          -0.22 + t * 0.14 + pointerRef.current.x * 0.4 + rs.yaw;
        crystalGroupRef.current.rotation.x = THREE.MathUtils.clamp(
          0.08 + Math.sin(t * 0.28) * 0.05 + pointerRef.current.y * -0.2 + rs.pitch,
          -0.5,
          0.5
        );
      }
    }

    const breath = 0.5 + 0.5 * Math.sin(t * 1.2);
    shards.forEach((shard, i) => {
      const grp = shardRefs.current[i];
      const mat = shardMaterials[i];
      const incMat = inclusionMaterials[i];
      const incMesh = inclusionRefs.current[i];
      if (!grp || !mat || !incMat) return;

      const c = shardCenters[i];
      // Slight radial opening as camera dives into the core
      const spread = entrySpread + coreDive * 1.35;
      grp.position.set(
        c.x + shard.entryOffset.x * spread,
        c.y + shard.entryOffset.y * spread,
        c.z + shard.entryOffset.z * spread
      );
      grp.rotation.set(
        shard.splitRot.x * spread,
        shard.splitRot.y * spread,
        shard.splitRot.z * spread
      );
      if (incMesh) {
        incMesh.rotation.y = t * 0.4 + i;
      }

      mat.uniforms.uTime.value = t;
      mat.uniforms.uKeyLightPos.value.copy(tmpLightTarget);
      mat.uniforms.uInclusionPulse.value = 0.5 + 0.5 * Math.sin(t * 1.5 + i);
      mat.uniforms.uOpacity.value =
        THREE.MathUtils.lerp(0.2, 1.0, Math.min(loadEase * 1.2, 1)) * coreAlpha;
      incMat.emissiveIntensity = (0.34 + breath * 0.28) * coreAlpha;
    });
    edgeLineMaterial.opacity = 0.2 * coreAlpha;

    // Position the active sculpture anchor cleanly on the right (laptop) or top (tablet/mobile)
    if (sceneAnchorRef.current) {
      sceneAnchorRef.current.position.copy(stageLayout.sculpturePos);
      sceneAnchorRef.current.rotation.y = rs.yaw * 0.35;
    }

    // Phase 1 queued shard placeholder (for chapters 03–06 until Phase 2 approval)
    if (queueShardRef.current) {
      const isQueued = chIdx >= 2 && chIdx <= 5;
      const qPres = isQueued
        ? chapterPresence(p, JOURNEY_CHAPTERS[chIdx].start, JOURNEY_CHAPTERS[chIdx].end)
        : 0;
      queueShardRef.current.visible = qPres > 0.01;
      if (queueShardRef.current.visible) {
        queueShardRef.current.scale.setScalar((0.5 + qPres * 0.5) * (isMobile ? 0.72 : 1.0));
        queueShardRef.current.rotation.y = t * 0.35 + pointerRef.current.x * 0.4;
        queueShardRef.current.rotation.x = Math.sin(t * 0.5) * 0.14 + pointerRef.current.y * -0.2;
        if (queueRingRef.current) {
          queueRingRef.current.rotation.z = -t * 0.28;
          queueRingRef.current.rotation.x = 0.55 + chIdx * 0.22;
        }
      }
    }

    // Dust & soft atmospheric rays
    if (dustRef.current) {
      dustRef.current.rotation.y = p * 0.42 + pointerRef.current.x * 0.04;
    }
    dustMat.uniforms.uTime.value = t;
    rayMatRefs.current.forEach((rm, idx) => {
      if (!rm) return;
      rm.uniforms.uTime.value = t;
      rm.uniforms.uIntensity.value =
        rayConfigs[idx].baseIntensity * loadEase * (0.85 + breath * 0.2);
    });
  });

  return (
    <>
      <color attach="background" args={["#0E0D0B"]} />
      <fog attach="fog" args={["#0E0D0B", 8.0, 18.0]} />

      <ambientLight color="#EDE6D8" intensity={0.22} />
      <directionalLight
        ref={keyLightRef}
        color="#EDE6D8"
        position={[5.0, 4.2, 5.2]}
        intensity={1.9}
      />
      <directionalLight
        color="#E8931A"
        position={[-4.8, 2.0, -3.5]}
        intensity={1.35}
      />

      {/* Restrained procedural reflections (zero external HDR fetch) */}
      <Environment resolution={128} frames={1} environmentIntensity={0.34}>
        <mesh position={[4, 3, 4]} scale={[3, 6, 1]}>
          <planeGeometry />
          <meshBasicMaterial color="#EDE6D8" />
        </mesh>
        <mesh position={[-5, 1, -3]} scale={[2.5, 5, 1]}>
          <planeGeometry />
          <meshBasicMaterial color="#E8931A" />
        </mesh>
      </Environment>

      {/* Soft atmospheric light shafts */}
      <group
        position={[
          tier === "desktop" ? 1.3 : 0,
          tier === "desktop" ? 0.15 : 0.85,
          -2.4,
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

      {/* Intro & Finale: The Amber Core Crystal (unchanged original 6-shard sculpture) */}
      <group
        ref={crystalGroupRef}
        position={[stageLayout.corePos.x, stageLayout.corePos.y, stageLayout.corePos.z]}
        scale={stageLayout.coreScale}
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
              <group position={[-c.x, -c.y, -c.z]}>
                <mesh geometry={shard.geometry} material={shardMaterials[i]} />
                <lineSegments
                  geometry={shard.edgeGeometry}
                  material={edgeLineMaterial}
                />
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

      {/* Active Service Sculpture Anchor (just-in-time loaded & disposed!) */}
      <group ref={sceneAnchorRef} position={stageLayout.sculpturePos}>
        {mountScene01 ? (
          <DigitalMarketingSculpture
            presenceRef={scene01PresenceRef}
            localTRef={scene01LocalTRef}
            pointerRef={pointerRef}
            isMobile={isMobile}
          />
        ) : null}

        {mountScene02 ? (
          <SocialMediaSculpture
            presenceRef={scene02PresenceRef}
            localTRef={scene02LocalTRef}
            pointerRef={pointerRef}
            isMobile={isMobile}
          />
        ) : null}

        {/* Clean morph-shard placeholder for Chapters 03–06 during Phase 1 preview */}
        <group ref={queueShardRef} visible={false}>
          <mesh geometry={queueGeo}>
            <meshPhysicalMaterial
              color="#E8931A"
              emissive="#E8931A"
              emissiveIntensity={0.18}
              roughness={0.22}
              metalness={0.14}
              clearcoat={0.78}
              transparent
              opacity={0.82}
              flatShading
            />
          </mesh>
          <primitive ref={queueRingRef} object={queueRingObj} />
        </group>
      </group>

      {/* Fine slow-drifting dust */}
      <points ref={dustRef} geometry={dustGeo} material={dustMat} />

      {/* Restrained cinematic postprocessing */}
      {!weakDevice && !isMobile ? (
        <EffectComposer multisampling={2}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.84}
            luminanceSmoothing={0.38}
            intensity={0.28}
          />
          <DepthOfField
            focusDistance={0.014}
            focalLength={0.03}
            bokehScale={1.15}
          />
          <Noise opacity={0.03} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.86}
            luminanceSmoothing={0.36}
            intensity={0.2}
          />
          <Noise opacity={0.025} />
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
  onActiveChapterChange: (index: number) => void;
}

export default function AmberCoreScene({
  scrollProgressRef,
  pointerRef,
  impulseRef,
  tier,
  weakDevice,
  active,
  onActiveChapterChange,
}: AmberCoreSceneProps) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={tier === "mobile" || weakDevice ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.08, 6.05], fov: 38, near: 0.1, far: 30 }}
      gl={{
        antialias: !weakDevice && tier !== "mobile",
        powerPreference: "high-performance",
        alpha: false,
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
      role="img"
      aria-label="The Amber Core 3D journey through Jorvika Studio services"
    >
      <AmberCoreWorld
        scrollProgressRef={scrollProgressRef}
        pointerRef={pointerRef}
        impulseRef={impulseRef}
        tier={tier}
        weakDevice={weakDevice}
        onActiveChapterChange={onActiveChapterChange}
      />
    </Canvas>
  );
}
