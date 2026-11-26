import * as THREE from "three";

export interface ParticleFieldHandle {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  dispose: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uPixelRatio;
  uniform float uMorphCross;
  uniform float uMorphHelix;
  uniform float uMorphOrbit;
  uniform vec2 uMouse;

  attribute vec3 aPosCross;
  attribute vec3 aPosHelix;
  attribute vec3 aPosOrbit;
  attribute float aScale;
  attribute float aSeed;
  attribute float aMix;

  varying float vMix;
  varying float vAlpha;

  void main() {
    vMix = aMix;

    // 1. Ambient vortex starfield
    vec3 ambientPos = position;
    float swirlAngle = uScroll * 2.8 + aSeed * 1.4;
    float s = sin(swirlAngle * 0.35);
    float c = cos(swirlAngle * 0.35);
    ambientPos.xz = mat2(c, -s, s, c) * ambientPos.xz;
    ambientPos.z += mod(uScroll * 14.5 + aSeed * 18.0 + uVelocity * 1.6, 22.0) - 11.0;

    // 2. Gentle rotation on morphed formations
    float rot = uTime * 0.28;
    float rs = sin(rot);
    float rc = cos(rot);

    vec3 crossPos = aPosCross;
    crossPos.xz = mat2(rc, -rs, rs, rc) * crossPos.xz;

    vec3 helixPos = aPosHelix;
    helixPos.xz = mat2(rc, -rs, rs, rc) * helixPos.xz;
    helixPos.y += sin(uTime * 0.8 + aSeed * 6.28) * 0.08;

    vec3 orbitPos = aPosOrbit;
    float oRot = uTime * 0.45 + aSeed * 0.3;
    float os = sin(oRot);
    float oc = cos(oRot);
    orbitPos.xz = mat2(oc, -os, os, oc) * orbitPos.xz;

    // Normalize morph blend weights
    float totalMorph = clamp(uMorphCross + uMorphHelix + uMorphOrbit, 0.0, 1.0);
    float ambientWeight = 1.0 - totalMorph;

    vec3 pos =
      ambientPos * ambientWeight +
      crossPos * uMorphCross +
      helixPos * uMorphHelix +
      orbitPos * uMorphOrbit;

    // Subtle organic breathing
    pos.y += sin(uTime * 0.55 + aSeed * 12.0) * 0.14;
    pos.x += cos(uTime * 0.42 + aSeed * 8.0) * 0.1;

    // Cursor parallax attraction
    pos.x += uMouse.x * 0.32 * (0.3 + aMix * 0.7);
    pos.y += uMouse.y * 0.22 * (0.3 + aMix * 0.7);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.0, -mvPosition.z);
    float velBoost = 1.0 + clamp(uVelocity, 0.0, 1.5) * 0.5;
    float morphBoost = 1.0 + totalMorph * 0.25;
    gl_PointSize = aScale * uPixelRatio * velBoost * morphBoost * (33.0 / dist);
    vAlpha = smoothstep(23.0, 2.8, dist) * (0.42 + 0.5 * sin(uTime * 1.05 + aSeed * 15.0) * 0.5 + 0.32);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying float vMix;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float glow = pow(1.0 - d * 2.0, 2.2);
    vec3 col = mix(uColorA, uColorB, vMix);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

export function createParticleField(count: number): ParticleFieldHandle {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const posCross = new Float32Array(count * 3);
  const posHelix = new Float32Array(count * 3);
  const posOrbit = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const seeds = new Float32Array(count);
  const mixes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    // 1. Ambient vortex field
    const radius = 2.6 + Math.random() * 11.5;
    const angle = Math.random() * Math.PI * 2;
    const ySpread = (Math.random() - 0.5) * 11.0;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = ySpread;
    positions[i * 3 + 2] = Math.sin(angle) * radius - 2.0;

    // 2. 3D Botanical Pharmacy Cross formation (in left/center hero aura)
    const arm = i % 3;
    if (arm === 0) {
      // Vertical bar
      posCross[i * 3] = (Math.random() - 0.5) * 0.95 - 1.5;
      posCross[i * 3 + 1] = (Math.random() - 0.5) * 3.1;
      posCross[i * 3 + 2] = (Math.random() - 0.5) * 0.65 - 1.1;
    } else if (arm === 1) {
      // Horizontal bar
      posCross[i * 3] = (Math.random() - 0.5) * 3.1 - 1.5;
      posCross[i * 3 + 1] = (Math.random() - 0.5) * 0.95;
      posCross[i * 3 + 2] = (Math.random() - 0.5) * 0.65 - 1.1;
    } else {
      // Outer botanical halo ring
      const ha = Math.random() * Math.PI * 2;
      const hr = 2.35 + (Math.random() - 0.5) * 0.25;
      posCross[i * 3] = Math.cos(ha) * hr - 1.5;
      posCross[i * 3 + 1] = Math.sin(ha) * hr;
      posCross[i * 3 + 2] = (Math.random() - 0.5) * 0.5 - 1.1;
    }

    // 3. 3D DNA Double Helix formation (framing Act 2 showcase)
    const t = (i / count) * Math.PI * 6.0 - Math.PI * 3.0;
    const strand = i % 2 === 0 ? 1 : -1;
    const isRung = i % 9 === 0;
    if (isRung) {
      const lerpT = Math.random() * 2 - 1;
      posHelix[i * 3] = Math.cos(t) * 1.85 * lerpT - 0.4;
      posHelix[i * 3 + 1] = t * 0.42;
      posHelix[i * 3 + 2] = Math.sin(t) * 1.85 * lerpT - 1.6;
    } else {
      posHelix[i * 3] =
        Math.cos(t) * 1.85 * strand + (Math.random() - 0.5) * 0.16 - 0.4;
      posHelix[i * 3 + 1] = t * 0.42 + (Math.random() - 0.5) * 0.12;
      posHelix[i * 3 + 2] =
        Math.sin(t) * 1.85 * strand + (Math.random() - 0.5) * 0.16 - 1.6;
    }

    // 4. 3D Atomic / Molecular Orbital Rings around Act 3 macro bottle
    const ringIdx = i % 3;
    const oa = Math.random() * Math.PI * 2;
    const orad = 1.65 + (ringIdx * 0.32) + (Math.random() - 0.5) * 0.14;
    const ox = Math.cos(oa) * orad;
    const oz = Math.sin(oa) * orad;
    const oy = (Math.random() - 0.5) * 0.12;
    const tilt = ringIdx === 0 ? 0.52 : ringIdx === 1 ? -0.58 : 1.05;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    posOrbit[i * 3] = ox + 1.35;
    posOrbit[i * 3 + 1] = oy * ct - oz * st;
    posOrbit[i * 3 + 2] = oy * st + oz * ct + 1.65;

    scales[i] = 0.65 + Math.random() * 1.9;
    seeds[i] = Math.random();
    mixes[i] = Math.random();
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aPosCross", new THREE.BufferAttribute(posCross, 3));
  geometry.setAttribute("aPosHelix", new THREE.BufferAttribute(posHelix, 3));
  geometry.setAttribute("aPosOrbit", new THREE.BufferAttribute(posOrbit, 3));
  geometry.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uMorphCross: { value: 0.75 },
      uMorphHelix: { value: 0 },
      uMorphOrbit: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color("#C6A769") },
      uColorB: { value: new THREE.Color("#10B981") },
    },
  });

  const points = new THREE.Points(geometry, material);

  return {
    points,
    material,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
