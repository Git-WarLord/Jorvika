import * as THREE from "three";

/**
 * Shared consistent material family for all Amber Core Journey sculptures.
 * Strictly derived from Jorvika's 6 palette tokens:
 *   #0E0D0B, #181613, #2E2A24, #EDE6D8, #9C9486, #E8931A
 */

/** Generates a lightweight procedural brushed-metal canvas texture once (no network fetch). */
export function createBrushedMetalTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#181613";
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal brushed-metal hairline striations
  for (let y = 0; y < 256; y++) {
    const n = Math.sin(y * 12.9898) * 43758.5453;
    const f = n - Math.floor(n);
    const alpha = 0.03 + f * 0.07;
    ctx.fillStyle = f > 0.5 ? `rgba(237,230,216,${alpha})` : `rgba(14,13,11,${alpha + 0.04})`;
    ctx.fillRect(0, y, 256, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

export function createAmberGlassMaterial(opacity = 0.9): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: "#E8931A",
    emissive: "#E8931A",
    emissiveIntensity: 0.16,
    roughness: 0.18,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    reflectivity: 0.92,
    transparent: true,
    opacity,
    side: THREE.FrontSide,
  });
}

export function createBrushedMetalMaterial(
  metalMap: THREE.CanvasTexture | null
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: "#1E1B17",
    map: metalMap ?? undefined,
    roughness: 0.36,
    metalness: 0.78,
    emissive: "#0E0D0B",
    emissiveIntensity: 0.05,
  });
}

export function createLightLineMaterial(
  color: "#E8931A" | "#EDE6D8" | "#9C9486" | "#2E2A24",
  opacity = 0.55
): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
  });
}

/** Shared soft-circle spark particle shader (zero neon halos). */
export const PARTICLE_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aSpeed;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uRise;

  varying float vAlpha;

  void main() {
    vec3 p = position;
    float cycle = fract(aPhase + uTime * aSpeed * 0.22);
    p.y = mix(-1.85, 2.15, cycle) * uRise;
    p.x += sin(uTime * 0.55 + aPhase * 6.2831) * 0.16;
    p.z += cos(uTime * 0.45 + aPhase * 6.2831) * 0.16;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (34.0 / max(-mvPos.z, 1.0));
    vAlpha = smoothstep(0.0, 0.22, cycle) * smoothstep(1.0, 0.68, cycle);
  }
`;

export const PARTICLE_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.06, d);
    gl_FragColor = vec4(uColor, soft * vAlpha * uOpacity);
  }
`;
