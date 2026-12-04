import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  CombatEffectEvent,
  FighterProfile,
  GameMode,
  InputState,
  MatchHudSnapshot,
  PracticeSettings,
  StageConfig,
} from '../types/game';
import { buildFighterRig, FighterRig } from '../engine/characterBuilder';
import { buildStageScene } from '../engine/stageBuilder';
import { updateFighterRigAnimation } from '../engine/animator';
import { Arena7DLayer, createArena7DLayer } from '../engine/dimension7d';
import { CombatEngine, createEmptyInput } from '../engine/combatEngine';
import { soundEngine } from '../audio/soundEngine';

export interface MobileInputRef {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  block: boolean;
  punchQueued: boolean;
  kickQueued: boolean;
  specialQueued: boolean;
  jumpQueued: boolean;
  upQueued: boolean;
}

interface ArenaCanvasProps {
  p1Profile: FighterProfile;
  p2Profile: FighterProfile;
  stage: StageConfig;
  mode: GameMode;
  difficulty: number;
  paused: boolean;
  sevenD: boolean;
  p1Alt?: boolean;
  p2Alt?: boolean;
  practiceSettings: PracticeSettings;
  mobileInputRef: React.MutableRefObject<MobileInputRef>;
  engineRef: React.MutableRefObject<CombatEngine | null>;
  onHudUpdate: (snapshot: MatchHudSnapshot) => void;
  resetSignal: number;
}

interface ActiveVfx {
  mesh: THREE.Object3D;
  velocities: THREE.Vector3[];
  life: number;
  maxLife: number;
  type: CombatEffectEvent['type'];
}

export const ArenaCanvas: React.FC<ArenaCanvasProps> = ({
  p1Profile,
  p2Profile,
  stage,
  mode,
  difficulty,
  paused,
  sevenD,
  p1Alt = false,
  p2Alt,
  practiceSettings,
  mobileInputRef,
  engineRef,
  onHudUpdate,
  resetSignal,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const practiceRef = useRef(practiceSettings);
  const sevenDRef = useRef(sevenD);
  const arena7DRef = useRef<Arena7DLayer | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    practiceRef.current = practiceSettings;
    if (engineRef.current) {
      engineRef.current.practiceSettings = practiceSettings;
    }
  }, [practiceSettings, engineRef]);

  useEffect(() => {
    sevenDRef.current = sevenD;
    arena7DRef.current?.setEnabled(sevenD);
  }, [sevenD]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    soundEngine.startMusic(stage.id);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      180
    );
    camera.position.set(0, 2.3, 8.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const builtStage = buildStageScene(stage, scene);

    const p2UsesAlt = p2Alt || p1Profile.id === p2Profile.id;
    const engine = new CombatEngine(
      p1Profile,
      p2Profile,
      mode,
      difficulty,
      practiceRef.current,
      p1Alt,
      p2UsesAlt
    );
    engineRef.current = engine;

    const rig1: FighterRig = buildFighterRig(p1Profile, p1Alt);
    const rig2: FighterRig = buildFighterRig(p2Profile, p2UsesAlt);
    rig1.root.rotation.y = Math.PI / 2;
    rig2.root.rotation.y = -Math.PI / 2;
    scene.add(rig1.root);
    scene.add(rig2.root);

    // Extra-dimensional render layer (toggled without restarting the match).
    const arena7D = createArena7DLayer(scene, [rig1, rig2]);
    arena7DRef.current = arena7D;
    arena7D.setEnabled(sevenDRef.current);

    // Dynamic VFX list
    const activeVfx: ActiveVfx[] = [];
    let cameraShake = 0;

    const spawnVisualEffect = (evt: CombatEffectEvent) => {
      if (evt.type === 'hit' || evt.type === 'special' || evt.type === 'rage' || evt.type === 'sweep') {
        const count = evt.type === 'rage' ? 28 : evt.type === 'special' ? 20 : 12;
        const grp = new THREE.Group();
        grp.position.set(evt.x, evt.y, evt.z);
        const vels: THREE.Vector3[] = [];
        const col = new THREE.Color(evt.color);

        for (let i = 0; i < count; i++) {
          const spark = new THREE.Mesh(
            new THREE.OctahedronGeometry(evt.type === 'rage' ? 0.095 : 0.06),
            new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 })
          );
          grp.add(spark);
          vels.push(
            new THREE.Vector3(
              (Math.random() - 0.5) * 9 * evt.intensity,
              (Math.random() - 0.2) * 7 * evt.intensity,
              (Math.random() - 0.5) * 6 * evt.intensity
            )
          );
        }

        // Shockwave ring
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.15, 0.28, 24),
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
        );
        grp.add(ring);
        vels.push(new THREE.Vector3(0, 0, 0));

        scene.add(grp);
        activeVfx.push({
          mesh: grp,
          velocities: vels,
          life: 0,
          maxLife: evt.type === 'rage' ? 0.65 : 0.38,
          type: evt.type,
        });
        cameraShake = Math.max(cameraShake, evt.intensity * 0.16);
      } else if (evt.type === 'block') {
        const shield = new THREE.Mesh(
          new THREE.RingGeometry(0.2, 0.42, 24),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(evt.color),
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide,
          })
        );
        shield.position.set(evt.x, evt.y, evt.z + 0.1);
        scene.add(shield);
        activeVfx.push({ mesh: shield, velocities: [], life: 0, maxLife: 0.22, type: 'block' });
        cameraShake = Math.max(cameraShake, 0.06);
      } else {
        // Ground dust / dodge puff
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 10, 8),
          new THREE.MeshBasicMaterial({
            color: new THREE.Color(evt.color),
            transparent: true,
            opacity: 0.55,
          })
        );
        puff.scale.set(1.5, 0.45, 1.5);
        puff.position.set(evt.x, evt.y, evt.z);
        scene.add(puff);
        activeVfx.push({ mesh: puff, velocities: [], life: 0, maxLife: 0.28, type: evt.type });
      }
    };

    // Keyboard Input State Tracking
    const keysDown = new Set<string>();
    const p1Pending = { punch: false, kick: false, special: false, jump: false, up: false, leftTap: false, rightTap: false };
    const p2Pending = { punch: false, kick: false, special: false, jump: false, up: false, leftTap: false, rightTap: false };
    let lastTapTime: Record<string, number> = {};

    const onKeyDown = (e: KeyboardEvent) => {
      soundEngine.unlock();
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        e.preventDefault();
      }
      if (e.repeat) return;
      keysDown.add(code);

      const now = performance.now();
      const checkDoubleTap = (keyName: string) => {
        const prev = lastTapTime[keyName] || 0;
        lastTapTime[keyName] = now;
        return now - prev < 240;
      };

      // P1 triggers
      if (code === 'KeyJ') p1Pending.punch = true;
      if (code === 'KeyK') p1Pending.kick = true;
      if (code === 'KeyL') p1Pending.special = true;
      if (code === 'Space') p1Pending.jump = true;
      if (code === 'KeyW') p1Pending.up = true;
      if (code === 'KeyA' && checkDoubleTap('KeyA')) p1Pending.leftTap = true;
      if (code === 'KeyD' && checkDoubleTap('KeyD')) p1Pending.rightTap = true;

      // P2 triggers (Local PvP)
      if (code === 'KeyU' || code === 'Numpad1') p2Pending.punch = true;
      if (code === 'KeyI' || code === 'Numpad2') p2Pending.kick = true;
      if (code === 'KeyO' || code === 'Numpad3') p2Pending.special = true;
      if (code === 'Enter' || code === 'Numpad0') p2Pending.jump = true;
      if (code === 'ArrowUp') p2Pending.up = true;
      if (code === 'ArrowLeft' && checkDoubleTap('ArrowLeft')) p2Pending.leftTap = true;
      if (code === 'ArrowRight' && checkDoubleTap('ArrowRight')) p2Pending.rightTap = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysDown.delete(e.code);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // Main 60fps Game & Render Loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let hudTimer = 0;

    const camTargetPos = new THREE.Vector3(0, 2.2, 7.6);
    const camTargetLook = new THREE.Vector3(0, 1.15, 0);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!pausedRef.current) {
        elapsed += rawDt;

        // Read P1 keyboard + mobile touch
        const m = mobileInputRef.current;
        const p1Inp: InputState = createEmptyInput();
        p1Inp.left = keysDown.has('KeyA') || m.left;
        p1Inp.right = keysDown.has('KeyD') || m.right;
        p1Inp.up = keysDown.has('KeyW') || m.up;
        p1Inp.down = keysDown.has('KeyS') || m.down;
        p1Inp.jump = keysDown.has('Space') || m.jump;
        p1Inp.block = keysDown.has('ShiftLeft') || m.block;
        p1Inp.punch = keysDown.has('KeyJ');
        p1Inp.kick = keysDown.has('KeyK');
        p1Inp.special = keysDown.has('KeyL');

        p1Inp.punchPressed = p1Pending.punch || m.punchQueued;
        p1Inp.kickPressed = p1Pending.kick || m.kickQueued;
        p1Inp.specialPressed = p1Pending.special || m.specialQueued;
        p1Inp.jumpPressed = p1Pending.jump || m.jumpQueued;
        p1Inp.upPressed = p1Pending.up || m.upQueued;
        p1Inp.leftTap = p1Pending.leftTap;
        p1Inp.rightTap = p1Pending.rightTap;

        // Clear edge flags
        p1Pending.punch = p1Pending.kick = p1Pending.special = p1Pending.jump = p1Pending.up = p1Pending.leftTap = p1Pending.rightTap = false;
        m.punchQueued = m.kickQueued = m.specialQueued = m.jumpQueued = m.upQueued = false;

        // Read P2 input for PvP
        const p2Inp: InputState = createEmptyInput();
        p2Inp.left = keysDown.has('ArrowLeft');
        p2Inp.right = keysDown.has('ArrowRight');
        p2Inp.up = keysDown.has('ArrowUp');
        p2Inp.down = keysDown.has('ArrowDown');
        p2Inp.jump = keysDown.has('Enter') || keysDown.has('Numpad0');
        p2Inp.block = keysDown.has('ShiftRight') || keysDown.has('KeyP');
        p2Inp.punch = keysDown.has('KeyU') || keysDown.has('Numpad1');
        p2Inp.kick = keysDown.has('KeyI') || keysDown.has('Numpad2');
        p2Inp.special = keysDown.has('KeyO') || keysDown.has('Numpad3');

        p2Inp.punchPressed = p2Pending.punch;
        p2Inp.kickPressed = p2Pending.kick;
        p2Inp.specialPressed = p2Pending.special;
        p2Inp.jumpPressed = p2Pending.jump;
        p2Inp.upPressed = p2Pending.up;
        p2Inp.leftTap = p2Pending.leftTap;
        p2Inp.rightTap = p2Pending.rightTap;
        p2Pending.punch = p2Pending.kick = p2Pending.special = p2Pending.jump = p2Pending.up = p2Pending.leftTap = p2Pending.rightTap = false;

        engine.step(rawDt, p1Inp, p2Inp);

        // Drain VFX events
        while (engine.effectsQueue.length > 0) {
          const evt = engine.effectsQueue.shift()!;
          spawnVisualEffect(evt);
        }

        // Update animated stage & fighter rigs
        builtStage.update(elapsed, rawDt);
        updateFighterRigAnimation(rig1, engine.fighters[0], elapsed, rawDt);
        updateFighterRigAnimation(rig2, engine.fighters[1], elapsed, rawDt);
        arena7D.update(elapsed, [rig1, rig2]);

        // Update active 3D VFX
        for (let i = activeVfx.length - 1; i >= 0; i--) {
          const v = activeVfx[i];
          v.life += rawDt;
          const t = v.life / v.maxLife;
          if (t >= 1) {
            scene.remove(v.mesh);
            activeVfx.splice(i, 1);
            continue;
          }
          if (v.mesh instanceof THREE.Group) {
            v.mesh.children.forEach((ch, idx) => {
              const vel = v.velocities[idx];
              if (idx === v.mesh.children.length - 1) {
                // Shockwave ring
                ch.scale.setScalar(1 + t * (v.type === 'rage' ? 8.5 : 4.5));
                ((ch as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 1 - t;
              } else if (vel) {
                ch.position.addScaledVector(vel, rawDt);
                vel.y -= 9.5 * rawDt;
                ((ch as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 1 - t;
              }
            });
          } else if (v.mesh instanceof THREE.Mesh) {
            v.mesh.scale.setScalar(1 + t * 2.1);
            (v.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.8;
          }
        }

        // Cinematic Dynamic 3D Fighting Camera
        const f1 = engine.fighters[0];
        const f2 = engine.fighters[1];
        const midX = (f1.x + f2.x) * 0.5;
        const midY = Math.max(f1.y, f2.y) * 0.45 + 1.15;
        const separation = Math.abs(f1.x - f2.x);

        if (engine.rageCinematicTimer > 0 && engine.rageAttackerIndex !== null) {
          // Dramatic Rage Art close-up zoom!
          const atk = engine.fighters[engine.rageAttackerIndex];
          camTargetPos.set(atk.x - atk.facing * 2.0, 1.65, 3.8);
          camTargetLook.set(atk.x + atk.facing * 0.4, 1.25, atk.z);
        } else if (engine.phase === 'round_end' || engine.phase === 'match_end') {
          const winner = f1.hp >= f2.hp ? f1 : f2;
          const orbit = Math.sin(elapsed * 0.9) * 1.4;
          camTargetPos.set(winner.x + orbit, 1.75, 4.1);
          camTargetLook.set(winner.x, 1.2, winner.z);
        } else {
          const zoomZ = THREE.MathUtils.clamp(4.9 + separation * 0.78, 5.2, 10.6);
          camTargetPos.set(midX, 1.9 + separation * 0.08, zoomZ);
          camTargetLook.set(midX, midY, (f1.z + f2.z) * 0.5);
        }

        camera.position.lerp(camTargetPos, Math.min(1, rawDt * 7.5));
        if (cameraShake > 0.002) {
          camera.position.x += (Math.random() - 0.5) * cameraShake;
          camera.position.y += (Math.random() - 0.5) * cameraShake;
          cameraShake *= Math.pow(0.001, rawDt);
        }
        camera.lookAt(camTargetLook);

        // Sync HUD snapshot at ~30Hz
        hudTimer += rawDt;
        if (hudTimer >= 0.032) {
          hudTimer = 0;
          onHudUpdate(engine.getHudSnapshot());
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      arena7D.dispose();
      arena7DRef.current = null;
      builtStage.dispose();
      renderer.dispose();
    };
  }, [
    p1Profile,
    p2Profile,
    stage,
    mode,
    difficulty,
    p1Alt,
    p2Alt,
    resetSignal,
    engineRef,
    mobileInputRef,
    onHudUpdate,
  ]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 w-full h-full overflow-hidden bg-black ${
        sevenD ? 'seven-d-canvas' : ''
      }`}
    />
  );
};
