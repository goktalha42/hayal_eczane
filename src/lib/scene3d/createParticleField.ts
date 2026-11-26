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
  uniform vec2 uMouse;

  attribute float aScale;
  attribute float aSeed;
  attribute float aMix;

  varying float vMix;
  varying float vAlpha;

  void main() {
    vMix = aMix;
    vec3 pos = position;

    float floatY = sin(uTime * 0.42 + aSeed * 12.0) * 0.24;
    float floatX = cos(uTime * 0.34 + aSeed * 8.0) * 0.18;
    pos.y += floatY;
    pos.x += floatX;

    // Scroll-linked vortex swirl & velocity depth acceleration
    float swirlAngle = uScroll * 2.8 + aSeed * 1.4;
    float s = sin(swirlAngle * 0.35);
    float c = cos(swirlAngle * 0.35);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.z += mod(uScroll * 14.5 + aSeed * 18.0 + uVelocity * 1.6, 22.0) - 11.0;

    pos.x += uMouse.x * 0.35 * (0.3 + aMix * 0.7);
    pos.y += uMouse.y * 0.25 * (0.3 + aMix * 0.7);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.0, -mvPosition.z);
    float velBoost = 1.0 + clamp(uVelocity, 0.0, 1.5) * 0.48;
    gl_PointSize = aScale * uPixelRatio * velBoost * (34.0 / dist);
    vAlpha = smoothstep(22.0, 3.0, dist) * (0.4 + 0.55 * sin(uTime * 0.9 + aSeed * 15.0) * 0.5 + 0.3);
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
  const scales = new Float32Array(count);
  const seeds = new Float32Array(count);
  const mixes = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const radius = 2.6 + Math.random() * 11.5;
    const angle = Math.random() * Math.PI * 2;
    const ySpread = (Math.random() - 0.5) * 11.0;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = ySpread;
    positions[i * 3 + 2] = Math.sin(angle) * radius - 2.0;

    scales[i] = 0.65 + Math.random() * 1.9;
    seeds[i] = Math.random();
    mixes[i] = Math.random();
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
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
