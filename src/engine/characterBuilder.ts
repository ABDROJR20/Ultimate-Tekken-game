import * as THREE from 'three';
import { FighterProfile } from '../types/game';

export interface FighterRig {
  root: THREE.Group;
  hips: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  shoulderL: THREE.Group;
  elbowL: THREE.Group;
  handL: THREE.Group;
  shoulderR: THREE.Group;
  elbowR: THREE.Group;
  handR: THREE.Group;
  hipL: THREE.Group;
  kneeL: THREE.Group;
  ankleL: THREE.Group;
  hipR: THREE.Group;
  kneeR: THREE.Group;
  ankleR: THREE.Group;
  capeOrScarf?: THREE.Group;
  auraMesh: THREE.Mesh;
  hitFlashMeshes: THREE.Mesh[];
}

function makeStandardMaterial(
  color: string,
  roughness = 0.55,
  metalness = 0.08,
  emissive?: string,
  emissiveIntensity = 0
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    roughness,
    metalness,
    emissive: emissive ? new THREE.Color(emissive) : new THREE.Color(0x000000),
    emissiveIntensity,
  });
}

function createLatheLimb(
  rBottom: number,
  rMid: number,
  rTop: number,
  length: number,
  material: THREE.Material,
  radialSegments = 16
): THREE.Mesh {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(rBottom * 0.85, length * 0.06),
    new THREE.Vector2(rBottom, length * 0.18),
    new THREE.Vector2(rMid, length * 0.55),
    new THREE.Vector2(rTop, length * 0.88),
    new THREE.Vector2(rTop * 0.85, length * 0.96),
    new THREE.Vector2(0.001, length),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegments);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createSculptedTorso(
  waistR: number,
  chestR: number,
  height: number,
  isFemale: boolean,
  material: THREE.Material
): THREE.Mesh {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(waistR * 0.95, height * 0.05),
    new THREE.Vector2(waistR * (isFemale ? 0.82 : 0.9), height * 0.32),
    new THREE.Vector2(chestR * 0.92, height * 0.68),
    new THREE.Vector2(chestR, height * 0.86),
    new THREE.Vector2(chestR * 0.72, height * 0.96),
    new THREE.Vector2(0.001, height),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  // Slightly flatten front-to-back for realistic human torso profile
  geo.scale(1.16, 1.0, 0.72);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createSculptedHead(profile: FighterProfile, skinMat: THREE.Material, accentMat: THREE.Material): THREE.Group {
  const app = profile.appearance;
  const headGroup = new THREE.Group();

  // Cranium + sculpted jaw (high-res sphere gently sculpted into realistic human head proportions)
  const skullGeo = new THREE.SphereGeometry(0.118, 24, 20);
  const pos = skullGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Taper lower jaw & chin
    if (y < 0) {
      const jawFactor = 1 - Math.abs(y / 0.118) * (app.gender === 'female' ? 0.38 : 0.25);
      x *= jawFactor;
      if (z > 0 && y < -0.04) {
        z *= 1.08; // slight chin protrusion
      }
      y *= 1.12;
    } else {
      y *= 1.04;
    }
    // Slight cheekbone width and temple flatness
    z *= 1.08;
    x *= app.gender === 'female' ? 0.9 : 0.96;

    pos.setXYZ(i, x, y, z);
  }
  skullGeo.computeVertexNormals();
  const skullMesh = new THREE.Mesh(skullGeo, skinMat);
  skullMesh.castShadow = true;
  skullMesh.receiveShadow = true;
  headGroup.add(skullMesh);

  // Ears
  const earGeo = new THREE.SphereGeometry(0.022, 10, 10);
  earGeo.scale(0.45, 1.15, 0.7);
  const earL = new THREE.Mesh(earGeo, skinMat);
  earL.position.set(0.105, 0.0, -0.005);
  const earR = earL.clone();
  earR.position.x = -0.105;
  headGroup.add(earL, earR);

  // Nose bridge
  const noseGeo = new THREE.ConeGeometry(0.017, 0.045, 8);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.rotation.x = Math.PI * 0.44;
  nose.position.set(0, -0.005, 0.122);
  headGroup.add(nose);

  // Eyes (Sclera + Colored Iris + Pupil + Brow)
  const scleraMat = makeStandardMaterial('#f8fafc', 0.2, 0.0);
  const irisMat = makeStandardMaterial(
    app.eyeColor,
    0.2,
    0.1,
    app.facialFeature === 'glowing_eyes' || app.facialFeature === 'cyber_optic' ? app.eyeColor : undefined,
    app.facialFeature === 'glowing_eyes' ? 1.4 : 0.25
  );
  const pupilMat = makeStandardMaterial('#09090b', 0.1, 0.0);
  const browMat = makeStandardMaterial(app.hairColor, 0.65, 0.05);

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.038, 0.018, 0.106);
    eyeGroup.rotation.y = side * 0.18;

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), scleraMat);
    sclera.scale.set(1.2, 0.72, 0.6);
    eyeGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), irisMat);
    iris.position.z = 0.0065;
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), pupilMat);
    pupil.position.z = 0.011;
    eyeGroup.add(pupil);

    // Sculpted eyebrow
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0045, 0.025, 4, 8), browMat);
    brow.rotation.z = Math.PI / 2 - side * 0.15; // determined martial expression
    brow.position.set(0, 0.02, 0.004);
    eyeGroup.add(brow);

    headGroup.add(eyeGroup);
  });

  // Mouth / Lips
  const lipColor =
    app.facialFeature === 'lipstick_fierce'
      ? '#be123c'
      : app.gender === 'female'
      ? '#c97b78'
      : '#9d6b5e';
  const lipMat = makeStandardMaterial(lipColor, 0.45, 0.05);
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.026, 4, 8), lipMat);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, -0.054, 0.109);
  headGroup.add(mouth);

  // Facial Feature Details (unique face per character)
  const hairMat = makeStandardMaterial(app.hairColor, 0.6, 0.1);
  if (app.facialFeature === 'scar') {
    const scarMat = makeStandardMaterial('#991b1b', 0.5, 0);
    const scar = new THREE.Mesh(new THREE.CapsuleGeometry(0.003, 0.045, 4, 6), scarMat);
    scar.position.set(0.045, 0.012, 0.112);
    scar.rotation.z = 0.25;
    headGroup.add(scar);
  } else if (app.facialFeature === 'mask') {
    const maskGeo = new THREE.CylinderGeometry(0.118, 0.092, 0.105, 16, 1, false, -Math.PI * 0.55, Math.PI * 1.1);
    const maskMat = makeStandardMaterial(app.primaryColor, 0.7, 0.1);
    const mask = new THREE.Mesh(maskGeo, maskMat);
    mask.position.set(0, -0.055, 0.015);
    headGroup.add(mask);
  } else if (app.facialFeature === 'goatee') {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.052, 10), hairMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, -0.095, 0.088);
    headGroup.add(beard);
  } else if (app.facialFeature === 'full_beard' || app.facialFeature === 'white_beard') {
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.125, 12), hairMat);
    beard.rotation.x = Math.PI;
    beard.scale.set(1.0, 1.0, 0.75);
    beard.position.set(0, -0.095, 0.068);
    headGroup.add(beard);
    // Mustache
    [-1, 1].forEach((side) => {
      const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.032, 4, 8), hairMat);
      stache.rotation.z = Math.PI / 2 - side * 0.22;
      stache.position.set(side * 0.024, -0.046, 0.112);
      headGroup.add(stache);
    });
  } else if (app.facialFeature === 'cyber_optic') {
    const optic = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12),
      makeStandardMaterial('#22d3ee', 0.2, 0.8, '#22d3ee', 1.6)
    );
    optic.rotation.x = Math.PI / 2;
    optic.position.set(0.04, 0.018, 0.114);
    headGroup.add(optic);
  } else if (app.facialFeature === 'visor_shades') {
    const shades = new THREE.Mesh(
      new THREE.CylinderGeometry(0.116, 0.116, 0.032, 16, 1, false, -0.85, 1.7),
      makeStandardMaterial('#09090b', 0.1, 0.9, app.accentColor, 0.45)
    );
    shades.position.set(0, 0.018, 0.016);
    headGroup.add(shades);
  } else if (app.facialFeature === 'war_paint') {
    const paintMat = makeStandardMaterial(app.accentColor, 0.4, 0.1, app.accentColor, 0.25);
    [-1, 1].forEach((side) => {
      const stripe = new THREE.Mesh(new THREE.CapsuleGeometry(0.005, 0.034, 4, 6), paintMat);
      stripe.rotation.z = Math.PI / 2;
      stripe.position.set(side * 0.056, -0.015, 0.103);
      headGroup.add(stripe);
    });
  } else if (app.facialFeature === 'molten_marks') {
    const lavaMat = makeStandardMaterial('#f97316', 0.3, 0.2, '#ea580c', 1.4);
    [-1, 1].forEach((side) => {
      const crack = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.045, 4, 6), lavaMat);
      crack.rotation.z = side * 0.5;
      crack.position.set(side * 0.055, -0.015, 0.102);
      headGroup.add(crack);
    });
  } else if (app.facialFeature === 'brow_tape') {
    const tape = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.006, 0.03, 4, 6),
      makeStandardMaterial('#f8fafc', 0.7, 0)
    );
    tape.rotation.z = Math.PI / 2 + 0.15;
    tape.position.set(-0.042, 0.036, 0.109);
    headGroup.add(tape);
  }

  // Hairstyles & Headgear (15 unique styles!)
  const style = app.hairStyle;
  if (style === 'spiky') {
    // Tekken-style dramatic spiky martial hair
    const baseCap = new THREE.Mesh(new THREE.SphereGeometry(0.121, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    baseCap.position.y = 0.008;
    headGroup.add(baseCap);
    for (let i = 0; i < 11; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.145, 7), hairMat);
      const angle = (i / 11) * Math.PI * 2;
      const tilt = i % 2 === 0 ? 0.45 : 0.75;
      spike.position.set(Math.sin(angle) * 0.055, 0.105, Math.cos(angle) * 0.055 - 0.02);
      spike.rotation.z = -Math.sin(angle) * tilt;
      spike.rotation.x = Math.cos(angle) * tilt - 0.35;
      headGroup.add(spike);
    }
  } else if (style === 'cowl' || style === 'hood') {
    const cowlMat = makeStandardMaterial(app.primaryColor, 0.65, 0.1);
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.132, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.72), cowlMat);
    hood.position.set(0, 0.01, -0.01);
    hood.rotation.x = -0.18;
    headGroup.add(hood);
    if (style === 'cowl') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.123, 0.013, 8, 20), accentMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.05;
      headGroup.add(band);
    } else {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.125, 0.14, 12), cowlMat);
      peak.rotation.x = -0.7;
      peak.position.set(0, 0.075, -0.08);
      headGroup.add(peak);
    }
  } else if (style === 'swept' || style === 'bob') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.124, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.66), hairMat);
    cap.position.set(0, 0.008, -0.008);
    headGroup.add(cap);
    const lockCount = style === 'swept' ? 6 : 4;
    for (let i = 0; i < lockCount; i++) {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, style === 'swept' ? 0.14 : 0.09, 6, 10), hairMat);
      const a = Math.PI * 0.6 + (i / (lockCount - 1)) * Math.PI * 0.8;
      lock.position.set(Math.sin(a) * 0.105, -0.03, Math.cos(a) * 0.095);
      lock.rotation.x = 0.25;
      headGroup.add(lock);
    }
  } else if (style === 'fade') {
    const fade = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.116, 0.055, 16), hairMat);
    fade.position.set(0, 0.095, -0.005);
    headGroup.add(fade);
  } else if (style === 'buns') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.122, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    cap.position.y = 0.006;
    headGroup.add(cap);
    [-1, 1].forEach((side) => {
      const bunCover = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), accentMat);
      bunCover.position.set(side * 0.105, 0.095, -0.02);
      headGroup.add(bunCover);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.11, 6), accentMat);
      pin.rotation.z = side * 0.6;
      pin.position.set(side * 0.115, 0.105, -0.02);
      headGroup.add(pin);
    });
  } else if (style === 'visor') {
    const helmetMat = makeStandardMaterial(app.primaryColor, 0.25, 0.85);
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.128, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64), helmetMat);
    helm.position.y = 0.006;
    headGroup.add(helm);
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.126, 0.126, 0.042, 18, 1, false, -1.0, 2.0),
      makeStandardMaterial(app.accentColor, 0.15, 0.9, app.accentColor, 1.3)
    );
    visor.position.set(0, 0.025, 0.008);
    headGroup.add(visor);
  } else if (style === 'turban') {
    const clothMat = makeStandardMaterial(app.primaryColor, 0.72, 0.05);
    for (let i = 0; i < 3; i++) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.116 - i * 0.008, 0.032, 10, 20), clothMat);
      wrap.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.14 : -0.12);
      wrap.position.y = 0.065 + i * 0.025;
      headGroup.add(wrap);
    }
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.022), accentMat);
    jewel.position.set(0, 0.09, 0.128);
    headGroup.add(jewel);
  } else if (style === 'braids') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.123, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    cap.position.y = 0.006;
    headGroup.add(cap);
    [-1, 1].forEach((side) => {
      const braid = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.22, 6, 8), hairMat);
      braid.position.set(side * 0.095, -0.075, 0.025);
      braid.rotation.z = side * 0.12;
      headGroup.add(braid);
    });
    const circlet = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.009, 8, 20), accentMat);
    circlet.rotation.x = Math.PI / 2;
    circlet.position.y = 0.052;
    headGroup.add(circlet);
  } else if (style === 'dreads') {
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 1.4 + Math.PI * 0.3;
      const dread = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.18, 5, 8), hairMat);
      dread.position.set(Math.sin(angle) * 0.105, 0.01, Math.cos(angle) * 0.105);
      dread.rotation.z = -Math.sin(angle) * 0.32;
      dread.rotation.x = Math.cos(angle) * 0.32;
      headGroup.add(dread);
    }
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.123, 0.012, 8, 20), accentMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.048;
    headGroup.add(band);
  } else if (style === 'topknot') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.121, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    cap.position.y = 0.006;
    headGroup.add(cap);
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), hairMat);
    knot.position.set(0, 0.145, -0.02);
    headGroup.add(knot);
  } else if (style === 'horns') {
    const hornMat = makeStandardMaterial('#1c1917', 0.35, 0.6, app.accentColor, 0.45);
    [-1, 1].forEach((side) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.15, 8), hornMat);
      horn.position.set(side * 0.085, 0.12, 0.02);
      horn.rotation.z = -side * 0.45;
      horn.rotation.x = 0.35;
      headGroup.add(horn);
    });
  } else if (style === 'headband') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.122, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    cap.position.y = 0.008;
    headGroup.add(cap);
    const mongkhon = new THREE.Mesh(new THREE.TorusGeometry(0.123, 0.015, 8, 20), accentMat);
    mongkhon.rotation.x = Math.PI / 2 - 0.1;
    mongkhon.position.y = 0.056;
    headGroup.add(mongkhon);
  } else if (style === 'laurel') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.122, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    cap.position.y = 0.008;
    headGroup.add(cap);
    const crown = new THREE.Mesh(
      new THREE.TorusGeometry(0.125, 0.012, 8, 22),
      makeStandardMaterial('#facc15', 0.2, 0.9, '#f59e0b', 0.25)
    );
    crown.rotation.x = Math.PI / 2 - 0.12;
    crown.position.y = 0.06;
    headGroup.add(crown);
  }

  return headGroup;
}

export function buildFighterRig(profile: FighterProfile, useAltColors = false): FighterRig {
  const app = profile.appearance;
  const primaryCol = useAltColors ? app.altPrimaryColor : app.primaryColor;
  const secondaryCol = app.secondaryColor;
  const accentCol = useAltColors ? app.altAccentColor : app.accentColor;

  const isBareChest =
    app.costumeStyle === 'capoeira_shorts' || app.costumeStyle === 'muay_thai';
  const isOpenChest =
    app.costumeStyle === 'karate_gi' ||
    app.costumeStyle === 'brawler_vest' ||
    app.costumeStyle === 'desert_nomad';

  const skinMat = makeStandardMaterial(app.skinTone, 0.58, 0.04);
  const primaryMat = makeStandardMaterial(
    primaryCol,
    app.costumeStyle === 'cyber_armor' || app.costumeStyle === 'magma_armor' ? 0.28 : 0.62,
    app.costumeStyle === 'cyber_armor' || app.costumeStyle === 'valkyrie' ? 0.72 : 0.12
  );
  const secondaryMat = makeStandardMaterial(secondaryCol, 0.5, 0.25);
  const accentMat = makeStandardMaterial(
    accentCol,
    0.3,
    0.55,
    accentCol,
    app.costumeStyle === 'cyber_armor' ||
      app.costumeStyle === 'magma_armor' ||
      app.costumeStyle === 'void_cloak'
      ? 0.55
      : 0.12
  );

  const hitFlashMeshes: THREE.Mesh[] = [];
  const registerFlash = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat && mat.emissive && !mat.userData.baseEmissiveSaved) {
          mat.userData.baseEmissive = mat.emissive.clone();
          mat.userData.baseEmissiveIntensity = mat.emissiveIntensity;
          mat.userData.baseEmissiveSaved = true;
        }
        hitFlashMeshes.push(mesh);
      }
    });
  };

  const root = new THREE.Group();
  root.scale.setScalar(app.heightScale);

  // Hips / Pelvis
  const hips = new THREE.Group();
  hips.position.set(0, 0.96, 0);
  root.add(hips);

  const pelvisMesh = createLatheLimb(
    0.135 * app.waistScale,
    0.155 * app.waistScale,
    0.145 * app.waistScale,
    0.2,
    primaryMat,
    18
  );
  pelvisMesh.scale.set(1.12, 1.0, 0.76);
  pelvisMesh.position.y = -0.09;
  hips.add(pelvisMesh);

  // Belt / Waist Sash
  if (app.hasBelt) {
    const beltMat =
      app.costumeStyle === 'brawler_vest'
        ? makeStandardMaterial('#facc15', 0.25, 0.85)
        : accentMat;
    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(0.155 * app.waistScale, 0.022, 10, 22),
      beltMat
    );
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.14, 0.78, 1);
    belt.position.y = 0.06;
    hips.add(belt);
  }

  // Spine & Chest
  const spine = new THREE.Group();
  spine.position.set(0, 0.08, 0);
  hips.add(spine);

  const abdomenMesh = createLatheLimb(
    0.135 * app.waistScale,
    0.142 * app.waistScale,
    0.158 * app.chestScale,
    0.24,
    isBareChest || isOpenChest ? skinMat : primaryMat,
    18
  );
  abdomenMesh.scale.set(1.14, 1.0, 0.74);
  spine.add(abdomenMesh);

  const chest = new THREE.Group();
  chest.position.set(0, 0.22, 0);
  spine.add(chest);

  const chestMesh = createSculptedTorso(
    0.15 * app.waistScale,
    0.195 * app.chestScale,
    0.32,
    app.gender === 'female',
    isBareChest || app.costumeStyle === 'karate_gi' ? skinMat : primaryMat
  );
  chest.add(chestMesh);

  // Costume Torso Overlays (Open Gi lapels, Vest, Cyber Core, Valkyrie Armor, Spartan Breastplate)
  if (isOpenChest) {
    [-1, 1].forEach((side) => {
      const lapel = createLatheLimb(0.055, 0.078, 0.088, 0.34, primaryMat, 10);
      lapel.scale.set(1.1, 1, 0.45);
      lapel.position.set(side * 0.11 * app.chestScale, -0.02, 0.055);
      lapel.rotation.z = -side * 0.12;
      chest.add(lapel);
    });
  } else if (app.costumeStyle === 'cyber_armor' || app.costumeStyle === 'magma_armor') {
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.048), accentMat);
    core.position.set(0, 0.19, 0.145 * app.chestScale);
    chest.add(core);
  } else if (app.costumeStyle === 'valkyrie' || app.costumeStyle === 'spartan_cape') {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 * app.chestScale, 0.14 * app.waistScale, 0.25, 16),
      secondaryMat
    );
    plate.scale.set(1.15, 1, 0.78);
    plate.position.y = 0.15;
    chest.add(plate);
  } else if (app.costumeStyle === 'frost_suit') {
    const furCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.145 * app.chestScale, 0.036, 10, 20),
      secondaryMat
    );
    furCollar.rotation.x = Math.PI / 2;
    furCollar.position.set(0, 0.31, 0);
    chest.add(furCollar);
  } else if (app.costumeStyle === 'trench_coat' || app.costumeStyle === 'qipao') {
    // Flared lower coat / tunic skirt panels
    [-1, 1].forEach((side) => {
      const flap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.19, 0.48, 12, 1, true, side > 0 ? -0.4 : 2.1, 1.3),
        primaryMat
      );
      flap.position.set(0, -0.24, 0);
      hips.add(flap);
    });
  }

  // Flowing Cape or Shinobi Scarf
  let capeOrScarf: THREE.Group | undefined;
  if (app.hasCapeOrScarf) {
    capeOrScarf = new THREE.Group();
    capeOrScarf.position.set(0, 0.3, -0.12);
    const clothMat =
      app.costumeStyle === 'shinobi'
        ? makeStandardMaterial(accentCol, 0.75, 0.05)
        : makeStandardMaterial(secondaryCol, 0.72, 0.08);
    const width = app.costumeStyle === 'shinobi' ? 0.11 : 0.38;
    const len = app.costumeStyle === 'shinobi' ? 0.65 : 0.88;
    const capeGeo = new THREE.PlaneGeometry(width, len, 4, 8);
    capeGeo.translate(0, -len / 2, 0);
    const capeMesh = new THREE.Mesh(capeGeo, clothMat);
    capeMesh.material.side = THREE.DoubleSide;
    capeMesh.rotation.x = 0.16;
    capeMesh.castShadow = true;
    capeOrScarf.add(capeMesh);
    chest.add(capeOrScarf);
  }

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.31, 0);
  chest.add(neck);

  const neckMesh = createLatheLimb(0.062, 0.056, 0.054, 0.12, skinMat, 12);
  neck.add(neckMesh);

  const head = createSculptedHead(profile, skinMat, accentMat);
  head.position.set(0, 0.185, 0.01);
  neck.add(head);

  // Helper to build symmetrical arms
  const buildArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.23 * app.shoulderScale, 0.27, 0);
    chest.add(shoulder);

    const sleeveOrSkin =
      isBareChest ||
      app.costumeStyle === 'brawler_vest' ||
      app.costumeStyle === 'karate_gi' ||
      app.costumeStyle === 'qipao'
        ? skinMat
        : primaryMat;

    // Deltoid muscle sphere
    const deltoid = new THREE.Mesh(
      new THREE.SphereGeometry(0.068 * app.limbScale, 14, 12),
      app.costumeStyle === 'valkyrie' || app.costumeStyle === 'cyber_armor' || app.costumeStyle === 'magma_armor'
        ? secondaryMat
        : sleeveOrSkin
    );
    deltoid.scale.set(1.0, 1.1, 1.0);
    deltoid.castShadow = true;
    shoulder.add(deltoid);

    // Upper Arm (downward from shoulder)
    const upperArm = createLatheLimb(
      0.048 * app.limbScale,
      0.056 * app.limbScale,
      0.06 * app.limbScale,
      0.29,
      sleeveOrSkin,
      14
    );
    upperArm.position.y = -0.29;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.29, 0);
    shoulder.add(elbow);

    // Forearm & Gauntlet/Wraps
    const forearmMat = app.hasGauntlets ? secondaryMat : skinMat;
    const forearm = createLatheLimb(
      0.036 * app.limbScale,
      0.049 * app.limbScale,
      0.046 * app.limbScale,
      0.27,
      forearmMat,
      14
    );
    forearm.position.y = -0.27;
    elbow.add(forearm);

    const hand = new THREE.Group();
    hand.position.set(0, -0.28, 0);
    elbow.add(hand);

    const fistMat = app.hasGauntlets || app.costumeStyle === 'muay_thai' ? accentMat : skinMat;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.048 * app.limbScale, 12, 10), fistMat);
    fist.scale.set(0.85, 1.15, 0.95);
    fist.castShadow = true;
    hand.add(fist);

    return { shoulder, elbow, hand };
  };

  const armL = buildArm(1);
  const armR = buildArm(-1);

  // Helper to build symmetrical legs
  const buildLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.115 * app.waistScale, -0.05, 0);
    hips.add(hip);

    const pantsMat =
      app.costumeStyle === 'muay_thai' || app.costumeStyle === 'capoeira_shorts'
        ? skinMat
        : primaryMat;

    // Shorts overlay for Muay Thai / Capoeira
    if (app.costumeStyle === 'muay_thai' || app.costumeStyle === 'capoeira_shorts') {
      const shortsLeg = createLatheLimb(
        0.088 * app.limbScale,
        0.095 * app.limbScale,
        0.092 * app.limbScale,
        0.2,
        primaryMat,
        14
      );
      shortsLeg.position.y = -0.2;
      hip.add(shortsLeg);
    }

    const thigh = createLatheLimb(
      0.068 * app.limbScale,
      0.086 * app.limbScale,
      0.092 * app.limbScale,
      0.43,
      pantsMat,
      16
    );
    thigh.position.y = -0.43;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.062 * app.limbScale, 12, 10),
      app.costumeStyle === 'cyber_armor' || app.costumeStyle === 'magma_armor'
        ? secondaryMat
        : pantsMat
    );
    knee.add(kneeCap);

    const shinMat =
      app.costumeStyle === 'karate_gi' || app.costumeStyle === 'monk_robe'
        ? primaryMat
        : app.costumeStyle === 'muay_thai' || app.costumeStyle === 'capoeira_shorts'
        ? skinMat
        : secondaryMat;

    const shin = createLatheLimb(
      0.044 * app.limbScale,
      0.062 * app.limbScale,
      0.058 * app.limbScale,
      0.42,
      shinMat,
      16
    );
    shin.position.y = -0.42;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.42, 0);
    knee.add(ankle);

    const footMat =
      app.costumeStyle === 'karate_gi' || app.costumeStyle === 'muay_thai'
        ? skinMat
        : secondaryMat;
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.115, 6, 10), footMat);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -0.025, 0.055);
    foot.castShadow = true;
    ankle.add(foot);

    return { hip, knee, ankle };
  };

  const legL = buildLeg(1);
  const legR = buildLeg(-1);

  // Subtle floor aura ring for special / rage state
  const auraGeo = new THREE.RingGeometry(0.45, 0.62, 32);
  auraGeo.rotateX(-Math.PI / 2);
  const auraMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentCol),
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
  });
  const auraMesh = new THREE.Mesh(auraGeo, auraMat);
  auraMesh.position.y = 0.03;
  root.add(auraMesh);

  registerFlash(hips);

  return {
    root,
    hips,
    spine,
    chest,
    neck,
    head,
    shoulderL: armL.shoulder,
    elbowL: armL.elbow,
    handL: armL.hand,
    shoulderR: armR.shoulder,
    elbowR: armR.elbow,
    handR: armR.hand,
    hipL: legL.hip,
    kneeL: legL.knee,
    ankleL: legL.ankle,
    hipR: legR.hip,
    kneeR: legR.knee,
    ankleR: legR.ankle,
    capeOrScarf,
    auraMesh,
    hitFlashMeshes,
  };
}
