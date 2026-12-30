import * as THREE from "three";

export interface ShardDefinition {
  id: number;
  serviceNumber: string;
  title: string;
  shortLine: string;
  /** Direction vector along which this shard splits out from the crystal core */
  splitDir: THREE.Vector3;
  /** Starting far vector for the <2s drift-in assembly animation */
  entryOffset: THREE.Vector3;
  /** Subtle rotation applied when split out */
  splitRot: THREE.Euler;
  /** Angle center in radians for wedge placement */
  angleCenter: number;
  /** Vertical center offset inside the assembled crystal */
  yBias: number;
  /** Shard geometry built from irregular raw crystal cleavage planes */
  geometry: THREE.BufferGeometry;
  /** Sharp crystalline ridge lines for delicate glint accents */
  edgeGeometry: THREE.BufferGeometry;
  /** Embedded darker amber/fossil inclusion geometry */
  inclusionGeometry: THREE.BufferGeometry;
  /** Local position of the darker inclusion inside the shard */
  inclusionPos: THREE.Vector3;
}

export const AMBER_CORE_SERVICES = [
  {
    number: "01",
    slug: "end-to-end-marketing",
    title: "Digital Marketing",
    line: "Strategy, funnel architecture, and honest measurement connected from day one.",
  },
  {
    number: "02",
    slug: "social-media",
    title: "Social Media",
    line: "Editorial calendars, publishing, and consistent visual voice across your channels.",
  },
  {
    number: "03",
    slug: "meta-ads",
    title: "Meta Ads",
    line: "Disciplined testing across Instagram and Facebook paired with sharp creative.",
  },
  {
    number: "04",
    slug: "google-ads",
    title: "Google Ads",
    line: "High-intent search and shopping campaigns routed to clear, fast landing pages.",
  },
  {
    number: "05",
    slug: "software-development",
    title: "Software Development",
    line: "Custom websites, web apps, CRM tools, and clean tracking integrations.",
  },
  {
    number: "06",
    slug: "video-photo-editing",
    title: "Editing",
    line: "Colour-graded video cuts and retouched photography ready for web, social, and ads.",
  },
] as const;

/** Deterministic pseudo-random helper so crystal silhouette stays sculptural & repeatable */
function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Evaluates an irregular raw crystal outer surface radius for any cylindrical (angle, t)
 * where t ∈ [0, 1] goes from bottom tip to top crown.
 * Produces a jagged, tall, asymmetric Baltic amber crystal — NOT a sphere or blob.
 */
function rawCrystalPoint(angle: number, t: number): THREE.Vector3 {
  // Asymmetric crystal height from -1.85 to +2.05 with natural mineral tilt
  const height = -1.88 + t * 3.92;

  // Tapered natural crystal envelope: wider fractured belly around t = 0.44, sharp irregular crown & base
  let envelope: number;
  if (t < 0.16) {
    envelope = 0.18 + (t / 0.16) * 0.72;
  } else if (t < 0.56) {
    envelope = 0.9 + Math.sin(((t - 0.16) / 0.4) * Math.PI) * 0.42;
  } else if (t < 0.84) {
    envelope = 0.92 - ((t - 0.56) / 0.28) * 0.34;
  } else {
    envelope = 0.58 - ((t - 0.84) / 0.16) * 0.44;
  }

  // Faceted irregular angular ribs (6–7 dominant mineral cleavage planes + subtle asymmetry)
  const rib =
    1.0 +
    0.19 * Math.cos(angle * 3.0 + 0.45) +
    0.14 * Math.sin(angle * 2.0 - 0.8) +
    0.1 * Math.cos(angle * 5.0 + t * 2.4) +
    0.08 * Math.sin(angle * 4.0 - t * 3.1);

  const radius = envelope * rib;

  // Natural crystal lean / geological shear so silhouette feels hand-mined
  const shearX = (t - 0.45) * 0.36 + Math.sin(t * 2.6) * 0.12;
  const shearZ = (t - 0.5) * -0.18 + Math.cos(t * 3.1) * 0.08;

  // Slight uneven vertical crown chisel
  const crownSlope = t > 0.72 ? (Math.cos(angle + 0.6) * 0.22 + Math.sin(angle * 2.0) * 0.08) * ((t - 0.72) / 0.28) : 0;

  return new THREE.Vector3(
    Math.cos(angle) * radius + shearX,
    height + crownSlope,
    Math.sin(angle) * radius * 0.84 + shearZ
  );
}

/**
 * Helper to push one oriented triangle into raw vertex arrays,
 * also attaching per-vertex `aRoughness` so outer fracture ridges catch
 * subtle matte frosting while inner/cleavage planes stay glassy and polished.
 */
function pushTri(
  positions: number[],
  roughness: number[],
  uvs: number[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  ra: number,
  rb: number,
  rc: number
) {
  positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  roughness.push(ra, rb, rc);
  uvs.push(0, 0, 1, 0, 0.5, 1);
}

/**
 * Builds a single irregular raw amber inclusion (darker fossil/resin fragment)
 * embedded cleanly inside each shard.
 */
function buildInclusionGeometry(seed: number, scale: number): THREE.BufferGeometry {
  const geo = new THREE.OctahedronGeometry(scale, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n1 = hash(i * 1.7 + seed * 13.3);
    const n2 = hash(i * 2.9 + seed * 7.1);
    v.x *= 0.65 + n1 * 0.85;
    v.y *= 1.15 + n2 * 0.95;
    v.z *= 0.55 + n1 * 0.6;
    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates 6 interlocking irregular raw amber crystal shards.
 * When locked together at origin they form one monumental raw crystal;
 * on scroll they separate along organic fracture vectors.
 */
export function buildAmberCoreShards(): ShardDefinition[] {
  // Uneven angular partitions (summing to 2π) so seams feel fractured, never pie-sliced
  const angleBoundaries = [
    0.0,
    1.08,
    2.02,
    3.18,
    4.16,
    5.24,
    Math.PI * 2,
  ];

  const tLevels = [0.0, 0.16, 0.34, 0.54, 0.72, 0.86, 1.0];
  const shards: ShardDefinition[] = [];

  for (let s = 0; s < 6; s++) {
    const a0 = angleBoundaries[s];
    const a1 = angleBoundaries[s + 1];
    const aMid = (a0 + a1) * 0.5;
    const angleSteps = 3; // crisp faceted outer shell per shard

    const positions: number[] = [];
    const roughness: number[] = [];
    const uvs: number[] = [];

    // Slight inward spine jitter per shard so inner locked seams catch subtle light refraction
    const spine = (t: number) =>
      new THREE.Vector3(
        (t - 0.45) * 0.24 + Math.cos(aMid) * 0.035 + (hash(s * 5 + t * 11) - 0.5) * 0.04,
        -1.66 + t * 3.46 + (s % 2 === 0 ? 0.04 : -0.04),
        (t - 0.5) * -0.14 + Math.sin(aMid) * 0.035
      );

    // Outer fractured crystal shell (glassy facets with rougher ridge bands)
    for (let j = 0; j < tLevels.length - 1; j++) {
      const t0 = tLevels[j];
      const t1 = tLevels[j + 1];

      for (let i = 0; i < angleSteps; i++) {
        const u0 = a0 + ((a1 - a0) * i) / angleSteps;
        const u1 = a0 + ((a1 - a0) * (i + 1)) / angleSteps;

        // Shrink shard boundary angle by a tiny micro-fracture seam so internal core gleams
        const seam = 0.012;
        const su0 = i === 0 ? u0 + seam : u0;
        const su1 = i === angleSteps - 1 ? u1 - seam : u1;

        const p00 = rawCrystalPoint(su0, t0);
        const p10 = rawCrystalPoint(su1, t0);
        const p01 = rawCrystalPoint(su0, t1);
        const p11 = rawCrystalPoint(su1, t1);

        // Natural mineral ridge micro-bevel jitter on outer edges
        const isEdge0 = i === 0 || j === 0;
        const isEdge1 = i === angleSteps - 1 || j === tLevels.length - 2;
        const roughBase = t0 < 0.2 || t1 > 0.85 ? 0.72 : 0.16;

        pushTri(
          positions,
          roughness,
          uvs,
          p00,
          p01,
          p11,
          isEdge0 ? 0.85 : roughBase,
          isEdge0 ? 0.78 : roughBase + 0.08,
          isEdge1 ? 0.82 : roughBase
        );
        pushTri(
          positions,
          roughness,
          uvs,
          p00,
          p11,
          p10,
          isEdge0 ? 0.85 : roughBase,
          isEdge1 ? 0.82 : roughBase,
          isEdge1 ? 0.76 : roughBase + 0.1
        );
      }

      // Inner cleavage wall along a0 (polished glassy internal split face)
      const sa0 = a0 + 0.012;
      const inA0 = spine(t0);
      const inA1 = spine(t1);
      const outA0 = rawCrystalPoint(sa0, t0);
      const outA1 = rawCrystalPoint(sa0, t1);
      pushTri(positions, roughness, uvs, inA0, inA1, outA1, 0.12, 0.14, 0.42);
      pushTri(positions, roughness, uvs, inA0, outA1, outA0, 0.12, 0.42, 0.38);

      // Inner cleavage wall along a1
      const sa1 = a1 - 0.012;
      const inB0 = spine(t0);
      const inB1 = spine(t1);
      const outB0 = rawCrystalPoint(sa1, t0);
      const outB1 = rawCrystalPoint(sa1, t1);
      pushTri(positions, roughness, uvs, inB0, outB1, inB1, 0.12, 0.42, 0.14);
      pushTri(positions, roughness, uvs, inB0, outB0, outB1, 0.12, 0.38, 0.42);
    }

    // Bottom cap & Top cap connecting outer ring to spine
    const botSpine = spine(0);
    const topSpine = spine(1);
    for (let i = 0; i < angleSteps; i++) {
      const u0 = a0 + ((a1 - a0) * i) / angleSteps + (i === 0 ? 0.012 : 0);
      const u1 = a0 + ((a1 - a0) * (i + 1)) / angleSteps - (i === angleSteps - 1 ? 0.012 : 0);
      pushTri(
        positions,
        roughness,
        uvs,
        botSpine,
        rawCrystalPoint(u0, 0),
        rawCrystalPoint(u1, 0),
        0.55,
        0.9,
        0.9
      );
      pushTri(
        positions,
        roughness,
        uvs,
        topSpine,
        rawCrystalPoint(u1, 1),
        rawCrystalPoint(u0, 1),
        0.52,
        0.88,
        0.88
      );
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("aRoughness", new THREE.Float32BufferAttribute(roughness, 1));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.computeVertexNormals();

    // Sharp crystalline cleavage ridge lines
    const edgeGeometry = new THREE.EdgesGeometry(geometry, 26);

    // Inclusion sits authentically inside the shard's middle belly
    const yBias = (s % 3 - 1) * 0.28 + (hash(s * 9.3) - 0.5) * 0.18;
    const midOuter = rawCrystalPoint(aMid, 0.48 + yBias * 0.08);
    const inclusionPos = midOuter.clone().lerp(spine(0.48 + yBias * 0.08), 0.54);
    const inclusionGeometry = buildInclusionGeometry(s + 1, 0.16 + hash(s * 4.2) * 0.06);

    // Radial fracture direction for scroll splitting
    const splitDir = new THREE.Vector3(
      Math.cos(aMid) * 1.15,
      yBias * 1.05 + (s % 2 === 0 ? 0.18 : -0.18),
      Math.sin(aMid) * 0.95
    ).normalize();

    // Dramatic scattered dark entry positions for the <2s lock-in animation
    const entryOffset = splitDir
      .clone()
      .multiplyScalar(4.4 + hash(s * 3.7) * 2.2)
      .add(new THREE.Vector3(0, (hash(s * 6.1) - 0.5) * 1.8, (hash(s * 2.3) - 0.5) * 2.4));

    const splitRot = new THREE.Euler(
      (hash(s * 11.1) - 0.5) * 0.45,
      (hash(s * 17.3) - 0.5) * 0.55,
      (hash(s * 5.9) - 0.5) * 0.4
    );

    shards.push({
      id: s,
      serviceNumber: AMBER_CORE_SERVICES[s].number,
      title: AMBER_CORE_SERVICES[s].title,
      shortLine: AMBER_CORE_SERVICES[s].line,
      splitDir,
      entryOffset,
      splitRot,
      angleCenter: aMid,
      yBias,
      geometry,
      edgeGeometry,
      inclusionGeometry,
      inclusionPos,
    });
  }

  return shards;
}
