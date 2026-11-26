"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { VIALS_CONFIG } from "@/lib/scene3d/vialsConfig";
import {
  createApothecaryVial,
  type ApothecaryVialHandle,
} from "@/lib/scene3d/createApothecaryVial";
import { createParticleField } from "@/lib/scene3d/createParticleField";
import { createAuroraBackdrop } from "@/lib/scene3d/createAuroraBackdrop";
import { createMolecularOrbit } from "@/lib/scene3d/createMolecularOrbit";
import { soundEngine } from "@/lib/soundEngine";

interface WebGLStageProps {
  scrollProgressRef: MutableRefObject<number>;
  pinElementRefs: MutableRefObject<(HTMLDivElement | null)[]>;
  activeIndex: number;
  onSelectVial: (index: number) => void;
  onHoverVialChange: (hovering: boolean) => void;
  onDraggingChange?: (dragging: boolean) => void;
  onFallback?: () => void;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function WebGLStage({
  scrollProgressRef,
  pinElementRefs,
  activeIndex,
  onSelectVial,
  onHoverVialChange,
  onDraggingChange,
  onFallback,
}: WebGLStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(activeIndex);
  const prevActiveRef = useRef(activeIndex);
  const shockwaveRef = useRef(0);
  const flourishRef = useRef(0);

  const onSelectRef = useRef(onSelectVial);
  const onHoverRef = useRef(onHoverVialChange);
  const onDragRef = useRef(onDraggingChange);
  const onFallbackRef = useRef(onFallback);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    if (prevActiveRef.current !== activeIndex) {
      prevActiveRef.current = activeIndex;
      shockwaveRef.current = 0.001;
      flourishRef.current = Math.PI * 1.25;
    }
  }, [activeIndex]);

  useEffect(() => {
    onSelectRef.current = onSelectVial;
    onHoverRef.current = onHoverVialChange;
    onDragRef.current = onDraggingChange;
    onFallbackRef.current = onFallback;
  }, [onSelectVial, onHoverVialChange, onDraggingChange, onFallback]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      onFallbackRef.current?.();
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const currentBg = new THREE.Color(VIALS_CONFIG[0].bgHex);
    scene.background = currentBg;
    scene.fog = new THREE.FogExp2(currentBg.getHex(), 0.036);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.42,
      0.56,
      0.76
    );
    composer.addPass(bloomPass);

    const ambientLight = new THREE.AmbientLight("#F7F5F0", 0.52);
    scene.add(ambientLight);

    const keyLight = new THREE.SpotLight("#FFF3DC", 56, 30, Math.PI / 4, 0.55, 1.4);
    keyLight.position.set(4.5, 6.2, 6.8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(VIALS_CONFIG[0].accentHex, 32, 22, 1.5);
    rimLight.position.set(-4.2, 2.2, -2.5);
    scene.add(rimLight);

    const bottomGlowLight = new THREE.PointLight(VIALS_CONFIG[0].liquidHex, 20, 16, 1.6);
    bottomGlowLight.position.set(0.5, -3.4, 2.6);
    scene.add(bottomGlowLight);

    const aurora = createAuroraBackdrop();
    scene.add(aurora.mesh);

    const molecular = createMolecularOrbit();
    scene.add(molecular.podiumGroup);
    scene.add(molecular.moleculeGroup);
    scene.add(molecular.glassOrbsGroup);
    scene.add(molecular.lightBeamsGroup);

    const portalGroup = new THREE.Group();
    const portalGeoOuter = new THREE.TorusGeometry(2.58, 0.011, 16, 140);
    const portalMatOuter = new THREE.MeshBasicMaterial({
      color: new THREE.Color(VIALS_CONFIG[0].accentHex),
      transparent: true,
      opacity: 0.36,
    });
    const portalOuter = new THREE.Mesh(portalGeoOuter, portalMatOuter);

    const portalGeoInner = new THREE.TorusGeometry(2.15, 0.007, 16, 120);
    const portalMatInner = new THREE.MeshBasicMaterial({
      color: new THREE.Color(VIALS_CONFIG[0].liquidHex),
      transparent: true,
      opacity: 0.24,
    });
    const portalInner = new THREE.Mesh(portalGeoInner, portalMatInner);
    portalInner.rotation.x = 0.28;
    portalGroup.add(portalOuter, portalInner);
    portalGroup.position.set(0, 0, -1.1);
    scene.add(portalGroup);

    const vials: ApothecaryVialHandle[] = VIALS_CONFIG.map((cfg, idx) => {
      const handle = createApothecaryVial(cfg, idx);
      scene.add(handle.group);
      return handle;
    });

    const isMobile = width < 768;
    const particleField = createParticleField(isMobile ? 1100 : 2500);
    scene.add(particleField.points);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const smoothMouse = new THREE.Vector2(0, 0);
    const targetMouse = new THREE.Vector2(0, 0);
    let isHoveringVial = false;
    let hoveredIndex = -1;

    let isDragging = false;
    let dragLastX = 0;
    let dragDistance = 0;
    let dragRotationOffset = 0;
    let dragRotationVelocity = 0;

    const hitTargets = vials.map((v) => v.hitMesh);

    const isInteractiveDom = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(
        target.closest("a, button, input, iframe, [data-ui-interactive]")
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || isInteractiveDom(e.target)) return;
      isDragging = true;
      dragLastX = e.clientX;
      dragDistance = 0;
      onDragRef.current?.(true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      targetMouse.set(nx, ny);
      pointerNdc.set(nx, ny);

      if (isDragging) {
        const dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        dragDistance += Math.abs(dx);
        const deltaAngle = dx * 0.011;
        dragRotationOffset += deltaAngle;
        dragRotationVelocity = deltaAngle;
      }

      if (isInteractiveDom(e.target)) {
        if (isHoveringVial) {
          isHoveringVial = false;
          hoveredIndex = -1;
          onHoverRef.current(false);
        }
        return;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const intersects = raycaster.intersectObjects(hitTargets, false);
      const hitIdx =
        intersects.length > 0
          ? (intersects[0].object.userData.vialIndex as number)
          : -1;

      if (hitIdx !== hoveredIndex && hitIdx !== -1) {
        soundEngine.playHoverTick();
      }
      hoveredIndex = hitIdx;
      const nextHover = hitIdx !== -1;
      if (nextHover !== isHoveringVial) {
        isHoveringVial = nextHover;
        onHoverRef.current(nextHover);
      }
    };

    const handlePointerUp = () => {
      if (isDragging) {
        isDragging = false;
        onDragRef.current?.(false);
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (dragDistance > 6 || isInteractiveDom(e.target)) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointerNdc.set(nx, ny);
      raycaster.setFromCamera(pointerNdc, camera);
      const intersects = raycaster.intersectObjects(hitTargets, false);
      if (intersects.length > 0) {
        const hitIdx = intersects[0].object.userData.vialIndex as number;
        if (typeof hitIdx === "number" && hitIdx >= 0) {
          soundEngine.playSelectChime(hitIdx);
          onSelectRef.current(hitIdx);
        }
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("click", handleClick);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
    };
    window.addEventListener("resize", handleResize);

    const targetBgColor = new THREE.Color();
    const targetAccentColor = new THREE.Color();
    const targetLiquidColor = new THREE.Color();
    const targetVec = new THREE.Vector3();
    const anchorWorld = new THREE.Vector3();
    const clock = new THREE.Clock();
    let prevScroll = 0;
    let smoothVelocity = 0;
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;

      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const scroll = clamp01(scrollProgressRef.current);
      const rawVel = Math.abs(scroll - prevScroll);
      prevScroll = scroll;
      smoothVelocity = THREE.MathUtils.lerp(smoothVelocity, rawVel, 0.12);

      const currentActive = activeIndexRef.current;
      const cfg = VIALS_CONFIG[currentActive] ?? VIALS_CONFIG[0];

      // Drag inertia & selection flourish decay
      if (!isDragging) {
        dragRotationOffset += dragRotationVelocity;
        dragRotationVelocity *= 0.935;
      }
      flourishRef.current *= 0.9;

      // Shockwave ring progress
      if (shockwaveRef.current > 0) {
        shockwaveRef.current += 0.032;
        const p = shockwaveRef.current;
        if (p >= 1) {
          shockwaveRef.current = 0;
          molecular.shockwaveMat.opacity = 0;
        } else {
          const eased = 1 - Math.pow(1 - p, 3);
          molecular.shockwaveRing.scale.setScalar(0.85 + eased * 2.55);
          molecular.shockwaveMat.opacity = (1 - eased) * 0.78;
        }
      }

      smoothMouse.lerp(targetMouse, 0.075);

      // Smooth palette morphing
      targetBgColor.set(cfg.bgHex);
      targetAccentColor.set(cfg.accentHex);
      targetLiquidColor.set(cfg.liquidHex);

      currentBg.lerp(targetBgColor, 0.05);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(currentBg);
      }
      rimLight.color.lerp(targetAccentColor, 0.06);
      bottomGlowLight.color.lerp(targetLiquidColor, 0.06);
      portalMatOuter.color.lerp(targetAccentColor, 0.06);
      portalMatInner.color.lerp(targetLiquidColor, 0.06);
      molecular.podiumRingMat.color.lerp(targetAccentColor, 0.06);
      molecular.shockwaveMat.color.lerp(targetAccentColor, 0.12);
      molecular.moleculeNodeMat.color.lerp(targetAccentColor, 0.06);
      molecular.moleculeLineMat.color.lerp(targetLiquidColor, 0.05);
      molecular.lightBeamMat.color.lerp(targetAccentColor, 0.05);

      // Update GLSL Aurora Backdrop
      aurora.material.uniforms.uTime.value = elapsed;
      aurora.material.uniforms.uScroll.value = scroll;
      aurora.material.uniforms.uMouse.value.copy(smoothMouse);
      aurora.material.uniforms.uBgColor.value.copy(currentBg);
      aurora.material.uniforms.uAccentColor.value.lerp(targetAccentColor, 0.05);
      aurora.material.uniforms.uLiquidColor.value.lerp(targetLiquidColor, 0.05);

      // Update particle shader uniforms with scroll velocity warp
      particleField.material.uniforms.uTime.value = elapsed;
      particleField.material.uniforms.uScroll.value = scroll;
      particleField.material.uniforms.uVelocity.value = Math.min(
        1.5,
        smoothVelocity * 42
      );
      particleField.material.uniforms.uMouse.value.copy(smoothMouse);
      particleField.material.uniforms.uColorA.value.lerp(targetAccentColor, 0.05);
      particleField.material.uniforms.uColorB.value.lerp(targetLiquidColor, 0.05);

      // 5-Act weights
      const w1 = clamp01(1 - smoothstep(0.12, 0.24, scroll));
      const act2Weight =
        smoothstep(0.13, 0.25, scroll) * (1 - smoothstep(0.41, 0.51, scroll));
      const act3Weight =
        smoothstep(0.42, 0.52, scroll) * (1 - smoothstep(0.62, 0.71, scroll));
      const act4Weight =
        smoothstep(0.62, 0.72, scroll) * (1 - smoothstep(0.82, 0.9, scroll));
      const act5Weight = smoothstep(0.82, 0.93, scroll);

      // Dynamic FOV warp & Bloom breath on fast scroll
      const targetFov = Math.min(47, 42 + smoothVelocity * 160);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 0.12);
        camera.updateProjectionMatrix();
      }
      bloomPass.strength = THREE.MathUtils.lerp(
        bloomPass.strength,
        Math.min(0.66, 0.42 + smoothVelocity * 6 + act3Weight * 0.1),
        0.1
      );

      // Camera choreography
      const camX =
        smoothMouse.x * 0.42 +
        act2Weight * 0.32 -
        act3Weight * 0.62;
      const camY = smoothMouse.y * 0.26 + 0.1 + act5Weight * 0.25;
      const camZ =
        7.6 -
        smoothstep(0.04, 0.2, scroll) * 1.0 +
        act2Weight * 1.15 -
        act3Weight * 2.55 +
        act4Weight * 2.2 +
        act5Weight * 2.4;

      camera.position.lerp(targetVec.set(camX, camY, camZ), 0.075);
      camera.lookAt(
        act3Weight * 0.9 - act2Weight * 0.42,
        act5Weight * 0.35,
        0
      );

      aurora.mesh.position.set(
        camera.position.x * 0.35,
        camera.position.y * 0.35,
        -13
      );

      // Portal, Molecular Orbit, Glass Orbs & Light Beams
      const portalScale =
        1 + smoothstep(0.0, 0.22, scroll) * 0.85 - act3Weight * 0.2;
      portalGroup.scale.setScalar(portalScale);
      portalOuter.rotation.z = elapsed * 0.18 + scroll * 3.0;
      portalInner.rotation.z = -elapsed * 0.24 - scroll * 2.0;
      portalOuter.rotation.x = Math.sin(elapsed * 0.3) * 0.14 + scroll * 0.6;
      portalMatOuter.opacity = 0.36 * (1 - act4Weight * 0.65);
      portalMatInner.opacity = 0.24 * (1 - act4Weight * 0.65);

      molecular.moleculeGroup.rotation.y = elapsed * 0.12 + scroll * 2.4;
      molecular.moleculeGroup.rotation.x = Math.sin(elapsed * 0.2) * 0.12;
      const molVis = clamp01(w1 + act3Weight * 0.85 + act5Weight * 0.4);
      molecular.moleculeNodeMat.opacity = 0.62 * molVis;
      molecular.moleculeLineMat.opacity = 0.2 * molVis;

      molecular.glassOrbsGroup.rotation.y =
        -elapsed * 0.08 + smoothMouse.x * 0.25;
      molecular.glassOrbsGroup.position.y = Math.sin(elapsed * 0.45) * 0.18;

      molecular.lightBeamsGroup.rotation.y = smoothMouse.x * 0.15;
      molecular.lightBeamMat.opacity = 0.032 + act2Weight * 0.015;

      const arcCenterShift = window.innerWidth < 768 ? 0 : 1.05;
      molecular.podiumGroup.position.set(arcCenterShift, -1.35, 1.25);
      molecular.podiumGroup.scale.setScalar(Math.max(0.001, act2Weight));
      molecular.podiumGroup.visible = act2Weight > 0.03;
      molecular.podiumRingMat.opacity = 0.62 * act2Weight;

      // Vial choreography + Act 3 Exploded View
      const responsiveSpread = window.innerWidth < 768 ? 1.05 : 1.78;
      const heroOffsetX = window.innerWidth < 768 ? 0 : 1.35;
      const macroOffsetX = window.innerWidth < 768 ? 0 : 1.35;

      vials.forEach((vial, idx) => {
        const isSelected = idx === currentActive;
        const isHovered = idx === hoveredIndex;

        let rel = idx - currentActive;
        if (rel > 2) rel -= 5;
        if (rel < -2) rel += 5;

        const a1X = isSelected ? heroOffsetX : rel * 2.8;
        const a1Y = isSelected ? Math.sin(elapsed * 0.9) * 0.09 : -0.4;
        const a1Z = isSelected ? 0.5 : -14.0;
        const a1Scale = isSelected ? 1.08 : 0.01;

        const a2X = arcCenterShift + rel * responsiveSpread;
        const a2Y =
          (isSelected ? 0.14 : -Math.abs(rel) * 0.14) +
          Math.sin(elapsed * 1.1 + idx) * 0.06;
        const a2Z = isSelected ? 1.25 : -Math.abs(rel) * 1.35 - 0.6;
        const a2Scale = isSelected
          ? isHovered
            ? 1.16
            : 1.1
          : isHovered
            ? 0.84
            : 0.74;

        const a3X = isSelected ? macroOffsetX : rel * 3.5;
        const a3Y = isSelected ? Math.sin(elapsed * 0.8) * 0.06 - 0.08 : -2.5;
        const a3Z = isSelected ? 1.85 : -16.0;
        const a3Scale = isSelected ? 1.2 : 0.01;

        const a4X = isSelected ? -2.2 : rel * 3.4;
        const a4Y = isSelected ? 0.2 : -3.5;
        const a4Z = isSelected ? -3.4 : -18.0;
        const a4Scale = isSelected ? 0.72 : 0.01;

        const a5X = isSelected ? 0 : rel * 3.0;
        const a5Y = isSelected ? 1.3 : -4.0;
        const a5Z = isSelected ? -2.4 : -18.0;
        const a5Scale = isSelected ? 0.82 : 0.01;

        const tx =
          a1X * w1 +
          a2X * act2Weight +
          a3X * act3Weight +
          a4X * act4Weight +
          a5X * act5Weight;
        const ty =
          a1Y * w1 +
          a2Y * act2Weight +
          a3Y * act3Weight +
          a4Y * act4Weight +
          a5Y * act5Weight;
        const tz =
          a1Z * w1 +
          a2Z * act2Weight +
          a3Z * act3Weight +
          a4Z * act4Weight +
          a5Z * act5Weight;
        const tScale =
          a1Scale * w1 +
          a2Scale * act2Weight +
          a3Scale * act3Weight +
          a4Scale * act4Weight +
          a5Scale * act5Weight;

        vial.group.position.lerp(targetVec.set(tx, ty, tz), 0.085);
        const currentS = vial.group.scale.x;
        const nextS = THREE.MathUtils.lerp(
          currentS,
          Math.max(0.001, tScale),
          0.09
        );
        vial.group.scale.setScalar(nextS);
        vial.group.visible = nextS > 0.03;

        const targetRotY = isSelected
          ? elapsed * 0.34 +
            scroll * Math.PI * 3.4 +
            smoothMouse.x * 0.35 +
            dragRotationOffset +
            flourishRef.current
          : elapsed * 0.18 + idx * 0.7;
        const targetRotZ = isSelected
          ? Math.sin(scroll * Math.PI * 2) * 0.14 - 0.08 * act3Weight
          : rel * 0.08;
        const targetRotX = isSelected
          ? 0.07 + act3Weight * 0.12 + smoothMouse.y * 0.15
          : 0.05;

        vial.group.rotation.y = THREE.MathUtils.lerp(
          vial.group.rotation.y,
          targetRotY,
          0.085
        );
        vial.group.rotation.z = THREE.MathUtils.lerp(
          vial.group.rotation.z,
          targetRotZ,
          0.085
        );
        vial.group.rotation.x = THREE.MathUtils.lerp(
          vial.group.rotation.x,
          targetRotX,
          0.085
        );

        // Act 3 Exploded-View separation & reassembly
        const explodeAmount = isSelected ? act3Weight : 0;
        vial.capGroup.position.y = THREE.MathUtils.lerp(
          vial.capGroup.position.y,
          explodeAmount * 0.62,
          0.09
        );
        vial.pipetteGroup.position.y = THREE.MathUtils.lerp(
          vial.pipetteGroup.position.y,
          explodeAmount * 0.36,
          0.09
        );
        vial.liquidMat.emissiveIntensity = THREE.MathUtils.lerp(
          vial.liquidMat.emissiveIntensity,
          0.44 + explodeAmount * 0.42 + Math.sin(elapsed * 2.5 + idx) * 0.05,
          0.08
        );

        // Animate inner serum droplet & bubbles
        vial.dropMesh.position.y = -0.68 + Math.sin(elapsed * 2.2 + idx) * 0.03;
        vial.bubblesMesh.rotation.y = elapsed * 0.5;
        vial.bubblesMesh.position.y = Math.sin(elapsed * 1.4 + idx) * 0.04;

        // Orbital ring highlight & scale breath
        vial.ringMesh.rotation.z = elapsed * 0.6 + idx;
        const targetRingScale = 1 + explodeAmount * 0.28;
        vial.ringMesh.scale.setScalar(
          THREE.MathUtils.lerp(vial.ringMesh.scale.x, targetRingScale, 0.08)
        );
        const ringMat = vial.ringMesh.material as THREE.MeshBasicMaterial;
        ringMat.opacity = THREE.MathUtils.lerp(
          ringMat.opacity,
          isSelected ? 0.58 : isHovered ? 0.34 : 0.08,
          0.1
        );
      });

      // Zero-re-render 3D -> 2D projection for Act 3 macro callout pins
      const activeVialHandle = vials[currentActive];
      const anchorList = activeVialHandle
        ? [
            activeVialHandle.anchors.cap,
            activeVialHandle.anchors.label,
            activeVialHandle.anchors.serum,
          ]
        : [];
      const winW = window.innerWidth;
      const winH = window.innerHeight;
      const pinOpacity = act3Weight > 0.16 && winW >= 768 ? act3Weight : 0;

      anchorList.forEach((anchor, i) => {
        const el = pinElementRefs.current[i];
        if (!el) return;
        if (pinOpacity <= 0.02) {
          el.style.opacity = "0";
          return;
        }
        anchor.getWorldPosition(anchorWorld);
        anchorWorld.project(camera);
        const screenX = (anchorWorld.x * 0.5 + 0.5) * winW;
        const screenY = (-anchorWorld.y * 0.5 + 0.5) * winH;
        el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0)`;
        el.style.opacity = pinOpacity.toFixed(2);
      });

      composer.render();
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);

      vials.forEach((v) => v.dispose());
      particleField.dispose();
      aurora.dispose();
      molecular.dispose();
      portalGeoOuter.dispose();
      portalMatOuter.dispose();
      portalGeoInner.dispose();
      portalMatInner.dispose();

      envRT.dispose();
      pmremGenerator.dispose();
      composer.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef, pinElementRefs]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
