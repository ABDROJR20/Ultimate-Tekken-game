import * as THREE from 'three';
import { FighterRig } from './characterBuilder';

/** Copy an animated rig's local transforms onto a cloned hierarchy (used for "time echo" ghosts). */
export function syncObjectHierarchy(source: THREE.Object3D, target: THREE.Object3D): void {
  target.position.copy(source.position);
  target.quaternion.copy(source.quaternion);
  target.scale.copy(source.scale);
  target.visible = source.visible;

  const count = Math.min(source.children.length, target.children.length);
  for (let i = 0; i < count; i++) {
    syncObjectHierarchy(source.children[i], target.children[i]);
  }
}

export interface Arena7DLayer {
  setEnabled(enabled: boolean): void;
  update(elapsed: number, rigs: readonly [FighterRig, FighterRig]): void;
  dispose(): void;
}

/**
 * Adds the "7D" dimension layers to an arena: rotating hyper-frames, expanding
 * phase rings, drifting shards and two chromatic time-echo copies per fighter.
 */
export function createArena7DLayer(
  scene: THREE.Scene,
  rigs: readonly [FighterRig, FighterRig]
): Arena7DLayer {
  const group = new THREE.Group();
  group.name = '7D-hyper-layer';
  group.visible = false;
  scene.add(group);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const cyan = '#22d3ee';
  const magenta = '#f472b6';
  const gold = '#fbbf24';

  const wireMat = (color: string, opacity: number, wireframe = true) => {
    const mat = new THREE.MeshBasicMaterial({
      color,
      wireframe,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    materials.push(mat);
    return mat;
  };

  // Nested rotating hyper-frames surrounding the arena.
  const frames: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.BoxGeometry(10.5 + i * 1.1, 4.6 + i * 0.7, 5.6 + i * 0.8);
    geometries.push(geo);
    const frame = new THREE.Mesh(geo, wireMat(i === 1 ? magenta : i === 2 ? gold : cyan, 0.22 - i * 0.045));
    frame.position.y = 1.9;
    group.add(frame);
    frames.push(frame);
  }

  // Phase rings pulsing out across the floor plane.
  const ringGeo = new THREE.TorusGeometry(1, 0.012, 6, 72);
  geometries.push(ringGeo);
  const rings = Array.from({ length: 4 }, (_, i) => {
    const ring = new THREE.Mesh(ringGeo, wireMat(i % 2 ? magenta : cyan, 0.3, false));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.025 + i * 0.006;
    group.add(ring);
    return ring;
  });

  // Drifting extra-dimensional shards.
  const shardGeo = new THREE.OctahedronGeometry(0.09, 0);
  geometries.push(shardGeo);
  const shardMats = [wireMat(cyan, 0.5), wireMat(magenta, 0.5), wireMat(gold, 0.45)];
  const shardSeeds = Array.from({ length: 30 }, (_, i) => ({
    angle: (i / 30) * Math.PI * 2,
    radius: 2.4 + (i % 5) * 1.15,
    y: 0.4 + ((i * 7) % 11) * 0.32,
    speed: 0.12 + (i % 4) * 0.045,
    phase: i * 0.7,
  }));
  const shards = shardSeeds.map((_, i) => {
    const shard = new THREE.Mesh(shardGeo, shardMats[i % shardMats.length]);
    group.add(shard);
    return shard;
  });

  // Chromatic time echoes: cloned rigs that lag the fighters through "other dimensions".
  const echoes: Array<{
    root: THREE.Group;
    material: THREE.MeshBasicMaterial;
    offsetX: number;
    offsetZ: number;
    phase: number;
    baseOpacity: number;
  }> = [];

  rigs.forEach((rig, fighterIndex) => {
    for (let echoIndex = 0; echoIndex < 2; echoIndex++) {
      const root = rig.root.clone(true) as THREE.Group;
      const baseOpacity = echoIndex === 0 ? 0.15 : 0.09;
      const material = new THREE.MeshBasicMaterial({
        color: fighterIndex === 0 ? cyan : magenta,
        transparent: true,
        opacity: baseOpacity,
        wireframe: echoIndex === 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      materials.push(material);
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.material = material;
          mesh.castShadow = false;
          mesh.receiveShadow = false;
        }
      });
      group.add(root);
      echoes.push({
        root,
        material,
        offsetX: (fighterIndex === 0 ? -1 : 1) * (echoIndex === 0 ? 0.16 : -0.13),
        offsetZ: (echoIndex === 0 ? 1 : -1) * 0.34,
        phase: fighterIndex * 1.3 + echoIndex * Math.PI,
        baseOpacity,
      });
    }
  });

  let enabled = false;

  return {
    setEnabled(next: boolean) {
      enabled = next;
      group.visible = next;
    },
    update(elapsed: number, currentRigs: readonly [FighterRig, FighterRig]) {
      if (!enabled) return;

      frames.forEach((frame, i) => {
        frame.rotation.x = elapsed * (0.11 + i * 0.045) + i * 0.7;
        frame.rotation.y = elapsed * (0.17 - i * 0.035) + i;
        frame.rotation.z = Math.sin(elapsed * 0.34 + i) * 0.1;
      });

      rings.forEach((ring, i) => {
        const cycle = ((elapsed * 0.28 + i / rings.length) % 1 + 1) % 1;
        ring.scale.setScalar(0.85 + cycle * 4.2);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.28;
      });

      shards.forEach((shard, i) => {
        const seed = shardSeeds[i];
        const angle = seed.angle + elapsed * seed.speed;
        shard.position.set(
          Math.cos(angle) * seed.radius,
          seed.y + Math.sin(elapsed * 1.4 + seed.phase) * 0.4,
          Math.sin(angle) * seed.radius * 0.55 - 0.6
        );
        shard.rotation.set(elapsed * 0.8 + seed.phase, elapsed * 1.1, elapsed * 0.5);
      });

      echoes.forEach((echo, i) => {
        const source = i < 2 ? currentRigs[0].root : currentRigs[1].root;
        syncObjectHierarchy(source, echo.root);
        echo.root.position.x += echo.offsetX * (1 + Math.sin(elapsed * 2.4 + echo.phase) * 0.35);
        echo.root.position.z += echo.offsetZ * (1 + Math.cos(elapsed * 1.8 + echo.phase) * 0.3);
        echo.root.rotation.y += Math.sin(elapsed * 1.6 + echo.phase) * 0.035;
        echo.material.opacity = echo.baseOpacity * (0.75 + 0.25 * Math.sin(elapsed * 3 + echo.phase));
      });
    },
    dispose() {
      scene.remove(group);
      geometries.forEach((geo) => geo.dispose());
      materials.forEach((mat) => mat.dispose());
    },
  };
}
