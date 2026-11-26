import * as THREE from "three";

export interface AuroraBackdropHandle {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  dispose: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uTrailStrength;
  uniform vec2 uMouse;
  uniform vec2 uTrail[10];
  uniform vec3 uBgColor;
  uniform vec3 uAccentColor;
  uniform vec3 uLiquidColor;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - 0.5;

    // Flowing organic silk waves reactive to time, scroll & cursor
    vec2 flowUv = uv * 2.4 + vec2(uTime * 0.035 + uScroll * 0.85, -uTime * 0.025);
    flowUv += uMouse * 0.14;

    float n1 = fbm(flowUv);
    float n2 = fbm(flowUv * 1.45 - vec2(n1 * 0.8, uTime * 0.04));
    float ribbon = smoothstep(0.28, 0.86, n2);

    // Interactive 10-point botanical vapor ink trail
    float vaporTrail = 0.0;
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      vec2 pt = uTrail[i] * 0.5 + 0.5;
      float d = length((uv - pt) * vec2(1.6, 1.0));
      float falloff = smoothstep(0.24 - fi * 0.015, 0.0, d);
      vaporTrail += falloff * (1.0 - fi / 10.0) * 0.24;
    }
    vaporTrail *= (0.65 + n1 * 0.7) * uTrailStrength;

    float cursorGlow = smoothstep(0.55, 0.0, length(centered - uMouse * 0.18));

    vec3 col = uBgColor;
    col = mix(col, uLiquidColor * 0.3 + uBgColor * 0.7, ribbon * 0.78);
    col += uAccentColor * (pow(ribbon, 2.4) * 0.14 + cursorGlow * 0.07);
    col += mix(uLiquidColor, uAccentColor, 0.55) * vaporTrail * 0.48;

    float distFromCenter = length(centered * vec2(1.15, 1.0));
    float vignette = smoothstep(0.95, 0.22, distFromCenter);
    col *= mix(0.45, 1.05, vignette);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createAuroraBackdrop(): AuroraBackdropHandle {
  const geometry = new THREE.PlaneGeometry(50, 30, 1, 1);
  const trail = Array.from({ length: 10 }, () => new THREE.Vector2(0, 0));

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uTrailStrength: { value: 0.6 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uTrail: { value: trail },
      uBgColor: { value: new THREE.Color("#061410") },
      uAccentColor: { value: new THREE.Color("#C6A769") },
      uLiquidColor: { value: new THREE.Color("#10B981") },
    },
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(0, 0, -13);

  return {
    mesh,
    material,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
