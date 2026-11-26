import * as THREE from "three";

export interface MolecularOrbitHandle {
  podiumGroup: THREE.Group;
  podiumRingMat: THREE.MeshBasicMaterial;
  shockwaveRing: THREE.Mesh;
  shockwaveMat: THREE.MeshBasicMaterial;
  rippleMesh: THREE.Mesh;
  rippleMat: THREE.ShaderMaterial;
  moleculeGroup: THREE.Group;
  moleculeLineMat: THREE.LineBasicMaterial;
  moleculeNodeMat: THREE.MeshBasicMaterial;
  glassOrbsGroup: THREE.Group;
  lightBeamsGroup: THREE.Group;
  lightBeamMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

const RIPPLE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIPPLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uOpacity;
  uniform vec3 uAccentColor;

  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    if (r > 1.0) discard;

    // Gentle ambient caustic rings
    float caustic = sin(r * 22.0 - uTime * 1.8) * 0.5 + 0.5;
    caustic = pow(caustic, 5.0) * 0.16;

    // Expanding shockwave water ripple triggered on vial selection
    float waveFront = uPulse * 1.1;
    float ringDist = abs(r - waveFront);
    float pulseWave = exp(-ringDist * 28.0) * (1.0 - uPulse) * 0.85;

    float radialFade = smoothstep(1.0, 0.18, r);
    float alpha = (caustic + pulseWave) * radialFade * uOpacity;

    gl_FragColor = vec4(uAccentColor, alpha);
  }
`;

export function createMolecularOrbit(): MolecularOrbitHandle {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // 1. Studio Obsidian Podium with twin luminous brass rings
  const podiumGroup = new THREE.Group();

  const discGeo = new THREE.CylinderGeometry(1.18, 1.32, 0.08, 64);
  geometries.push(discGeo);
  const discMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#07110D"),
    metalness: 0.72,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.88,
  });
  materials.push(discMat);
  podiumGroup.add(new THREE.Mesh(discGeo, discMat));

  const podiumRingGeo = new THREE.TorusGeometry(1.26, 0.012, 16, 96);
  geometries.push(podiumRingGeo);
  const podiumRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#C6A769"),
    transparent: true,
    opacity: 0.6,
  });
  materials.push(podiumRingMat);
  const podiumRing = new THREE.Mesh(podiumRingGeo, podiumRingMat);
  podiumRing.rotation.x = Math.PI / 2;
  podiumRing.position.y = 0.045;
  podiumGroup.add(podiumRing);

  const podiumHaloGeo = new THREE.TorusGeometry(1.62, 0.006, 16, 96);
  geometries.push(podiumHaloGeo);
  const podiumHalo = new THREE.Mesh(podiumHaloGeo, podiumRingMat);
  podiumHalo.rotation.x = Math.PI / 2;
  podiumHalo.position.y = 0.02;
  podiumGroup.add(podiumHalo);

  // 1b. Shockwave Pulse Ring triggered on vial selection
  const shockGeo = new THREE.TorusGeometry(1.0, 0.016, 16, 96);
  geometries.push(shockGeo);
  const shockwaveMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#C6A769"),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(shockwaveMat);
  const shockwaveRing = new THREE.Mesh(shockGeo, shockwaveMat);
  shockwaveRing.rotation.x = Math.PI / 2;
  shockwaveRing.position.y = 0.05;
  podiumGroup.add(shockwaveRing);

  // 1c. GLSL Water Ripple Overlay for Mirror Floor
  const rippleGeo = new THREE.PlaneGeometry(13.6, 13.6, 1, 1);
  geometries.push(rippleGeo);
  const rippleMat = new THREE.ShaderMaterial({
    vertexShader: RIPPLE_VERTEX_SHADER,
    fragmentShader: RIPPLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 0 },
      uAccentColor: { value: new THREE.Color("#C6A769") },
    },
  });
  materials.push(rippleMat);
  const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
  rippleMesh.rotation.x = -Math.PI / 2;
  rippleMesh.position.set(0, -1.41, 0);

  // 2. Botanical Molecular Constellation Orbit
  const moleculeGroup = new THREE.Group();
  const nodeCount = 18;
  const nodePositions: THREE.Vector3[] = [];

  for (let i = 0; i < nodeCount; i++) {
    const theta = (i / nodeCount) * Math.PI * 2;
    const phi = Math.acos(1 - (2 * (i + 0.5)) / nodeCount);
    const radius = 2.85 + (i % 3) * 0.42;
    nodePositions.push(
      new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) * 0.78,
        radius * Math.sin(phi) * Math.sin(theta)
      )
    );
  }

  const sphereGeo = new THREE.SphereGeometry(0.038, 12, 12);
  geometries.push(sphereGeo);
  const moleculeNodeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#C6A769"),
    transparent: true,
    opacity: 0.65,
  });
  materials.push(moleculeNodeMat);

  nodePositions.forEach((pos) => {
    const node = new THREE.Mesh(sphereGeo, moleculeNodeMat);
    node.position.copy(pos);
    moleculeGroup.add(node);
  });

  const lineVerts: number[] = [];
  for (let i = 0; i < nodePositions.length; i++) {
    for (let j = i + 1; j < nodePositions.length; j++) {
      if (nodePositions[i].distanceTo(nodePositions[j]) < 2.6) {
        lineVerts.push(
          nodePositions[i].x,
          nodePositions[i].y,
          nodePositions[i].z,
          nodePositions[j].x,
          nodePositions[j].y,
          nodePositions[j].z
        );
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(lineVerts, 3)
  );
  geometries.push(lineGeo);

  const moleculeLineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color("#8DA698"),
    transparent: true,
    opacity: 0.22,
  });
  materials.push(moleculeLineMat);
  moleculeGroup.add(new THREE.LineSegments(lineGeo, moleculeLineMat));

  // 3. 6 Floating Refractive Glass Dew Orbs
  const glassOrbsGroup = new THREE.Group();
  const orbGeo = new THREE.SphereGeometry(1, 28, 28);
  geometries.push(orbGeo);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    transmission: 0.94,
    roughness: 0.04,
    ior: 1.46,
    thickness: 0.55,
    transparent: true,
    opacity: 0.9,
    envMapIntensity: 1.8,
  });
  materials.push(orbMat);

  const orbSpecs = [
    { pos: [-2.8, 1.35, -1.6], scale: 0.18 },
    { pos: [2.95, 1.1, -0.9], scale: 0.14 },
    { pos: [1.85, -1.25, 1.4], scale: 0.11 },
    { pos: [-2.1, -1.4, 0.8], scale: 0.16 },
    { pos: [0.4, 2.2, -2.4], scale: 0.22 },
    { pos: [-0.9, -2.05, -2.1], scale: 0.13 },
  ];

  orbSpecs.forEach((spec) => {
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    orb.scale.setScalar(spec.scale);
    glassOrbsGroup.add(orb);
  });

  // 4. Soft Volumetric Studio Light Beams
  const lightBeamsGroup = new THREE.Group();
  const beamGeo = new THREE.ConeGeometry(2.6, 14, 32, 1, true);
  geometries.push(beamGeo);
  const lightBeamMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#C6A769"),
    transparent: true,
    opacity: 0.036,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  materials.push(lightBeamMat);

  const beamA = new THREE.Mesh(beamGeo, lightBeamMat);
  beamA.position.set(2.4, 3.2, -3.2);
  beamA.rotation.z = 0.42;

  const beamB = new THREE.Mesh(beamGeo, lightBeamMat);
  beamB.position.set(-2.6, 2.8, -4.5);
  beamB.rotation.z = -0.36;
  beamB.scale.set(0.85, 1, 0.85);

  lightBeamsGroup.add(beamA, beamB);

  return {
    podiumGroup,
    podiumRingMat,
    shockwaveRing,
    shockwaveMat,
    rippleMesh,
    rippleMat,
    moleculeGroup,
    moleculeLineMat,
    moleculeNodeMat,
    glassOrbsGroup,
    lightBeamsGroup,
    lightBeamMat,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
