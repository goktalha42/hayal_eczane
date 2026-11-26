import * as THREE from "three";
import type { VialConfig } from "./vialsConfig";

export interface VialAnchors {
  cap: THREE.Object3D;
  label: THREE.Object3D;
  serum: THREE.Object3D;
}

export interface ApothecaryVialHandle {
  group: THREE.Group;
  capGroup: THREE.Group;
  pipetteGroup: THREE.Group;
  coreGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  liquidMesh: THREE.Mesh;
  liquidShaderMat: THREE.ShaderMaterial;
  dropMesh: THREE.Mesh;
  bubblesMesh: THREE.Points;
  hitMesh: THREE.Mesh;
  anchors: VialAnchors;
  dispose: () => void;
}

const LIQUID_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uSlosh;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vHeightRatio;

  void main() {
    vec3 pos = position;
    // Height ratio within liquid core (-1.12 .. +0.22)
    float hRatio = clamp((pos.y + 1.12) / 1.34, 0.0, 1.0);
    vHeightRatio = hRatio;

    // Slosh tilt & surface wave strongest near top meniscus
    float sloshTilt = (pos.x * uSlosh.x + pos.z * uSlosh.y) * smoothstep(0.25, 1.0, hRatio);
    float microRipple = sin(pos.x * 7.5 + uTime * 3.8) * cos(pos.z * 7.5 - uTime * 3.1) * (0.014 + length(uSlosh) * 0.06) * smoothstep(0.55, 1.0, hRatio);
    pos.y += sloshTilt + microRipple;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIQUID_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uLiquidColor;
  uniform vec3 uAccentColor;
  uniform float uIntensity;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vHeightRatio;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(N, V)), 2.2);

    // Brighter glowing meniscus near the top surface
    float meniscus = smoothstep(0.76, 1.0, vHeightRatio);
    float pulse = 0.92 + 0.08 * sin(uTime * 2.4);

    vec3 baseCol = mix(uLiquidColor * 0.65, uLiquidColor * 1.25, vHeightRatio);
    vec3 rimCol = mix(uLiquidColor, uAccentColor, 0.65);

    vec3 col = baseCol * uIntensity * pulse + rimCol * (fresnel * 1.15 + meniscus * 0.55);
    float alpha = clamp(0.72 + fresnel * 0.25 + meniscus * 0.15, 0.0, 0.96);

    gl_FragColor = vec4(col, alpha);
  }
`;

function createLabelTexture(config: VialConfig): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(6, 15, 12, 0.86)";
    ctx.fillRect(0, 32, canvas.width, canvas.height - 64);

    ctx.strokeStyle = config.accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 48, canvas.width - 36, canvas.height - 96);

    ctx.strokeStyle = "rgba(247, 245, 240, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(30, 60, canvas.width - 60, canvas.height - 120);

    const cx = canvas.width / 2;
    ctx.strokeStyle = config.accentHex;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 88);
    ctx.lineTo(cx, 124);
    ctx.moveTo(cx - 18, 106);
    ctx.lineTo(cx + 18, 106);
    ctx.stroke();

    ctx.fillStyle = config.accentHex;
    ctx.font = "600 24px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`HAYAL ECZANESİ  ·  FORMÜL ${config.code}`, cx, 165);

    ctx.fillStyle = "#F7F5F0";
    ctx.font = "600 66px Georgia, serif";
    ctx.fillText(config.title, cx, 268);

    ctx.strokeStyle = "rgba(247, 245, 240, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, 306);
    ctx.lineTo(canvas.width - 260, 306);
    ctx.stroke();

    ctx.fillStyle = "rgba(247, 245, 240, 0.86)";
    ctx.font = "400 23px system-ui, -apple-system, sans-serif";
    ctx.fillText(config.subtitle.toUpperCase(), cx, 366);

    ctx.fillStyle = "rgba(198, 167, 105, 0.72)";
    ctx.font = "500 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("YENİMAHALLE · ANKARA", cx, 412);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createApothecaryVial(
  config: VialConfig,
  index: number
): ApothecaryVialHandle {
  const group = new THREE.Group();
  group.userData = { vialIndex: index, vialId: config.id };

  const capGroup = new THREE.Group();
  const pipetteGroup = new THREE.Group();
  const coreGroup = new THREE.Group();

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  // 1. Outer glass bottle lathe profile
  const outerProfile = [
    new THREE.Vector2(0.0, -1.25),
    new THREE.Vector2(0.48, -1.25),
    new THREE.Vector2(0.56, -1.16),
    new THREE.Vector2(0.58, -0.95),
    new THREE.Vector2(0.58, 0.28),
    new THREE.Vector2(0.52, 0.48),
    new THREE.Vector2(0.3, 0.68),
    new THREE.Vector2(0.24, 0.78),
    new THREE.Vector2(0.24, 0.96),
    new THREE.Vector2(0.27, 0.98),
    new THREE.Vector2(0.24, 1.02),
  ];
  const glassGeo = new THREE.LatheGeometry(outerProfile, 64);
  geometries.push(glassGeo);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(config.glassTint),
    transmission: 0.87,
    opacity: 1,
    transparent: true,
    roughness: 0.06,
    metalness: 0.02,
    ior: 1.52,
    thickness: 1.2,
    attenuationColor: new THREE.Color(config.glassTint),
    attenuationDistance: 1.35,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.75,
  });
  materials.push(glassMat);

  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.userData = { vialIndex: index };
  group.add(glassMesh);

  // 2. Inner luminous botanical serum core with GLSL Slosh Physics Shader
  const liquidProfile = [
    new THREE.Vector2(0.0, -1.12),
    new THREE.Vector2(0.45, -1.12),
    new THREE.Vector2(0.49, -1.04),
    new THREE.Vector2(0.49, 0.16),
    new THREE.Vector2(0.44, 0.22),
    new THREE.Vector2(0.0, 0.22),
  ];
  const liquidGeo = new THREE.LatheGeometry(liquidProfile, 48);
  geometries.push(liquidGeo);

  const liquidShaderMat = new THREE.ShaderMaterial({
    vertexShader: LIQUID_VERTEX_SHADER,
    fragmentShader: LIQUID_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSlosh: { value: new THREE.Vector2(0, 0) },
      uLiquidColor: { value: new THREE.Color(config.liquidHex) },
      uAccentColor: { value: new THREE.Color(config.accentHex) },
      uIntensity: { value: 0.85 },
    },
  });
  materials.push(liquidShaderMat);

  const liquidMesh = new THREE.Mesh(liquidGeo, liquidShaderMat);
  liquidMesh.userData = { vialIndex: index };
  coreGroup.add(liquidMesh);

  // 2b. Micro luminous serum bubbles inside coreGroup
  const bubbleCount = 14;
  const bubblePositions = new Float32Array(bubbleCount * 3);
  for (let i = 0; i < bubbleCount; i++) {
    const angle = (i / bubbleCount) * Math.PI * 2 * 1.7;
    const r = 0.08 + ((i * 19) % 10) * 0.028;
    bubblePositions[i * 3] = Math.cos(angle) * r;
    bubblePositions[i * 3 + 1] = -0.98 + (i / bubbleCount) * 1.05;
    bubblePositions[i * 3 + 2] = Math.sin(angle) * r;
  }
  const bubbleGeo = new THREE.BufferGeometry();
  bubbleGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(bubblePositions, 3)
  );
  geometries.push(bubbleGeo);
  const bubbleMat = new THREE.PointsMaterial({
    color: new THREE.Color(config.accentHex),
    size: 0.036,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(bubbleMat);
  const bubblesMesh = new THREE.Points(bubbleGeo, bubbleMat);
  coreGroup.add(bubblesMesh);

  const serumAnchor = new THREE.Object3D();
  serumAnchor.position.set(0.48, -0.88, 0.25);
  coreGroup.add(serumAnchor);
  group.add(coreGroup);

  // 3. Minimalist curved label band
  const labelGeo = new THREE.CylinderGeometry(
    0.586,
    0.586,
    0.88,
    64,
    1,
    true,
    -Math.PI * 0.42,
    Math.PI * 0.84
  );
  geometries.push(labelGeo);
  const labelTex = createLabelTexture(config);
  textures.push(labelTex);
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    transparent: true,
    roughness: 0.36,
    metalness: 0.24,
    side: THREE.FrontSide,
  });
  materials.push(labelMat);

  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = -0.34;
  labelMesh.userData = { vialIndex: index };
  group.add(labelMesh);

  const labelAnchor = new THREE.Object3D();
  labelAnchor.position.set(-0.58, -0.22, 0.32);
  group.add(labelAnchor);

  // 4. Cap assembly
  const collarGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.22, 48);
  geometries.push(collarGeo);
  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#D4AF6A"),
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.9,
  });
  materials.push(brassMat);

  const collarMesh = new THREE.Mesh(collarGeo, brassMat);
  collarMesh.position.y = 0.98;
  collarMesh.userData = { vialIndex: index };
  capGroup.add(collarMesh);

  const knurlGeo = new THREE.CylinderGeometry(0.296, 0.296, 0.08, 32, 1, false);
  geometries.push(knurlGeo);
  const knurlMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#E5C98B"),
    metalness: 0.96,
    roughness: 0.26,
    flatShading: true,
  });
  materials.push(knurlMat);
  const knurlMesh = new THREE.Mesh(knurlGeo, knurlMat);
  knurlMesh.position.y = 0.94;
  capGroup.add(knurlMesh);

  const rimGeo = new THREE.TorusGeometry(0.295, 0.014, 16, 48);
  geometries.push(rimGeo);
  const rimMesh = new THREE.Mesh(rimGeo, brassMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 0.87;
  capGroup.add(rimMesh);

  const bulbProfile = [
    new THREE.Vector2(0.0, 1.09),
    new THREE.Vector2(0.2, 1.09),
    new THREE.Vector2(0.2, 1.38),
    new THREE.Vector2(0.16, 1.54),
    new THREE.Vector2(0.08, 1.62),
    new THREE.Vector2(0.0, 1.64),
  ];
  const bulbGeo = new THREE.LatheGeometry(bulbProfile, 40);
  geometries.push(bulbGeo);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#111715"),
    roughness: 0.62,
    metalness: 0.14,
  });
  materials.push(bulbMat);

  const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
  bulbMesh.userData = { vialIndex: index };
  capGroup.add(bulbMesh);

  const capAnchor = new THREE.Object3D();
  capAnchor.position.set(0.24, 1.32, 0.12);
  capGroup.add(capAnchor);
  group.add(capGroup);

  // 5. Pipette assembly
  const pipetteGeo = new THREE.CylinderGeometry(0.032, 0.016, 1.52, 24);
  geometries.push(pipetteGeo);
  const pipetteMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    transmission: 0.92,
    roughness: 0.05,
    ior: 1.48,
    transparent: true,
    opacity: 0.85,
  });
  materials.push(pipetteMat);

  const pipetteMesh = new THREE.Mesh(pipetteGeo, pipetteMat);
  pipetteMesh.position.y = 0.08;
  pipetteGroup.add(pipetteMesh);

  const dropGeo = new THREE.SphereGeometry(0.044, 20, 20);
  geometries.push(dropGeo);
  const dropMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(config.accentHex),
    emissive: new THREE.Color(config.liquidHex),
    emissiveIntensity: 1.0,
    roughness: 0.1,
  });
  materials.push(dropMat);
  const dropMesh = new THREE.Mesh(dropGeo, dropMat);
  dropMesh.position.y = -0.68;
  pipetteGroup.add(dropMesh);
  group.add(pipetteGroup);

  // 6. Tilted luminous orbital accent ring
  const ringGeo = new THREE.TorusGeometry(0.94, 0.008, 16, 96);
  geometries.push(ringGeo);
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(config.accentHex),
    transparent: true,
    opacity: 0.34,
  });
  materials.push(ringMat);

  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.set(Math.PI * 0.36, 0, Math.PI * 0.12);
  ringMesh.position.y = -0.15;
  group.add(ringMesh);

  // 7. Invisible forgiving hit target for raycasting
  const hitGeo = new THREE.CylinderGeometry(0.78, 0.78, 3.08, 16);
  geometries.push(hitGeo);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  materials.push(hitMat);
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.y = 0.18;
  hitMesh.userData = { vialIndex: index, isHitProxy: true };
  group.add(hitMesh);

  return {
    group,
    capGroup,
    pipetteGroup,
    coreGroup,
    ringMesh,
    liquidMesh,
    liquidShaderMat,
    dropMesh,
    bubblesMesh,
    hitMesh,
    anchors: {
      cap: capAnchor,
      label: labelAnchor,
      serum: serumAnchor,
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
