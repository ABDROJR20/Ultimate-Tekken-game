import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FighterProfile } from '../types/game';
import { buildFighterRig } from '../engine/characterBuilder';
import { updateFighterRigAnimation } from '../engine/animator';
import { syncObjectHierarchy } from '../engine/dimension7d';
import { createEmptyInput } from '../engine/combatEngine';

interface FighterPreview3DProps {
  profile: FighterProfile;
  useAltColors?: boolean;
  facing?: 1 | -1;
  pose?: 'idle' | 'victory';
  turntable?: boolean;
  sevenD?: boolean;
  className?: string;
}

export const FighterPreview3D: React.FC<FighterPreview3DProps> = ({
  profile,
  useAltColors = false,
  facing = 1,
  pose = 'idle',
  turntable = true,
  sevenD = false,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 1.38, 3.65);
    camera.lookAt(0, 1.04, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight('#e0f2fe', '#1e1b4b', 1.15);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffffff', 2.2);
    key.position.set(2.5, 4.2, 4.0);
    scene.add(key);

    const rim = new THREE.DirectionalLight(profile.appearance.accentColor, 2.0);
    rim.position.set(-3.0, 2.6, -2.5);
    scene.add(rim);

    // Sleek glowing pedestal
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.88, 0.14, 32),
      new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.8, roughness: 0.25 })
    );
    ped.position.y = -0.07;
    scene.add(ped);

    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.02, 8, 40),
      new THREE.MeshBasicMaterial({ color: profile.appearance.accentColor })
    );
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.01;
    scene.add(pedRing);

    const rig = buildFighterRig(profile, useAltColors);
    rig.root.rotation.y = facing === 1 ? Math.PI / 2 : -Math.PI / 2;
    const previewGroup = new THREE.Group();
    previewGroup.add(rig.root);
    scene.add(previewGroup);

    // 7D mode: chromatic time echoes + phase rings around the turntable.
    const sevenDGeometries: THREE.BufferGeometry[] = [];
    const sevenDMaterials: THREE.Material[] = [];
    const previewEchoes: Array<{ root: THREE.Group; material: THREE.MeshBasicMaterial; phase: number }> = [];
    const previewRings: THREE.Mesh[] = [];

    if (sevenD) {
      ['#22d3ee', '#f472b6'].forEach((color, i) => {
        const root = rig.root.clone(true) as THREE.Group;
        const mat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.16,
          wireframe: i === 1,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        sevenDMaterials.push(mat);
        root.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            (child as THREE.Mesh).material = mat;
          }
        });
        previewGroup.add(root);
        previewEchoes.push({ root, material: mat, phase: i * Math.PI });
      });

      const ringGeo = new THREE.TorusGeometry(0.95, 0.012, 6, 64);
      sevenDGeometries.push(ringGeo);
      for (let i = 0; i < 3; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i === 1 ? '#f472b6' : '#22d3ee',
          transparent: true,
          opacity: 0.35,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        sevenDMaterials.push(mat);
        const ring = new THREE.Mesh(ringGeo, mat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.02 + i * 0.012;
        scene.add(ring);
        previewRings.push(ring);
      }
    }

    const dummyRuntime = {
      playerIndex: (facing === 1 ? 0 : 1) as 0 | 1,
      profile,
      useAltColors,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      facing,
      hp: 100,
      maxHp: 100,
      trailingHp: 100,
      meter: 0,
      roundsWon: 0,
      action: pose,
      actionTimer: 0.4,
      actionDuration: 1.5,
      hitConfirmedThisMove: false,
      hitStunTimer: 0,
      invulnTimer: 0,
      comboCount: 0,
      comboTimer: 0,
      queuedAction: null,
      lastHitBy: null,
      isGrounded: true,
      isCrouching: false,
      isBlocking: false,
      flashColor: null,
      flashTimer: 0,
      afterimageTimer: 0,
    };
    void createEmptyInput;

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      updateFighterRigAnimation(rig, dummyRuntime, elapsed, dt);

      if (sevenD) {
        previewEchoes.forEach((echo, i) => {
          syncObjectHierarchy(rig.root, echo.root);
          echo.root.position.x += i === 0 ? -0.13 : 0.13;
          echo.root.position.z += i === 0 ? 0.22 : -0.22;
          echo.material.opacity = 0.15 + Math.sin(elapsed * 3 + echo.phase) * 0.05;
        });
        previewRings.forEach((ring, i) => {
          const cycle = ((elapsed * 0.3 + i / previewRings.length) % 1 + 1) % 1;
          ring.scale.setScalar(0.8 + cycle * 1.7);
          (ring.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.4;
        });
      }

      if (turntable) {
        previewGroup.rotation.y = Math.sin(elapsed * 0.65) * 0.42 - facing * 0.55;
      } else {
        previewGroup.rotation.y = -facing * 0.45;
      }
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      sevenDGeometries.forEach((geo) => geo.dispose());
      sevenDMaterials.forEach((mat) => mat.dispose());
      renderer.dispose();
    };
  }, [profile, useAltColors, facing, pose, turntable, sevenD]);

  return (
    <div
      ref={hostRef}
      className={`w-full h-full ${sevenD ? 'seven-d-preview' : ''} ${className}`}
    />
  );
};
