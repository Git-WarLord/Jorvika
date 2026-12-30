/**
 * Custom GLSL shaders for "The Amber Core".
 * Strictly tuned to the Jorvika 6-color palette:
 *   #0E0D0B (deep resin shadow), #181613 (mineral dark), #2E2A24 (fracture crease),
 *   #EDE6D8 (crisp specular / rim), #9C9486 (muted mineral glint), #E8931A (amber body).
 * Zero neon glow, zero purple-blue hues.
 */

export const AMBER_VERTEX_SHADER = /* glsl */ `
  attribute float aRoughness;

  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;
  varying float vRoughness;

  void main() {
    vLocalPos = position;
    vRoughness = aRoughness;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const AMBER_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying vec3 vNormalWorld;
  varying float vRoughness;

  uniform float uTime;
  uniform vec3 uKeyLightPos;
  uniform vec3 uRimLightPos;
  uniform vec3 uInclusionPos;
  uniform float uInclusionPulse;
  uniform float uHighlight;
  uniform float uOpacity;

  // Compact 3D value noise for micro-fracture roughness & internal resin veins
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
    float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
    float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
    float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
    float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
    float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
    float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
    float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

    return mix(
      mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
      mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise3(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Palette anchors (linearized approximately for rich warm grading)
    vec3 colDeepResin = vec3(0.055, 0.036, 0.018);   // deep dark amber-black shadow
    vec3 colMidAmber  = vec3(0.56, 0.24, 0.025);     // rich cognac core
    vec3 colAmber     = vec3(0.91, 0.576, 0.102);    // #E8931A signature amber
    vec3 colHoney     = vec3(0.96, 0.72, 0.30);      // warm translucent edge catch
    vec3 colCream     = vec3(0.929, 0.902, 0.847);   // #EDE6D8 crisp specular
    vec3 colStone     = vec3(0.18, 0.165, 0.141);    // #2E2A24 rough outer edge

    vec3 V = normalize(cameraPosition - vWorldPos);

    // Crisp faceted shading from screen-space derivatives blended with smoothed normal
    vec3 flatN = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
    vec3 baseN = normalize(mix(normalize(vNormalWorld), flatN, 0.72));
    if (!gl_FrontFacing) baseN = -baseN;

    // Procedural rough outer fracture micro-relief
    float rockNoise = fbm(vLocalPos * 5.2);
    float microNoise = fbm(vLocalPos * 14.5);
    float roughMask = clamp(vRoughness * (0.68 + rockNoise * 0.6), 0.06, 0.95);

    vec3 bump = vec3(
      noise3(vLocalPos * 9.0 + vec3(1.2, 0.0, 0.0)) - 0.5,
      noise3(vLocalPos * 9.0 + vec3(0.0, 2.4, 0.0)) - 0.5,
      noise3(vLocalPos * 9.0 + vec3(0.0, 0.0, 3.6)) - 0.5
    ) * roughMask * 0.34;
    vec3 N = normalize(baseN + bump);

    // Key & thin rim light directions
    vec3 Lkey = normalize(uKeyLightPos - vWorldPos);
    vec3 Lrim = normalize(uRimLightPos - vWorldPos);
    vec3 Hkey = normalize(Lkey + V);
    vec3 Hrim = normalize(Lrim + V);

    // Diffuse wrap for rich resin translucency
    float ndlKey = max(dot(N, Lkey), 0.0);
    float wrapKey = clamp((dot(N, Lkey) + 0.42) / 1.42, 0.0, 1.0);
    float ndlRim = max(dot(N, Lrim), 0.0);

    // Fresnel edge reflection & refraction thickness cue
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 3.2);
    float thickness = clamp(ndv * 0.9 + 0.1, 0.0, 1.0);

    // Internal volumetric parallax veining (simulates refractive Baltic amber layers)
    vec3 refractDir = normalize(-V - N * 0.28);
    float veinA = fbm(vLocalPos * 2.8 + refractDir * 0.72);
    float veinB = fbm(vLocalPos * 4.6 + refractDir * 1.15 - vec3(0.0, uTime * 0.03, 0.0));
    float internalDepth = smoothstep(0.22, 0.85, veinA * 0.65 + veinB * 0.45);

    // Beer-Lambert amber absorption gradient from deep core → honey edges
    vec3 bodyColor = mix(colMidAmber, colDeepResin, thickness * 0.62 + (1.0 - wrapKey) * 0.32);
    bodyColor = mix(bodyColor, colAmber, internalDepth * (0.62 + (1.0 - thickness) * 0.62));
    bodyColor = mix(bodyColor, colStone, roughMask * 0.24 * (1.0 - ndlKey * 0.6));

    // Subtle internal caustic band sweep for liquid-resin depth during rotation/scroll
    float caustic = pow(smoothstep(0.35, 0.92, sin(vLocalPos.y * 5.4 + refractDir.x * 3.8 + uTime * 0.65) * 0.5 + 0.5), 3.0);
    bodyColor += colHoney * caustic * (0.16 + uHighlight * 0.26) * (1.0 - roughMask * 0.6);

    // Subsurface backlit transmission (light visibly passing through the crystal)
    vec3 backDir = normalize(Lkey + N * 0.35);
    float sss = pow(clamp(dot(V, -backDir), 0.0, 1.0), 2.5) * (1.0 - roughMask * 0.45);
    vec3 sssColor = mix(colAmber, colHoney, sss) * sss * (1.18 + uHighlight * 0.35);

    // Secondary rim backlight glow
    vec3 rimDir = normalize(Lrim + N * 0.24);
    float sssRim = pow(clamp(dot(V, -rimDir), 0.0, 1.0), 3.0) * (1.0 - roughMask * 0.35);
    sssColor += colAmber * sssRim * (0.58 + uHighlight * 0.25);

    // Embedded darker inclusion soft internal warmth (one glowing inclusion per shard)
    float distInc = length(vLocalPos - uInclusionPos);
    float incGlow = exp(-distInc * 2.75) * (0.68 + uInclusionPulse * 0.52 + uHighlight * 0.95);
    vec3 incColor = mix(colAmber, colHoney, 0.42) * incGlow * 1.05;

    // Polished face specular vs frosted outer fracture specular
    float shininess = mix(128.0, 16.0, roughMask);
    float specKey = pow(max(dot(N, Hkey), 0.0), shininess) * mix(1.55, 0.34, roughMask);
    float specRim = pow(max(dot(N, Hrim), 0.0), mix(80.0, 20.0, roughMask)) * 0.85;

    // Crisp rim Fresnel edge highlight
    vec3 rimEdge = mix(colAmber, colCream, 0.5) * fresnel * (0.68 + ndlRim * 0.78 + uHighlight * 0.65);

    // Subtle mineral micro-sparkle on rough outer edges
    float glint = smoothstep(0.74, 0.94, microNoise) * roughMask * ndlKey * 0.3;

    // Combine lighting
    vec3 finalColor =
      bodyColor * (0.56 + wrapKey * 0.78) +
      sssColor +
      incColor +
      rimEdge +
      mix(colAmber, colCream, 0.76) * specKey +
      colCream * specRim +
      colCream * glint;

    // Crisp luminous lift when shard steps forward into the scroll spotlight
    finalColor += colAmber * uHighlight * 0.22;

    // Restrained warm filmic alpha so translucent shards layer richly in 3D space
    float alpha = clamp(mix(0.82, 0.98, thickness * 0.65 + roughMask * 0.3) * uOpacity, 0.0, 1.0);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const LIGHT_RAY_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const LIGHT_RAY_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;

  void main() {
    // Soft vertical volumetric cone fade
    float across = sin(vUv.x * 3.14159265);
    across = pow(max(across, 0.0), 2.6);
    float along = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
    float shimmer = 0.86 + 0.14 * sin(vUv.x * 9.0 + uTime * 0.35);

    vec3 rayColor = mix(vec3(0.91, 0.576, 0.102), vec3(0.929, 0.902, 0.847), 0.28);
    float alpha = across * along * shimmer * uIntensity;
    gl_FragColor = vec4(rayColor, alpha);
  }
`;

export const DUST_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.y += sin(uTime * 0.28 + aPhase) * 0.18;
    p.x += cos(uTime * 0.22 + aPhase * 1.3) * 0.12;
    p.z += sin(uTime * 0.18 + aPhase * 0.7) * 0.1;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (26.0 / max(-mvPos.z, 1.0));
    vAlpha = 0.16 + 0.32 * (0.5 + 0.5 * sin(uTime * 0.9 + aPhase * 2.1));
  }
`;

export const DUST_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;
  varying float vAlpha;
  uniform vec3 uColor;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.04, d);
    gl_FragColor = vec4(uColor, soft * vAlpha);
  }
`;
