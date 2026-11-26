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
    float hRatio = clamp((pos.y + 1.12) / 1.34, 0.0, 1.0);
    vHeightRatio = hRatio;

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
    float meniscus = smoothstep(0.78, 1.0, vHeightRatio);
    float pulse = 0.94 + 0.06 * sin(uTime * 2.4);

    vec3 baseCol = mix(uLiquidColor * 0.72, uLiquidColor * 1.15, vHeightRatio);
    vec3 rimCol = mix(uLiquidColor, vec3(0.95, 0.92, 0.84), 0.38);

    vec3 col = baseCol * uIntensity * pulse + rimCol * (fresnel * 0.45 + meniscus * 0.25);
    float alpha = clamp(0.82 + fresnel * 0.14, 0.0, 0.94);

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

    // Rich deep botanical/espresso luxury label so text & gold borders read razor-sharp in daylight
    ctx.fillStyle = config.labelBgHex;
    ctx.fillRect(0, 26, canvas.width, canvas.height - 52);

    ctx.strokeStyle = "#D4AF6A";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 44, canvas.width - 36, canvas.height - 88);

    ctx.strokeStyle = "rgba(246, 244, 238, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(32, 58, canvas.width - 64, canvas.height - 116);

    const cx = canvas.width / 2;
    ctx.strokeStyle = "#D4AF6A";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, 86);
    ctx.lineTo(cx, 122);
    ctx.moveTo(cx - 18, 104);
    ctx.lineTo(cx + 18, 104);
    ctx.stroke();

    ctx.fillStyle = "#D4AF6A";
    ctx.font = "600 24px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.fillText(`HAYAL ECZANESİ  ·  NO. ${config.code}`, cx, 166);

    ctx.fillStyle = "#F6F4EE";
    ctx.font = "600 66px Georgia, serif";
    ctx.fillText(config.title, cx, 268);

    ctx.strokeStyle = "rgba(246, 244, 238, 0.26)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(260, 308);
    ctx.lineTo(canvas.width - 260, 308);
    ctx.stroke();

    ctx.fillStyle = "rgba(246, 244, 238, 0.85)";
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    ctx.fillText(config.subtitle.toUpperCase(), cx, 364);

    ctx.fillStyle = "#D4AF6A";
    ctx.font = "500 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("YENİMAHALLE · ANKARA", cx, 412);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, "rgba(15, 41, 32, 0.34)");
    grad.addColorStop(0.55, "rgba(15, 41, 32, 0.12)");
    grad.addColorStop(1, "rgba(15, 41, 32, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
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

  // 1. Jewel-toned translucent glass bottle (high-fashion Aesop/Diptyque feel)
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
    transmission: 0.78,
    opacity: 1,
    transparent: true,
    roughness: 0.06,
    metalness: 0.02,
    ior: 1.52,
    thickness: 1.1,
    attenuationColor: new THREE.Color(config.glassTint),
    attenuationDistance: 1.55,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.1,
  });
  materials.push(glassMat);

  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.userData = { vialIndex: index };
  group.add(glassMesh);

  // 1b. Soft studio contact shadow underneath bottle
  const shadowGeo = new THREE.PlaneGeometry(1.75, 1.75);
  geometries.push(shadowGeo);
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  materials.push(shadowMat);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = -1.32;
  group.add(shadowMesh);

  // 2. Inner serum core with GLSL Slosh Physics Shader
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

  // 2b. Micro bubbles inside serum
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
    color: new THREE.Color("#F6F4EE"),
    size: 0.03,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  materials.push(bubbleMat);
  const bubblesMesh = new THREE.Points(bubbleGeo, bubbleMat);
  coreGroup.add(bubblesMesh);

  const serumAnchor = new THREE.Object3D();
  serumAnchor.position.set(0.48, -0.88, 0.25);
  coreGroup.add(serumAnchor);
  group.add(coreGroup);

  // 3. Crisp luxury front label
  const labelGeo = new THREE.CylinderGeometry(
    0.587,
    0.587,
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
    roughness: 0.48,
    metalness: 0.08,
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

  // 4. Cap assembly (brushed brass collar + matte dark espresso/obsidian dropper bulb)
  const collarGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.22, 48);
  geometries.push(collarGeo);
  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#C9A35B"),
    metalness: 0.86,
    roughness: 0.24,
    envMapIntensity: 1.15,
  });
  materials.push(brassMat);

  const collarMesh = new THREE.Mesh(collarGeo, brassMat);
  collarMesh.position.y = 0.98;
  collarMesh.userData = { vialIndex: index };
  capGroup.add(collarMesh);

  const knurlGeo = new THREE.CylinderGeometry(0.296, 0.296, 0.08, 32, 1, false);
  geometries.push(knurlGeo);
  const knurlMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#D6B574"),
    metalness: 0.88,
    roughness: 0.3,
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
    color: new THREE.Color("#1B2420"),
    roughness: 0.55,
    metalness: 0.08,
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
    transmission: 0.9,
    roughness: 0.06,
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
    color: new THREE.Color(config.liquidHex),
    emissive: new THREE.Color(config.liquidHex),
    emissiveIntensity: 0.4,
    roughness: 0.12,
  });
  materials.push(dropMat);
  const dropMesh = new THREE.Mesh(dropGeo, dropMat);
  dropMesh.position.y = -0.68;
  pipetteGroup.add(dropMesh);
  group.add(pipetteGroup);

  // 6. Accent orbital ring
  const ringGeo = new THREE.TorusGeometry(0.94, 0.008, 16, 96);
  geometries.push(ringGeo);
  const ringMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(config.accentHex),
    transparent: true,
    opacity: 0.3,
  });
  materials.push(ringMat);

  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.set(Math.PI * 0.36, 0, Math.PI * 0.12);
  ringMesh.position.y = -0.15;
  group.add(ringMesh);

  // 7. Invisible hit target
  const hitGeo = new THREE.CylinderGeometry(0.76, 0.76, 3.08, 16);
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
