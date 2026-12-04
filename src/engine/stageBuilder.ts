import * as THREE from 'three';
import { StageConfig } from '../types/game';

export interface BuiltStage {
  group: THREE.Group;
  update: (time: number, dt: number) => void;
  dispose: () => void;
}

function createGradientSky(topColor: string, bottomColor: string): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.65, bottomColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const skyGeo = new THREE.SphereGeometry(85, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
  return new THREE.Mesh(skyGeo, skyMat);
}

function createProceduralArenaFloorTexture(stage: StageConfig): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = stage.floorPrimary;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle stone/metal tile grid
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Center ring / medallion
  ctx.strokeStyle = stage.floorSecondary;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(256, 256, 175, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = stage.accentGlow;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 120, 0, Math.PI * 2);
  ctx.stroke();

  if (stage.id === 'tokyo') {
    // Helipad 'H' and warning stripes
    ctx.fillStyle = 'rgba(6, 182, 212, 0.28)';
    ctx.fillRect(190, 170, 26, 172);
    ctx.fillRect(296, 170, 26, 172);
    ctx.fillRect(190, 244, 132, 24);
  } else if (stage.id === 'volcano') {
    // Glowing lava cracks
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(a) * 60, 256 + Math.sin(a) * 60);
      ctx.lineTo(256 + Math.cos(a + 0.15) * 230, 256 + Math.sin(a + 0.15) * 230);
      ctx.stroke();
    }
  } else if (stage.id === 'ice') {
    // Ice fracture lines
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256, 256);
      ctx.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildStageScene(stage: StageConfig, scene: THREE.Scene): BuiltStage {
  const group = new THREE.Group();
  scene.add(group);

  scene.fog = new THREE.FogExp2(stage.fogColor, stage.fogDensity);

  // Sky Dome
  const sky = createGradientSky(stage.skyTop, stage.skyBottom);
  group.add(sky);

  // Lights
  const hemiLight = new THREE.HemisphereLight(stage.keyLightColor, stage.ambientColor, stage.ambientIntensity);
  group.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(stage.keyLightColor, stage.keyLightIntensity);
  keyLight.position.set(6, 12, 9);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 40;
  keyLight.shadow.camera.left = -10;
  keyLight.shadow.camera.right = 10;
  keyLight.shadow.camera.top = 10;
  keyLight.shadow.camera.bottom = -10;
  keyLight.shadow.bias = -0.0005;
  group.add(keyLight);

  const rimLight = new THREE.DirectionalLight(stage.rimLightColor, 1.45);
  rimLight.position.set(-7, 6, -8);
  group.add(rimLight);

  // Main Arena Deck
  const floorTex = createProceduralArenaFloorTexture(stage);
  const deckGeo = new THREE.CylinderGeometry(11.5, 12.2, 0.7, 32);
  const deckMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: stage.id === 'tokyo' || stage.id === 'ice' ? 0.22 : 0.72,
    metalness: stage.id === 'tokyo' ? 0.35 : stage.id === 'ice' ? 0.25 : 0.08,
  });
  const deck = new THREE.Mesh(deckGeo, deckMat);
  deck.position.y = -0.35;
  deck.receiveShadow = true;
  group.add(deck);

  // Glowing Ring Rim
  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(11.55, 0.09, 10, 64),
    new THREE.MeshBasicMaterial({ color: stage.accentGlow })
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.02;
  group.add(rimRing);

  const animatedObjects: Array<(t: number) => void> = [];

  // Stage-specific props & atmosphere
  if (stage.id === 'tokyo') {
    // Skyscraper city skyline & neon billboards
    const bldgMat = new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.35, metalness: 0.7 });
    const neonColors = ['#06b6d4', '#ec4899', '#8b5cf6', '#f43f5e', '#22d3ee'];
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const dist = 19 + (i % 3) * 6;
      const h = 12 + (i % 5) * 6;
      const w = 3.2 + (i % 2) * 1.4;
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), bldgMat);
      bldg.position.set(Math.cos(angle) * dist, h / 2 - 8, Math.sin(angle) * dist);
      group.add(bldg);

      // Glowing neon window strips
      const stripCol = neonColors[i % neonColors.length];
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.78, 0.35, w + 0.06),
        new THREE.MeshBasicMaterial({ color: stripCol })
      );
      strip.position.set(bldg.position.x, bldg.position.y + h * 0.25, bldg.position.z);
      group.add(strip);

      if (i % 3 === 0) {
        const sign = new THREE.Mesh(
          new THREE.PlaneGeometry(2.8, 1.5),
          new THREE.MeshBasicMaterial({ color: stripCol, side: THREE.DoubleSide })
        );
        sign.position.set(Math.cos(angle) * (dist - 2.3), 4 + (i % 3) * 1.5, Math.sin(angle) * (dist - 2.3));
        sign.lookAt(0, sign.position.y, 0);
        group.add(sign);
        animatedObjects.push((t) => {
          sign.position.y += Math.sin(t * 2 + i) * 0.002;
        });
      }
    }
    // Rooftop perimeter corner neon bollards
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bollard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.14, 1.1, 10),
        new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.8, roughness: 0.2 })
      );
      bollard.position.set(Math.cos(a) * 10.7, 0.55, Math.sin(a) * 10.7);
      group.add(bollard);
      const topGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 10, 10),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#06b6d4' : '#ec4899' })
      );
      topGlow.position.set(bollard.position.x, 1.15, bollard.position.z);
      group.add(topGlow);
    }
  } else if (stage.id === 'temple') {
    // Red pagoda pillars, swaying lanterns, pagoda roof silhouettes
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.45, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.3, metalness: 0.8 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: '#fbbf24' });

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      if (Math.sin(a) > 0.65) continue; // Keep camera sightline unobstructed
      const px = Math.cos(a) * 10.4;
      const pz = Math.sin(a) * 10.4;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 6.5, 14), pillarMat);
      pillar.position.set(px, 3.25, pz);
      pillar.castShadow = true;
      group.add(pillar);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.6, 0.45, 14), goldMat);
      base.position.set(px, 0.22, pz);
      group.add(base);

      // Hanging glowing paper lantern
      const lanternGroup = new THREE.Group();
      lanternGroup.position.set(px * 0.88, 4.4, pz * 0.88);
      const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), lanternMat);
      lantern.scale.set(1, 1.25, 1);
      lanternGroup.add(lantern);
      group.add(lanternGroup);
      animatedObjects.push((t) => {
        lanternGroup.rotation.z = Math.sin(t * 1.8 + i) * 0.08;
      });
    }

    // Back Pagoda Shrine
    const roof1 = new THREE.Mesh(new THREE.ConeGeometry(6.5, 2.2, 4), pillarMat);
    roof1.rotation.y = Math.PI / 4;
    roof1.position.set(0, 6.2, -14);
    group.add(roof1);
    const roof2 = new THREE.Mesh(new THREE.ConeGeometry(4.8, 1.8, 4), goldMat);
    roof2.rotation.y = Math.PI / 4;
    roof2.position.set(0, 8.2, -14);
    group.add(roof2);
  } else if (stage.id === 'desert') {
    // Sandstone arena, obelisks, pyramids, golden sand floor surrounding
    const sandPlane = new THREE.Mesh(
      new THREE.CircleGeometry(65, 32),
      new THREE.MeshStandardMaterial({ color: '#c28549', roughness: 0.95 })
    );
    sandPlane.rotation.x = -Math.PI / 2;
    sandPlane.position.y = -0.65;
    group.add(sandPlane);

    const stoneMat = new THREE.MeshStandardMaterial({ color: '#b47b48', roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.25, metalness: 0.8 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      if (Math.sin(a) > 0.6) continue;
      const ox = Math.cos(a) * 11.2;
      const oz = Math.sin(a) * 11.2;
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 6.5, 4), stoneMat);
      obelisk.position.set(ox, 3.25, oz);
      obelisk.castShadow = true;
      group.add(obelisk);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.9, 4), goldMat);
      tip.position.set(ox, 6.95, oz);
      group.add(tip);
    }

    // Distant Pyramids
    [-18, 22].forEach((px, idx) => {
      const pyr = new THREE.Mesh(new THREE.ConeGeometry(12 + idx * 3, 14 + idx * 4, 4), stoneMat);
      pyr.rotation.y = Math.PI / 4;
      pyr.position.set(px, 6, -34);
      group.add(pyr);
    });
  } else if (stage.id === 'ice') {
    // Glacial spires, icy terrain, northern lights aurora ribbons
    const iceMat = new THREE.MeshStandardMaterial({
      color: '#bae6fd',
      roughness: 0.15,
      metalness: 0.25,
      transparent: true,
      opacity: 0.9,
    });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      if (Math.sin(a) > 0.65) continue;
      const dist = 13 + (i % 3) * 4;
      const h = 4.5 + (i % 4) * 3.2;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.4 + (i % 2) * 0.7, h, 5), iceMat);
      spire.position.set(Math.cos(a) * dist, h / 2 - 0.8, Math.sin(a) * dist);
      spire.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
      group.add(spire);
    }
    // Aurora ribbon
    const auroraGeo = new THREE.PlaneGeometry(46, 8, 24, 2);
    const auroraMat = new THREE.MeshBasicMaterial({
      color: '#2dd4bf',
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const aurora = new THREE.Mesh(auroraGeo, auroraMat);
    aurora.position.set(0, 14, -26);
    group.add(aurora);
    animatedObjects.push((t) => {
      aurora.position.y = 14 + Math.sin(t * 0.7) * 0.8;
      auroraMat.opacity = 0.22 + Math.sin(t * 1.1) * 0.08;
    });
  } else if (stage.id === 'volcano') {
    // Molten lava sea below platform + jagged basalt pillars + lava light
    const lavaMat = new THREE.MeshBasicMaterial({ color: '#ea580c' });
    const lavaSea = new THREE.Mesh(new THREE.CircleGeometry(70, 32), lavaMat);
    lavaSea.rotation.x = -Math.PI / 2;
    lavaSea.position.y = -1.2;
    group.add(lavaSea);

    const lavaUnderLight = new THREE.PointLight('#f97316', 4.5, 24);
    lavaUnderLight.position.set(0, 1.5, -4);
    group.add(lavaUnderLight);

    const rockMat = new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.92 });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      if (Math.sin(a) > 0.65) continue;
      const dist = 13.5 + (i % 3) * 3;
      const h = 3.5 + (i % 4) * 2.5;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + (i % 2) * 0.6, 0), rockMat);
      rock.scale.set(1, h / 2, 1);
      rock.position.set(Math.cos(a) * dist, h / 2 - 1.2, Math.sin(a) * dist);
      group.add(rock);
    }

    // Distant Volcano Cone
    const volcano = new THREE.Mesh(new THREE.ConeGeometry(16, 15, 10), rockMat);
    volcano.position.set(0, 6, -34);
    group.add(volcano);
    const craterGlow = new THREE.Mesh(new THREE.SphereGeometry(3.2, 12, 10), lavaMat);
    craterGlow.position.set(0, 12.6, -34);
    group.add(craterGlow);

    animatedObjects.push((t) => {
      lavaUnderLight.intensity = 4.0 + Math.sin(t * 3.8) * 1.1;
    });
  }

  // Atmospheric Stage Particle System (Rain / Sakura / Sand / Snow / Embers)
  const pCount = 260;
  const pGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(pCount * 3);
  const speeds = new Float32Array(pCount);

  for (let i = 0; i < pCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 26;
    positions[i * 3 + 1] = Math.random() * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    speeds[i] = 0.6 + Math.random() * 1.4;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const pColors: Record<StageConfig['id'], string> = {
    tokyo: '#67e8f9',
    temple: '#fda4af',
    desert: '#fcd34d',
    ice: '#ffffff',
    volcano: '#fb923c',
  };

  const pMat = new THREE.PointsMaterial({
    color: pColors[stage.id],
    size: stage.id === 'tokyo' ? 0.08 : 0.14,
    transparent: true,
    opacity: stage.id === 'volcano' ? 0.85 : 0.72,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  const update = (time: number, dt: number) => {
    for (const fn of animatedObjects) fn(time);

    const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pCount; i++) {
      let x = posAttr.getX(i);
      let y = posAttr.getY(i);
      let z = posAttr.getZ(i);

      if (stage.id === 'volcano') {
        // Rising embers
        y += dt * 2.2 * speeds[i];
        x += Math.sin(time * 2 + i) * dt * 0.6;
        if (y > 12) {
          y = 0;
          x = (Math.random() - 0.5) * 24;
        }
      } else if (stage.id === 'tokyo') {
        // Fast slanted neon rain
        y -= dt * 11 * speeds[i];
        x -= dt * 1.2;
        if (y < 0) {
          y = 12;
          x = (Math.random() - 0.5) * 26;
        }
      } else if (stage.id === 'desert') {
        // Sweeping sand motes
        x += dt * 4.5 * speeds[i];
        y += Math.sin(time * 1.5 + i) * dt * 0.4;
        if (x > 13) x = -13;
      } else {
        // Cherry blossoms (temple) or Snow (ice)
        y -= dt * (stage.id === 'temple' ? 1.4 : 2.1) * speeds[i];
        x += Math.sin(time * 1.4 + i) * dt * 0.8;
        if (y < 0) {
          y = 12;
          x = (Math.random() - 0.5) * 24;
          z = (Math.random() - 0.5) * 18;
        }
      }
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  };

  const dispose = () => {
    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    floorTex.dispose();
    scene.remove(group);
  };

  return { group, update, dispose };
}
