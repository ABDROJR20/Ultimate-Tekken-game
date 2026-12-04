import * as THREE from 'three';
import { FighterRig } from './characterBuilder';
import { FighterActionState, FighterRuntime } from '../types/game';

interface PoseAngles {
  hipsY: number;
  hipsRotX: number;
  hipsRotY: number;
  hipsRotZ: number;
  spineRotX: number;
  spineRotY: number;
  chestRotX: number;
  chestRotY: number;
  headRotX: number;
  headRotY: number;
  shLX: number;
  shLY: number;
  shLZ: number;
  elLX: number;
  shRX: number;
  shRY: number;
  shRZ: number;
  elRX: number;
  hipLX: number;
  hipLY: number;
  hipLZ: number;
  knLX: number;
  hipRX: number;
  hipRY: number;
  hipRZ: number;
  knRX: number;
}

const DEFAULT_POSE: PoseAngles = {
  hipsY: 0.96,
  hipsRotX: 0,
  hipsRotY: 0.35,
  hipsRotZ: 0,
  spineRotX: 0.08,
  spineRotY: -0.15,
  chestRotX: 0.06,
  chestRotY: -0.1,
  headRotX: -0.06,
  headRotY: 0.15,
  shLX: -0.85,
  shLY: 0.25,
  shLZ: 0.22,
  elLX: -1.35,
  shRX: -1.05,
  shRY: -0.35,
  shRZ: -0.22,
  elRX: -1.45,
  hipLX: -0.26,
  hipLY: 0.08,
  hipLZ: 0.08,
  knLX: 0.42,
  hipRX: 0.28,
  hipRY: -0.1,
  hipRZ: -0.08,
  knRX: 0.36,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getTargetPose(fighter: FighterRuntime, elapsedTime: number): PoseAngles {
  const pose: PoseAngles = { ...DEFAULT_POSE };
  const action: FighterActionState = fighter.action;
  const p = fighter.actionDuration > 0 ? Math.min(1, fighter.actionTimer / fighter.actionDuration) : 0;
  const id = fighter.profile.id;

  // Breathing & style-specific idle variation
  const breathe = Math.sin(elapsedTime * 3.8 + fighter.playerIndex * 1.5);
  const bounce = Math.sin(elapsedTime * 6.5 + fighter.playerIndex);

  if (action === 'idle') {
    pose.hipsY = 0.94 + breathe * 0.015;
    pose.chestRotX += breathe * 0.04;
    if (id === 'dante') {
      // Rhythmic Capoeira ginga sway
      pose.hipsRotY = 0.25 + Math.sin(elapsedTime * 4.5) * 0.28;
      pose.hipsY = 0.9 + Math.abs(bounce) * 0.03;
      pose.shLX = -1.1 + bounce * 0.12;
      pose.shRX = -0.7 - bounce * 0.12;
    } else if (id === 'marcus' || id === 'kronos') {
      // Heavyweight boxing peek-a-boo guard
      pose.shLX = -1.25;
      pose.elLX = -1.75;
      pose.shRX = -1.35;
      pose.elRX = -1.75;
      pose.chestRotX = 0.16;
    } else if (id === 'wang' || id === 'meilin') {
      // Kung-Fu open lead palm guard
      pose.shLX = -1.2;
      pose.elLX = -0.65;
      pose.shRX = -0.55;
      pose.elRX = -1.55;
    } else if (id === 'somchai') {
      // Muay Thai high rhythmic guard
      pose.shLX = -1.45;
      pose.elLX = -1.55;
      pose.shRX = -1.35;
      pose.elRX = -1.6;
      pose.hipLX = -0.35 + Math.max(0, Math.sin(elapsedTime * 3.2)) * 0.15;
    }
    return pose;
  }

  if (action === 'walk_fwd' || action === 'walk_back') {
    const dir = action === 'walk_fwd' ? 1 : -1;
    const stride = Math.sin(elapsedTime * 11 * dir);
    pose.hipsY = 0.94 + Math.abs(Math.cos(elapsedTime * 11)) * 0.025;
    pose.hipLX = stride * 0.45 - 0.15;
    pose.knLX = Math.max(0.15, -stride * 0.55 + 0.35);
    pose.hipRX = -stride * 0.45 + 0.08;
    pose.knRX = Math.max(0.15, stride * 0.55 + 0.35);
    pose.shLX = -0.9 - stride * 0.25;
    pose.shRX = -1.0 + stride * 0.25;
    pose.chestRotX = dir > 0 ? 0.15 : -0.04;
    return pose;
  }

  if (action === 'crouch') {
    pose.hipsY = 0.58;
    pose.spineRotX = 0.32;
    pose.chestRotX = 0.25;
    pose.hipLX = -1.1;
    pose.knLX = 1.65;
    pose.hipRX = -0.65;
    pose.knRX = 1.45;
    pose.shLX = -1.15;
    pose.elLX = -1.55;
    pose.shRX = -1.2;
    pose.elRX = -1.6;
    return pose;
  }

  if (action === 'jump') {
    pose.hipsY = 0.98;
    pose.hipLX = -0.75;
    pose.knLX = 1.15;
    pose.hipRX = -0.35;
    pose.knRX = 0.95;
    pose.shLX = -1.45;
    pose.elLX = -1.2;
    pose.shRX = -1.35;
    pose.elRX = -1.25;
    return pose;
  }

  if (action === 'sidestep_in' || action === 'sidestep_out') {
    const sign = action === 'sidestep_in' ? 1 : -1;
    pose.hipsY = 0.88;
    pose.hipsRotY = sign * 0.75;
    pose.hipsRotZ = sign * 0.2;
    pose.chestRotY = -sign * 0.25;
    pose.hipLX = -0.5;
    pose.knLX = 0.75;
    pose.hipRX = 0.3;
    pose.knRX = 0.55;
    return pose;
  }

  if (action === 'dash_fwd' || action === 'dash_back') {
    const fwd = action === 'dash_fwd';
    pose.hipsY = 0.86;
    pose.spineRotX = fwd ? 0.42 : -0.25;
    pose.hipLX = fwd ? -0.65 : 0.45;
    pose.knLX = 0.75;
    pose.hipRX = fwd ? 0.65 : -0.45;
    pose.knRX = 0.65;
    pose.shLX = fwd ? 0.55 : -1.2;
    pose.shRX = fwd ? 0.45 : -1.1;
    return pose;
  }

  if (action === 'block_high') {
    pose.hipsY = 0.88;
    pose.hipsRotY = 0.2;
    pose.chestRotX = 0.12;
    pose.shLX = -1.65;
    pose.shLY = -0.45;
    pose.elLX = -1.65;
    pose.shRX = -1.65;
    pose.shRY = 0.45;
    pose.elRX = -1.65;
    pose.hipLX = -0.42;
    pose.knLX = 0.62;
    return pose;
  }

  if (action === 'block_low') {
    pose.hipsY = 0.56;
    pose.spineRotX = 0.38;
    pose.shLX = -1.45;
    pose.elLX = -1.75;
    pose.shRX = -1.45;
    pose.elRX = -1.75;
    pose.hipLX = -1.15;
    pose.knLX = 1.7;
    pose.hipRX = -0.7;
    pose.knRX = 1.5;
    return pose;
  }

  // ---- ATTACK ANIMATIONS ----
  // Thrust curve: snaps cleanly to extension around p = 0.35..0.6, then recovers
  const strikeCurve = p < 0.35 ? p / 0.35 : p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.38);

  if (action === 'punch_1') {
    // Crisp lead jab
    pose.hipsRotY = lerp(0.35, -0.25, strikeCurve);
    pose.chestRotY = lerp(-0.1, -0.45, strikeCurve);
    pose.shLX = lerp(-0.9, -1.58, strikeCurve);
    pose.elLX = lerp(-1.4, -0.08, strikeCurve);
    pose.shRX = -1.25;
    pose.elRX = -1.75;
    return pose;
  }

  if (action === 'punch_2') {
    // Power right cross
    pose.hipsRotY = lerp(0.25, 0.72, strikeCurve);
    pose.chestRotY = lerp(-0.1, 0.58, strikeCurve);
    pose.chestRotX = lerp(0.06, 0.22, strikeCurve);
    pose.shRX = lerp(-1.05, -1.62, strikeCurve);
    pose.elRX = lerp(-1.45, -0.05, strikeCurve);
    pose.shLX = -1.2;
    pose.elLX = -1.75;
    return pose;
  }

  if (action === 'punch_3') {
    // Heavy haymaker / dragon hook
    pose.hipsY = lerp(0.95, 0.85, strikeCurve);
    pose.hipsRotY = lerp(-0.3, 0.95, strikeCurve);
    pose.chestRotY = lerp(-0.2, 0.85, strikeCurve);
    pose.shRX = lerp(-0.8, -1.55, strikeCurve);
    pose.shRY = lerp(-0.9, 0.65, strikeCurve);
    pose.elRX = lerp(-1.2, -0.22, strikeCurve);
    pose.hipLX = -0.52;
    pose.knLX = 0.72;
    return pose;
  }

  if (action === 'crouch_uppercut') {
    // Rising Dragon Uppercut
    pose.hipsY = lerp(0.62, 1.05, strikeCurve);
    pose.spineRotX = lerp(0.35, -0.22, strikeCurve);
    pose.chestRotY = lerp(-0.3, 0.55, strikeCurve);
    pose.shRX = lerp(-0.6, -2.75, strikeCurve);
    pose.elRX = lerp(-1.4, -0.15, strikeCurve);
    pose.hipLX = lerp(-0.9, -0.35, strikeCurve);
    pose.knLX = lerp(1.3, 0.35, strikeCurve);
    return pose;
  }

  if (action === 'kick_1') {
    // Quick snap front kick
    pose.hipsRotY = lerp(0.35, 0.1, strikeCurve);
    pose.chestRotX = lerp(0.06, -0.22, strikeCurve);
    pose.hipLX = lerp(-0.26, -1.48, strikeCurve);
    pose.knLX = lerp(0.42, 0.08, strikeCurve);
    pose.hipRX = 0.15;
    pose.knRX = 0.2;
    return pose;
  }

  if (action === 'kick_2') {
    // Piercing side kick
    pose.hipsRotY = lerp(0.35, -0.95, strikeCurve);
    pose.hipsRotZ = lerp(0, -0.38, strikeCurve);
    pose.chestRotX = lerp(0.06, -0.2, strikeCurve);
    pose.hipRX = lerp(0.28, -1.55, strikeCurve);
    pose.hipRZ = lerp(-0.08, -0.45, strikeCurve);
    pose.knRX = lerp(0.36, 0.05, strikeCurve);
    pose.shLX = -1.3;
    pose.shRX = -1.2;
    return pose;
  }

  if (action === 'kick_3' || action === 'combo_spin_kick') {
    // Spinning High Roundhouse / Tornado Kick
    const spin = p * Math.PI * 2;
    pose.hipsY = 0.98 + Math.sin(p * Math.PI) * 0.18;
    pose.hipsRotY = spin + 0.35;
    pose.hipsRotZ = -0.35 * strikeCurve;
    pose.hipRX = lerp(0.2, -1.65, strikeCurve);
    pose.knRX = lerp(0.4, 0.08, strikeCurve);
    pose.shLX = -1.2;
    pose.shRZ = -0.8 * strikeCurve;
    return pose;
  }

  if (action === 'low_sweep') {
    // Low spinning floor sweep
    const spin = p * Math.PI * 1.6;
    pose.hipsY = 0.42;
    pose.hipsRotY = spin;
    pose.spineRotX = 0.35;
    pose.hipLX = -1.15;
    pose.knLX = 1.65;
    pose.hipRX = -1.35 * strikeCurve;
    pose.hipRZ = -0.6 * strikeCurve;
    pose.knRX = 0.08;
    pose.shLX = -0.5;
    pose.shLZ = 0.8;
    return pose;
  }

  if (action === 'air_punch') {
    pose.hipsY = 0.96;
    pose.chestRotX = 0.35;
    pose.shRX = -1.65;
    pose.elRX = -0.1;
    pose.hipLX = -0.7;
    pose.knLX = 1.25;
    pose.hipRX = 0.25;
    pose.knRX = 0.85;
    return pose;
  }

  if (action === 'air_kick') {
    pose.hipsY = 0.96;
    pose.hipsRotZ = -0.32;
    pose.chestRotX = -0.25;
    pose.hipRX = -1.45;
    pose.knRX = 0.08;
    pose.hipLX = -0.8;
    pose.knLX = 1.35;
    return pose;
  }

  if (action === 'special') {
    // Dramatic Elemental Special Attack
    if (p < 0.25) {
      // Windup charge
      const charge = p / 0.25;
      pose.hipsY = lerp(0.95, 0.78, charge);
      pose.hipsRotY = lerp(0.3, -0.75, charge);
      pose.chestRotY = -0.45;
      pose.shRX = lerp(-1.0, 0.45, charge);
      pose.elRX = -1.35;
      pose.shLX = -1.4;
      pose.elLX = -0.4;
    } else {
      // Explosive Release
      const release = Math.min(1, (p - 0.25) / 0.25);
      const fade = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
      const amt = release * fade;
      pose.hipsY = lerp(0.78, 0.95, release);
      pose.hipsRotY = lerp(-0.75, 0.9, amt);
      pose.chestRotX = lerp(0.1, 0.35, amt);
      pose.chestRotY = lerp(-0.3, 0.75, amt);
      pose.shRX = lerp(0.45, -1.68, amt);
      pose.elRX = -0.05;
      pose.shLX = lerp(-1.4, -1.55, amt);
      pose.elLX = -0.2;
      pose.hipLX = -0.58;
      pose.knLX = 0.78;
    }
    return pose;
  }

  if (action === 'rage_art') {
    // Multi-stage Ultimate Rage Art Finisher!
    if (p < 0.22) {
      // Power ignition pose
      pose.hipsY = 0.8;
      pose.chestRotX = -0.25;
      pose.shLX = -2.4;
      pose.shLZ = 0.65;
      pose.elLX = -0.4;
      pose.shRX = -2.4;
      pose.shRZ = -0.65;
      pose.elRX = -0.4;
    } else if (p < 0.65) {
      // Rapid multi-hit flurry!
      const flurry = Math.sin(p * 42);
      pose.hipsRotY = flurry * 0.7;
      pose.chestRotY = flurry * 0.6;
      pose.shLX = -1.55;
      pose.elLX = flurry > 0 ? -0.08 : -1.5;
      pose.shRX = -1.55;
      pose.elRX = flurry < 0 ? -0.08 : -1.5;
      pose.hipLX = flurry > 0 ? -0.6 : -0.2;
    } else {
      // Final colossal impact blow!
      const fin = Math.min(1, (p - 0.65) / 0.15);
      pose.hipsY = 0.92;
      pose.hipsRotY = lerp(-0.5, 1.05, fin);
      pose.chestRotY = lerp(-0.4, 0.85, fin);
      pose.chestRotX = 0.28;
      pose.shRX = -1.7;
      pose.elRX = -0.05;
      pose.hipLX = -0.65;
      pose.knLX = 0.85;
    }
    return pose;
  }

  // ---- HIT / KNOCKDOWN / VICTORY / DEFEAT ----
  if (action === 'hit_high') {
    pose.hipsY = 0.92;
    pose.spineRotX = -0.35;
    pose.chestRotX = -0.32;
    pose.headRotX = -0.45;
    pose.shLX = -0.6;
    pose.shLZ = 0.55;
    pose.shRX = -0.5;
    pose.shRZ = -0.55;
    return pose;
  }

  if (action === 'hit_low') {
    pose.hipsY = 0.82;
    pose.spineRotX = 0.45;
    pose.chestRotX = 0.35;
    pose.headRotX = 0.25;
    pose.shLX = -0.9;
    pose.elLX = -1.5;
    pose.shRX = -0.9;
    pose.elRX = -1.5;
    return pose;
  }

  if (action === 'launched') {
    pose.hipsY = 0.96;
    pose.hipsRotX = -0.85;
    pose.spineRotX = -0.4;
    pose.shLX = -2.2;
    pose.shLZ = 0.6;
    pose.shRX = -2.1;
    pose.shRZ = -0.6;
    pose.hipLX = -0.45;
    pose.knLX = 0.85;
    pose.hipRX = 0.25;
    pose.knRX = 0.65;
    return pose;
  }

  if (action === 'knockdown' || action === 'defeat') {
    // Dramatic fall onto arena mat
    const fallT = action === 'defeat' ? Math.min(1, p * 1.4) : Math.min(1, p * 2.2);
    pose.hipsY = lerp(0.92, 0.16, fallT);
    pose.hipsRotX = lerp(-0.3, -1.48, fallT);
    pose.hipsRotZ = lerp(0, 0.25, fallT);
    pose.spineRotX = 0.1;
    pose.shLX = -0.4;
    pose.shLZ = 0.75;
    pose.elLX = -0.35;
    pose.shRX = -0.3;
    pose.shRZ = -0.75;
    pose.elRX = -0.35;
    pose.hipLX = -0.15;
    pose.knLX = 0.2;
    pose.hipRX = 0.1;
    pose.knRX = 0.15;
    return pose;
  }

  if (action === 'wakeup') {
    const up = p;
    pose.hipsY = lerp(0.25, 0.94, up);
    pose.hipsRotX = lerp(-1.1, 0, up);
    pose.spineRotX = lerp(0.6, 0.08, up);
    pose.hipLX = lerp(-1.0, -0.26, up);
    pose.knLX = lerp(1.5, 0.42, up);
    return pose;
  }

  if (action === 'victory') {
    // Heroic raised victory stance!
    const raise = Math.min(1, p * 1.8);
    pose.hipsY = 0.98;
    pose.hipsRotY = 0.15;
    pose.chestRotX = -0.14 * raise;
    pose.headRotX = -0.18 * raise;
    pose.shRX = lerp(-1.05, -2.85, raise);
    pose.shRZ = -0.35 * raise;
    pose.elRX = lerp(-1.45, -0.2, raise);
    pose.shLX = -0.45;
    pose.shLZ = 0.4;
    pose.elLX = -1.25;
    pose.hipLX = -0.16;
    pose.knLX = 0.12;
    pose.hipRX = 0.14;
    pose.knRX = 0.12;
    return pose;
  }

  return pose;
}

export function updateFighterRigAnimation(
  rig: FighterRig,
  fighter: FighterRuntime,
  elapsedTime: number,
  dt: number
) {
  const target = getTargetPose(fighter, elapsedTime);
  const blend = Math.min(1, dt * 19);

  // Position and Facing in world space
  rig.root.position.set(fighter.x, fighter.y, fighter.z);
  const targetYaw = fighter.facing === 1 ? Math.PI / 2 : -Math.PI / 2;
  rig.root.rotation.y = lerp(rig.root.rotation.y, targetYaw, Math.min(1, dt * 22));

  // Smoothly interpolate all joint rotations
  rig.hips.position.y = lerp(rig.hips.position.y, target.hipsY, blend);
  rig.hips.rotation.x = lerp(rig.hips.rotation.x, target.hipsRotX, blend);
  rig.hips.rotation.y = lerp(rig.hips.rotation.y, target.hipsRotY, blend);
  rig.hips.rotation.z = lerp(rig.hips.rotation.z, target.hipsRotZ, blend);

  rig.spine.rotation.x = lerp(rig.spine.rotation.x, target.spineRotX, blend);
  rig.spine.rotation.y = lerp(rig.spine.rotation.y, target.spineRotY, blend);

  rig.chest.rotation.x = lerp(rig.chest.rotation.x, target.chestRotX, blend);
  rig.chest.rotation.y = lerp(rig.chest.rotation.y, target.chestRotY, blend);

  rig.head.rotation.x = lerp(rig.head.rotation.x, target.headRotX, blend);
  rig.head.rotation.y = lerp(rig.head.rotation.y, target.headRotY, blend);

  rig.shoulderL.rotation.x = lerp(rig.shoulderL.rotation.x, target.shLX, blend);
  rig.shoulderL.rotation.y = lerp(rig.shoulderL.rotation.y, target.shLY, blend);
  rig.shoulderL.rotation.z = lerp(rig.shoulderL.rotation.z, target.shLZ, blend);
  rig.elbowL.rotation.x = lerp(rig.elbowL.rotation.x, target.elLX, blend);

  rig.shoulderR.rotation.x = lerp(rig.shoulderR.rotation.x, target.shRX, blend);
  rig.shoulderR.rotation.y = lerp(rig.shoulderR.rotation.y, target.shRY, blend);
  rig.shoulderR.rotation.z = lerp(rig.shoulderR.rotation.z, target.shRZ, blend);
  rig.elbowR.rotation.x = lerp(rig.elbowR.rotation.x, target.elRX, blend);

  rig.hipL.rotation.x = lerp(rig.hipL.rotation.x, target.hipLX, blend);
  rig.hipL.rotation.y = lerp(rig.hipL.rotation.y, target.hipLY, blend);
  rig.hipL.rotation.z = lerp(rig.hipL.rotation.z, target.hipLZ, blend);
  rig.kneeL.rotation.x = lerp(rig.kneeL.rotation.x, target.knLX, blend);

  rig.hipR.rotation.x = lerp(rig.hipR.rotation.x, target.hipRX, blend);
  rig.hipR.rotation.y = lerp(rig.hipR.rotation.y, target.hipRY, blend);
  rig.hipR.rotation.z = lerp(rig.hipR.rotation.z, target.hipRZ, blend);
  rig.kneeR.rotation.x = lerp(rig.kneeR.rotation.x, target.knRX, blend);

  // Flowing cape / scarf motion
  if (rig.capeOrScarf) {
    const speedMag = Math.abs(fighter.vx) + Math.abs(fighter.vz);
    rig.capeOrScarf.rotation.x = 0.14 + Math.min(0.65, speedMag * 0.08) + Math.sin(elapsedTime * 7) * 0.06;
  }

  // Hit / Block emissive flash feedback
  const isFlashing = fighter.flashTimer > 0 && fighter.flashColor !== null;
  for (let i = 0; i < rig.hitFlashMeshes.length; i++) {
    const mat = rig.hitFlashMeshes[i].material as THREE.MeshStandardMaterial;
    if (!mat || !mat.emissive || !mat.userData.baseEmissiveSaved) continue;
    if (isFlashing && fighter.flashColor) {
      mat.emissive.set(fighter.flashColor);
      mat.emissiveIntensity = 0.65;
    } else {
      mat.emissive.copy(mat.userData.baseEmissive);
      mat.emissiveIntensity = mat.userData.baseEmissiveIntensity ?? 0;
    }
  }

  // Aura ring glow when Rage Ready (>=100 meter or HP <= 25%) or executing Special/Rage Art
  const isRageReady = fighter.meter >= 100 || (fighter.hp > 0 && fighter.hp <= fighter.maxHp * 0.25);
  const auraMat = rig.auraMesh.material as THREE.MeshBasicMaterial;
  if (fighter.action === 'rage_art' || fighter.action === 'special') {
    auraMat.opacity = 0.72;
    rig.auraMesh.scale.setScalar(1.35 + Math.sin(elapsedTime * 20) * 0.18);
  } else if (isRageReady && fighter.hp > 0) {
    auraMat.opacity = 0.35 + Math.sin(elapsedTime * 8) * 0.18;
    rig.auraMesh.scale.setScalar(1.0 + Math.sin(elapsedTime * 6) * 0.1);
  } else {
    auraMat.opacity = 0;
  }
}
