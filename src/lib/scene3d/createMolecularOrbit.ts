import * as THREE from "three";

export interface MolecularOrbitHandle {
  rippleMesh: THREE.Mesh;
  rippleMat: THREE.ShaderMaterial;
  moleculeGroup: THREE.Group;
  moleculeLineMat: THREE.LineBasicMaterial;
  moleculeNodeMat: THREE.MeshBasicMaterial;
  glassOrbsGroup: THREE.Group;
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

    // Soft studio contact wash + expanding water ripple on selection
    float softBase = smoothstep(0.95, 0.05, r) * 0.14;
    float caustic = (sin(r * 20.0 - uTime * 1.8) * 0.5 + 0.5);
    caustic = pow(caustic, 5.0) * 0.12;

    float waveFront = uPulse * 1.05;
    float ringDist = abs(r - waveFront);
    float pulseWave = exp(-ringDist * 26.0) * (1.0 - uPulse) * 0.65;

    float radialFade = smoothstep(1.0, 0.12, r);
    float alpha = (softBase + caustic + pulseWave) * radialFade * uOpacity;

    gl_FragColor = vec4(uAccentColor, alpha);
  }
`;

export function createMolecularOrbit(): MolecularOrbitHandle {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // 1. Clean GLSL Water Ripple Floor Overlay (no overlapping white discs)
  const rippleGeo = new THREE.PlaneGeometry(16, 8, 1, 1);
  geometries.push(rippleGeo);
  const rippleMat = new THREE.ShaderMaterial({
    vertexShader: RIPPLE_VERTEX_SHADER,
    fragmentShader: RIPPLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 0 },
      uAccentColor: { value: new THREE.Color("#0F5132") },
    },
  });
  materials.push(rippleMat);
  const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
  rippleMesh.rotation.x = -Math.PI / 2;
  rippleMesh.position.set(0, -1.03, 0);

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
    color: new THREE.Color("#0F5132"),
    transparent: true,
    opacity: 0.45,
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
    color: new THREE.Color("#0F5132"),
    transparent: true,
    opacity: 0.16,
  });
  materials.push(moleculeLineMat);
  moleculeGroup.add(new THREE.LineSegments(lineGeo, moleculeLineMat));

  // 3. 5 Floating Crystal Dew Orbs
  const glassOrbsGroup = new THREE.Group();
  const orbGeo = new THREE.SphereGeometry(1, 28, 28);
  geometries.push(orbGeo);
  const orbMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    transmission: 0.95,
    roughness: 0.03,
    ior: 1.44,
    thickness: 0.45,
    transparent: true,
    opacity: 0.92,
    envMapIntensity: 1.5,
  });
  materials.push(orbMat);

  const orbSpecs = [
    { pos: [-3.6, 1.55, -2.0], scale: 0.16 },
    { pos: [3.4, 1.35, -1.5], scale: 0.14 },
    { pos: [2.2, -1.1, 1.2], scale: 0.1 },
    { pos: [-2.4, -1.2, 0.9], scale: 0.13 },
    { pos: [0.5, 2.35, -2.6], scale: 0.19 },
  ];

  orbSpecs.forEach((spec) => {
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    orb.scale.setScalar(spec.scale);
    glassOrbsGroup.add(orb);
  });

  return {
    rippleMesh,
    rippleMat,
    moleculeGroup,
    moleculeLineMat,
    moleculeNodeMat,
    glassOrbsGroup,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
