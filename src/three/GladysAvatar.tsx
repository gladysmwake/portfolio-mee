import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { INK_COLOR, getToonGradient } from './toonMaterials';

export type GladysPose =
  | 'coding'
  | 'surprised'
  | 'walk'
  | 'openDoor'
  | 'gestureIn'
  | 'wave'
  | 'talk'
  | 'pointDesk'
  | 'pointShelf'
  | 'window'
  | 'celebrate';

export interface CharacterMotion {
  x: number;
  z: number;
  rotY: number;
  pose: GladysPose;
}

interface GladysAvatarProps {
  motionRef: React.MutableRefObject<CharacterMotion>;
  showExclamation?: boolean;
}

function springStep(
  current: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): [number, number] {
  const force = (target - current) * stiffness;
  const nextVel = (velocity + force * dt) * Math.exp(-damping * dt);
  return [current + nextVel * dt, nextVel];
}

function HairLock({
  points,
  radius = 0.032,
  color,
}: {
  points: [number, number, number][];
  radius?: number;
  color: string;
}) {
  const gradientMap = useMemo(() => getToonGradient(3), []);
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
    );
    const tube = new THREE.TubeGeometry(curve, 14, radius, 9, false);
    const pos = tube.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const ringIndex = Math.floor(i / 10);
      const t = ringIndex / 14;
      const center = curve.getPointAt(Math.min(1, Math.max(0, t)));
      v.fromBufferAttribute(pos, i).sub(center);
      const taper =
        t < 0.14 ? 0.72 + (t / 0.14) * 0.28 : 1 - Math.pow((t - 0.14) / 0.86, 1.7) * 0.72;
      v.multiplyScalar(taper).add(center);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    tube.computeVertexNormals();
    return tube;
  }, [points, radius]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return (
    <mesh geometry={geometry} castShadow>
      <meshToonMaterial color={color} gradientMap={gradientMap} />
      <Outlines thickness={0.01} color={INK_COLOR} />
    </mesh>
  );
}

function StylizedEye({
  side,
  pupilRef,
  upperLidRef,
  lowerLidRef,
  skinColor,
}: {
  side: 'left' | 'right';
  pupilRef: React.RefObject<THREE.Group>;
  upperLidRef: React.RefObject<THREE.Mesh>;
  lowerLidRef: React.RefObject<THREE.Mesh>;
  skinColor: string;
}) {
  const xSign = side === 'left' ? -1 : 1;
  const x = xSign * 0.074;

  return (
    <group position={[x, 0.024, 0.184]} rotation={[0, xSign * 0.1, 0]}>
      {/* Crisp white cartoon sclera */}
      <mesh scale={[1.06, 1.16, 0.72]}>
        <sphereGeometry args={[0.046, 20, 20]} />
        <meshBasicMaterial color="#FFFBF5" />
      </mesh>

      {/* Movable iris, pupil & dual catchlights */}
      <group ref={pupilRef} position={[0, 0, 0.026]}>
        <mesh scale={[1, 1.08, 0.42]}>
          <sphereGeometry args={[0.029, 18, 18]} />
          <meshBasicMaterial color="#3A2116" />
        </mesh>
        <mesh position={[0, -0.008, 0.004]} scale={[0.92, 0.65, 0.35]}>
          <sphereGeometry args={[0.021, 12, 12]} />
          <meshBasicMaterial color="#6F3D24" />
        </mesh>
        <mesh position={[0, 0, 0.008]} scale={[1, 1.06, 0.3]}>
          <sphereGeometry args={[0.016, 14, 14]} />
          <meshBasicMaterial color="#120C0A" />
        </mesh>
        <mesh position={[-0.009, 0.011, 0.015]}>
          <sphereGeometry args={[0.0076, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.01, -0.008, 0.014]}>
          <sphereGeometry args={[0.0038, 8, 8]} />
          <meshBasicMaterial color="#FFEAD2" />
        </mesh>
      </group>

      {/* Eyelids */}
      <mesh
        ref={upperLidRef}
        position={[0, 0.002, 0.004]}
        rotation={[-0.95, 0, 0]}
        scale={[1.1, 1.2, 0.78]}
      >
        <sphereGeometry args={[0.0485, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <meshToonMaterial color={skinColor} gradientMap={getToonGradient(3)} />
      </mesh>
      <mesh
        ref={lowerLidRef}
        position={[0, -0.002, 0.004]}
        rotation={[1.28, 0, 0]}
        scale={[1.09, 1.18, 0.76]}
      >
        <sphereGeometry args={[0.048, 16, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5]} />
        <meshToonMaterial color={skinColor} gradientMap={getToonGradient(3)} />
      </mesh>

      {/* Bold inked cartoon upper lash line */}
      <mesh position={[0, 0.025, 0.024]} rotation={[0.25, 0, xSign * -0.14]}>
        <torusGeometry args={[0.042, 0.0054, 6, 18, Math.PI * 0.85]} />
        <meshBasicMaterial color={INK_COLOR} />
      </mesh>
      <mesh position={[xSign * 0.043, 0.022, 0.016]} rotation={[0, 0, xSign * 0.55]}>
        <capsuleGeometry args={[0.0038, 0.018, 4, 6]} />
        <meshBasicMaterial color={INK_COLOR} />
      </mesh>
    </group>
  );
}

function StylizedHand({
  side,
  skinColor,
  gradientMap,
  fingerGroupRef,
}: {
  side: 'left' | 'right';
  skinColor: string;
  gradientMap: THREE.DataTexture;
  fingerGroupRef?: React.RefObject<THREE.Group>;
}) {
  const s = side === 'left' ? -1 : 1;
  return (
    <group position={[0, -0.22, 0.004]}>
      <mesh scale={[1.05, 1.12, 0.62]} castShadow>
        <sphereGeometry args={[0.041, 12, 12]} />
        <meshToonMaterial color={skinColor} gradientMap={gradientMap} />
        <Outlines thickness={0.008} color={INK_COLOR} />
      </mesh>
      <mesh position={[-s * 0.036, -0.005, 0.015]} rotation={[0.2, 0, s * 0.65]} castShadow>
        <capsuleGeometry args={[0.011, 0.032, 4, 8]} />
        <meshToonMaterial color={skinColor} gradientMap={gradientMap} />
      </mesh>
      <group ref={fingerGroupRef} position={[0, -0.026, 0.004]}>
        {[-0.021, -0.007, 0.008, 0.021].map((fx, i) => (
          <mesh
            key={i}
            position={[fx, -0.021 - (i === 1 || i === 2 ? 0.004 : 0), 0.004]}
            rotation={[0.18, 0, -fx * 1.6]}
            castShadow
          >
            <capsuleGeometry args={[0.008, i === 1 || i === 2 ? 0.036 : 0.028, 4, 6]} />
            <meshToonMaterial color={skinColor} gradientMap={gradientMap} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function GladysAvatar({
  motionRef,
  showExclamation = false,
}: GladysAvatarProps) {
  const grad3 = useMemo(() => getToonGradient(3), []);
  const rootRef = useRef<THREE.Group>(null);
  const hipRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const hairBackRef = useRef<THREE.Group>(null);
  const bangsRef = useRef<THREE.Group>(null);
  const strayHairRef = useRef<THREE.Mesh>(null);

  // Articulated legs (stand/walk/sit cleanly!)
  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);

  // Articulated arms
  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const leftWristRef = useRef<THREE.Group>(null);
  const leftFingersRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);
  const rightWristRef = useRef<THREE.Group>(null);
  const rightFingersRef = useRef<THREE.Group>(null);

  // Face controls
  const leftPupilRef = useRef<THREE.Group>(null);
  const rightPupilRef = useRef<THREE.Group>(null);
  const leftUpperLidRef = useRef<THREE.Mesh>(null);
  const rightUpperLidRef = useRef<THREE.Mesh>(null);
  const leftLowerLidRef = useRef<THREE.Mesh>(null);
  const rightLowerLidRef = useRef<THREE.Mesh>(null);
  const browLeftRef = useRef<THREE.Group>(null);
  const browRightRef = useRef<THREE.Group>(null);
  const mouthSmileRef = useRef<THREE.Mesh>(null);
  const mouthOpenRef = useRef<THREE.Mesh>(null);
  const mouthTeethRef = useRef<THREE.Mesh>(null);
  const mouthORef = useRef<THREE.Mesh>(null);

  const animRef = useRef({
    lastPose: 'coding' as GladysPose,
    poseTimer: 0,
    rootRotVel: 0,
    headRotX: 0,
    headRotXVel: 0,
    headRotY: 0,
    headRotYVel: 0,
    headRotZ: 0,
    headRotZVel: 0,
    hairLagY: 0,
    hairLagYVel: 0,
    hairLagX: 0,
    hairLagXVel: 0,
    squashY: 1,
    squashVel: 0,
    blinkTimer: 2.1,
    blinkProgress: 0,
    doubleBlinkQueued: false,
  });

  const locks = useMemo<{ points: [number, number, number][]; radius: number }[]>(
    () => [
      // Curtain bangs
      { points: [[-0.04, 0.21, 0.14], [-0.11, 0.17, 0.18], [-0.16, 0.09, 0.16]], radius: 0.036 },
      { points: [[0.0, 0.22, 0.14], [-0.04, 0.185, 0.195], [-0.07, 0.115, 0.195]], radius: 0.031 },
      { points: [[0.05, 0.215, 0.135], [0.1, 0.175, 0.182], [0.15, 0.105, 0.17]], radius: 0.034 },
      { points: [[0.01, 0.215, 0.15], [0.045, 0.17, 0.198], [0.085, 0.125, 0.19]], radius: 0.024 },
      // Side waves left
      { points: [[-0.14, 0.18, 0.07], [-0.21, 0.08, 0.11], [-0.2, -0.06, 0.08], [-0.16, -0.17, 0.09]], radius: 0.044 },
      { points: [[-0.17, 0.13, 0.01], [-0.24, 0.02, 0.01], [-0.23, -0.12, 0.0], [-0.18, -0.22, 0.03]], radius: 0.048 },
      { points: [[-0.16, 0.1, -0.07], [-0.24, -0.04, -0.08], [-0.21, -0.18, -0.07], [-0.15, -0.25, -0.03]], radius: 0.048 },
      // Side waves right
      { points: [[0.14, 0.18, 0.07], [0.21, 0.08, 0.11], [0.2, -0.06, 0.08], [0.16, -0.17, 0.09]], radius: 0.044 },
      { points: [[0.17, 0.13, 0.01], [0.24, 0.02, 0.01], [0.23, -0.12, 0.0], [0.18, -0.22, 0.03]], radius: 0.048 },
      { points: [[0.16, 0.1, -0.07], [0.24, -0.04, -0.08], [0.21, -0.18, -0.07], [0.15, -0.25, -0.03]], radius: 0.048 },
      // Layered back silhouette
      { points: [[0, 0.22, -0.04], [0, 0.12, -0.19], [0, -0.06, -0.22], [0.02, -0.22, -0.17]], radius: 0.06 },
      { points: [[-0.09, 0.21, -0.05], [-0.12, 0.08, -0.2], [-0.12, -0.1, -0.2], [-0.09, -0.24, -0.14]], radius: 0.056 },
      { points: [[0.09, 0.21, -0.05], [0.12, 0.08, -0.2], [0.12, -0.1, -0.2], [0.09, -0.24, -0.14]], radius: 0.056 },
      { points: [[-0.14, 0.17, -0.1], [-0.2, 0.04, -0.17], [-0.18, -0.12, -0.16], [-0.14, -0.23, -0.11]], radius: 0.05 },
      { points: [[0.14, 0.17, -0.1], [0.2, 0.04, -0.17], [0.18, -0.12, -0.16], [0.14, -0.23, -0.11]], radius: 0.05 },
      { points: [[-0.06, 0.24, 0.04], [-0.16, 0.24, -0.04], [-0.22, 0.16, -0.09]], radius: 0.034 },
      { points: [[0.06, 0.24, 0.04], [0.16, 0.24, -0.04], [0.22, 0.16, -0.09]], radius: 0.034 },
    ],
    []
  );

  const skinColor = '#935C3E';
  const sweaterColor = '#3E6E58';
  const sweaterTrim = '#294A3B';
  const innerCollar = '#F6EFE2';
  const hairColor = '#1E1412';
  const pantsColor = '#2C3F47';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const a = animRef.current;
    const { x, z, rotY: rotationY, pose } = motionRef.current;
    const damp = (curr: number, target: number, speed = 8) =>
      THREE.MathUtils.lerp(curr, target, 1 - Math.exp(-speed * dt));

    const isStanding =
      pose === 'walk' || pose === 'openDoor' || pose === 'gestureIn';
    const isWalking = pose === 'walk';

    if (a.lastPose !== pose) {
      if (pose === 'surprised') {
        a.squashVel = 3.0;
        a.hairLagXVel = -2.2;
      } else if (pose === 'wave' || pose === 'gestureIn' || pose === 'celebrate') {
        a.squashVel = 2.1;
      } else if (pose === 'walk') {
        a.squashVel = 1.1;
      }
      a.lastPose = pose;
      a.poseTimer = 0;
    }
    a.poseTimer += dt;

    [a.squashY, a.squashVel] = springStep(a.squashY, a.squashVel, 1, 130, 11, dt);
    const squashXZ = 1 / Math.sqrt(Math.max(0.76, a.squashY));

    // Exact frame-accurate position & smooth shortest-angle rotation (zero teleport / lag sliding!)
    if (rootRef.current) {
      rootRef.current.position.x = x;
      rootRef.current.position.z = z;
      const diff = Math.atan2(
        Math.sin(rotationY - rootRef.current.rotation.y),
        Math.cos(rotationY - rootRef.current.rotation.y)
      );
      [rootRef.current.rotation.y, a.rootRotVel] = springStep(
        rootRef.current.rotation.y,
        a.rootRotVel,
        rootRef.current.rotation.y + diff,
        68,
        9.2,
        dt
      );
    }

    // Hip elevation + lively cartoon walk bounce + celebration hop!
    const walkPhase = t * 9.8;
    const walkStride = isWalking ? Math.sin(walkPhase) : 0;
    const walkBounce = isWalking ? Math.abs(Math.sin(walkPhase)) * 0.048 : 0;
    const hopY =
      pose === 'surprised'
        ? Math.sin(Math.min(a.poseTimer * 9.5, Math.PI)) * 0.055
        : pose === 'celebrate'
        ? Math.abs(Math.sin(t * 7.8)) * 0.08
        : 0;

    if (hipRef.current) {
      const targetHipY = (isStanding ? 0.78 : 0.48) + walkBounce + hopY;
      hipRef.current.position.y = damp(hipRef.current.position.y, targetHipY, 10);
    }

    // Legs (stand/walk vs seated)
    if (leftHipRef.current && rightHipRef.current && leftKneeRef.current && rightKneeRef.current) {
      if (isWalking) {
        leftHipRef.current.rotation.x = damp(leftHipRef.current.rotation.x, walkStride * 0.56, 14);
        rightHipRef.current.rotation.x = damp(rightHipRef.current.rotation.x, -walkStride * 0.56, 14);
        leftKneeRef.current.rotation.x = damp(
          leftKneeRef.current.rotation.x,
          Math.max(0, -walkStride) * 0.65,
          14
        );
        rightKneeRef.current.rotation.x = damp(
          rightKneeRef.current.rotation.x,
          Math.max(0, walkStride) * 0.65,
          14
        );
      } else if (isStanding) {
        leftHipRef.current.rotation.x = damp(leftHipRef.current.rotation.x, 0.04, 10);
        rightHipRef.current.rotation.x = damp(rightHipRef.current.rotation.x, -0.04, 10);
        leftKneeRef.current.rotation.x = damp(leftKneeRef.current.rotation.x, 0.03, 10);
        rightKneeRef.current.rotation.x = damp(rightKneeRef.current.rotation.x, 0.03, 10);
      } else {
        // Seated nicely on chair!
        leftHipRef.current.rotation.x = damp(leftHipRef.current.rotation.x, -Math.PI / 2, 10);
        rightHipRef.current.rotation.x = damp(rightHipRef.current.rotation.x, -Math.PI / 2, 10);
        leftKneeRef.current.rotation.x = damp(leftKneeRef.current.rotation.x, Math.PI / 2, 10);
        rightKneeRef.current.rotation.x = damp(rightKneeRef.current.rotation.x, Math.PI / 2, 10);
      }
    }

    // Torso breathing & squash/stretch
    if (torsoRef.current) {
      const breath = Math.sin(t * 2.2) * 0.01;
      torsoRef.current.position.y = 0.28 + breath;
      torsoRef.current.scale.set(squashXZ, a.squashY, squashXZ);

      let tx = 0.02;
      let tz = Math.sin(t * 1.1) * 0.015;
      if (pose === 'coding') tx = 0.16 + Math.sin(t * 3) * 0.015;
      else if (pose === 'surprised') {
        tx = -0.14;
        tz = -0.05;
      } else if (pose === 'walk') {
        tx = 0.08;
        tz = walkStride * 0.04;
      } else if (pose === 'openDoor') {
        tx = 0.12;
      } else if (pose === 'gestureIn') {
        tx = 0.04;
        tz = 0.05;
      }
      torsoRef.current.rotation.x = damp(torsoRef.current.rotation.x, tx, 8);
      torsoRef.current.rotation.z = damp(torsoRef.current.rotation.z, tz, 8);
    }

    // Head springs + hair follow-through
    let hx = 0;
    let hy = 0;
    let hz = 0;
    if (pose === 'coding') {
      hx = 0.13 + Math.sin(t * 2.6) * 0.03;
      hy = Math.sin(t * 0.9) * 0.12;
    } else if (pose === 'surprised') {
      hx = -0.1;
      hy = 0.55;
      hz = -0.1;
    } else if (pose === 'walk') {
      hx = -0.02 + Math.sin(walkPhase * 2) * 0.03;
      hz = walkStride * 0.035;
    } else if (pose === 'openDoor') {
      hx = -0.02;
      hy = 0.08;
    } else if (pose === 'gestureIn' || pose === 'wave') {
      hx = -0.04 + Math.sin(t * 2.4) * 0.03;
      hy = Math.sin(t * 1.2) * 0.07;
      hz = 0.085;
    } else if (pose === 'talk') {
      hx = Math.sin(t * 2.8) * 0.04;
      hy = 0.25 + Math.sin(t * 1.3) * 0.08;
      hz = 0.04;
    } else if (pose === 'pointDesk') {
      hx = 0.06;
      hy = -0.22 + Math.sin(t * 1.1) * 0.08;
    } else if (pose === 'pointShelf') {
      hx = -0.04;
      hy = -0.34;
    } else if (pose === 'window') {
      hx = -0.05;
      hy = 0.18 + Math.sin(t * 0.8) * 0.08;
    }

    [a.headRotX, a.headRotXVel] = springStep(a.headRotX, a.headRotXVel, hx, 66, 8.2, dt);
    [a.headRotY, a.headRotYVel] = springStep(a.headRotY, a.headRotYVel, hy, 62, 7.6, dt);
    [a.headRotZ, a.headRotZVel] = springStep(a.headRotZ, a.headRotZVel, hz, 58, 7.2, dt);
    if (headRef.current) headRef.current.rotation.set(a.headRotX, a.headRotY, a.headRotZ);

    const lagYTarget = THREE.MathUtils.clamp(-(a.headRotYVel + a.rootRotVel) * 0.12, -0.24, 0.24);
    const lagXTarget = THREE.MathUtils.clamp(-a.headRotXVel * 0.09, -0.18, 0.18);
    [a.hairLagY, a.hairLagYVel] = springStep(a.hairLagY, a.hairLagYVel, lagYTarget, 55, 6.2, dt);
    [a.hairLagX, a.hairLagXVel] = springStep(a.hairLagX, a.hairLagXVel, lagXTarget, 55, 6.2, dt);
    if (hairBackRef.current) {
      hairBackRef.current.rotation.y = a.hairLagY;
      hairBackRef.current.rotation.x = a.hairLagX + (isWalking ? 0.08 : 0);
    }
    if (bangsRef.current) {
      bangsRef.current.rotation.z = a.hairLagY * 0.35 + Math.sin(t * 2.5) * 0.015;
    }
    if (strayHairRef.current) {
      strayHairRef.current.rotation.z = 0.38 + a.hairLagY * 0.9 + Math.sin(t * 3.4) * 0.09;
    }

    // Arms helper
    const setArm = (
      sh: React.RefObject<THREE.Group>,
      el: React.RefObject<THREE.Group>,
      wr: React.RefObject<THREE.Group>,
      fg: React.RefObject<THREE.Group>,
      sx: number,
      sz: number,
      ex: number,
      ez: number,
      wx: number,
      wz: number,
      fx: number,
      speed = 10
    ) => {
      if (sh.current) {
        sh.current.rotation.x = damp(sh.current.rotation.x, sx, speed);
        sh.current.rotation.z = damp(sh.current.rotation.z, sz, speed);
      }
      if (el.current) {
        el.current.rotation.x = damp(el.current.rotation.x, ex, speed);
        el.current.rotation.z = damp(el.current.rotation.z, ez, speed);
      }
      if (wr.current) {
        wr.current.rotation.x = damp(wr.current.rotation.x, wx, speed + 2);
        wr.current.rotation.z = damp(wr.current.rotation.z, wz, speed + 2);
      }
      if (fg.current) {
        fg.current.rotation.x = damp(fg.current.rotation.x, fx, speed + 4);
      }
    };

    if (pose === 'coding') {
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.55, 0.22, -0.98 + Math.sin(t * 13.5) * 0.08, -0.12, 0.1 + Math.sin(t * 15) * 0.12, 0, 0.35 + Math.sin(t * 17) * 0.22, 12);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -0.52, -0.22, -1.02 + Math.cos(t * 14) * 0.08, 0.12, 0.1 + Math.cos(t * 16) * 0.12, 0, 0.35 + Math.cos(t * 19) * 0.22, 12);
    } else if (pose === 'surprised') {
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.45, 0.55, -1.18, -0.2, -0.25, 0.12, -0.12, 12);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -0.62, -0.55, -1.22, 0.22, -0.3, -0.12, -0.12, 12);
    } else if (pose === 'walk') {
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -walkStride * 0.52, 0.14, -0.32 - Math.max(0, walkStride) * 0.25, 0, 0, 0, 0.15, 13);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, walkStride * 0.52, -0.14, -0.32 - Math.max(0, -walkStride) * 0.25, 0, 0, 0, 0.15, 13);
    } else if (pose === 'openDoor') {
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.12, 0.18, -0.35, 0, 0, 0, 0.15, 9);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -1.25, -0.18, -0.35, 0, 0, 0, 0.45, 10);
    } else if (pose === 'gestureIn') {
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.2, 0.22, -0.45, 0, 0, 0, 0.1, 8);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -0.88, -0.72, -0.55, 0.18, -0.15, Math.sin(t * 5) * 0.18, -0.05, 9);
    } else if (pose === 'wave') {
      const ws = Math.sin(t * 8.2);
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.22, 0.22, -0.66, -0.14, 0.04, 0, 0.2, 8);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -1.56, -0.78 + ws * 0.14, -0.92 + ws * 0.2, 0.28 + ws * 0.16, -0.12, ws * 0.34, -0.05, 12);
    } else if (pose === 'talk') {
      const tb = Math.sin(t * 3.8);
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.42 + tb * 0.08, 0.22, -0.85, -0.1, -0.15, 0, 0.1, 8);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -0.58 - tb * 0.1, -0.24, -0.92, 0.12, -0.2, tb * 0.14, 0.06, 8);
    } else if (pose === 'pointDesk' || pose === 'pointShelf') {
      const tb = Math.sin(t * 2.8);
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.28, 0.22, -0.74, -0.12, 0, 0, 0.18, 8);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -0.95 + tb * 0.06, pose === 'pointShelf' ? -0.65 : -0.18, -0.48, 0.12, -0.18, 0.06, 0.02, 8);
    } else if (pose === 'celebrate') {
      const cheer = Math.sin(t * 10);
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -2.3 + cheer * 0.16, 0.35, -0.35, 0.1, 0, cheer * 0.22, 0.05, 13);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -2.3 - cheer * 0.16, -0.35, -0.35, -0.1, 0, -cheer * 0.22, 0.05, 13);
    } else {
      const ws = Math.sin(t * 5);
      setArm(leftShoulderRef, leftElbowRef, leftWristRef, leftFingersRef, -0.2, 0.22, -0.62, -0.14, 0, 0, 0.2, 7);
      setArm(rightShoulderRef, rightElbowRef, rightWristRef, rightFingersRef, -1.35, -0.62 + ws * 0.08, -0.88 + ws * 0.14, 0.2, -0.1, ws * 0.2, 0, 8);
    }

    // Blinking
    a.blinkTimer -= dt;
    if (a.blinkTimer <= 0 && a.blinkProgress === 0) {
      a.blinkProgress = 0.001;
      a.doubleBlinkQueued = Math.random() < 0.22;
    }
    let blinkAmt = 0;
    if (a.blinkProgress > 0) {
      a.blinkProgress += dt * 7.8;
      if (a.blinkProgress >= Math.PI) {
        a.blinkProgress = 0;
        a.blinkTimer = a.doubleBlinkQueued ? 0.16 : 2.3 + Math.random() * 2.4;
        a.doubleBlinkQueued = false;
      } else {
        blinkAmt = Math.sin(a.blinkProgress);
      }
    }
    const upperRest = pose === 'coding' ? -0.6 : pose === 'surprised' ? -1.25 : -0.95;
    const lowerRest = pose === 'wave' || pose === 'gestureIn' ? 1.08 : pose === 'surprised' ? 1.4 : 1.24;
    if (leftUpperLidRef.current && rightUpperLidRef.current) {
      leftUpperLidRef.current.rotation.x = damp(leftUpperLidRef.current.rotation.x, THREE.MathUtils.lerp(upperRest, 0.22, blinkAmt), 18);
      rightUpperLidRef.current.rotation.x = damp(rightUpperLidRef.current.rotation.x, THREE.MathUtils.lerp(upperRest, 0.22, blinkAmt), 18);
    }
    if (leftLowerLidRef.current && rightLowerLidRef.current) {
      leftLowerLidRef.current.rotation.x = damp(leftLowerLidRef.current.rotation.x, THREE.MathUtils.lerp(lowerRest, 0.72, blinkAmt), 14);
      rightLowerLidRef.current.rotation.x = damp(rightLowerLidRef.current.rotation.x, THREE.MathUtils.lerp(lowerRest, 0.72, blinkAmt), 14);
    }

    // Eye gaze
    const gx = pose === 'coding' ? Math.sin(t * 2.3) * 0.008 : pose === 'surprised' ? 0.011 : 0;
    const gy = pose === 'coding' ? -0.005 : 0.001;
    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = damp(leftPupilRef.current.position.x, gx, 12);
      rightPupilRef.current.position.x = damp(rightPupilRef.current.position.x, gx, 12);
      leftPupilRef.current.position.y = damp(leftPupilRef.current.position.y, gy, 12);
      rightPupilRef.current.position.y = damp(rightPupilRef.current.position.y, gy, 12);
    }

    // Brows
    const browY = pose === 'surprised' ? 0.118 : pose === 'coding' ? 0.072 : 0.092;
    const browTilt = pose === 'coding' ? 0.14 : pose === 'surprised' ? -0.18 : -0.1;
    if (browLeftRef.current && browRightRef.current) {
      browLeftRef.current.position.y = damp(browLeftRef.current.position.y, browY, 11);
      browRightRef.current.position.y = damp(browRightRef.current.position.y, browY, 11);
      browLeftRef.current.rotation.z = damp(browLeftRef.current.rotation.z, -browTilt, 11);
      browRightRef.current.rotation.z = damp(browRightRef.current.rotation.z, browTilt, 11);
    }

    // Animated talking mouth
    const speaking =
      pose === 'talk' ||
      pose === 'wave' ||
      pose === 'gestureIn' ||
      pose === 'pointDesk' ||
      pose === 'pointShelf';
    const talkOpen = speaking ? Math.max(0, Math.sin(t * 12.2) * 0.55 + Math.sin(t * 18.1) * 0.45) : 0;

    if (mouthSmileRef.current && mouthOpenRef.current && mouthTeethRef.current && mouthORef.current) {
      const surprised = pose === 'surprised';
      mouthORef.current.visible = surprised;
      mouthSmileRef.current.visible = !surprised;
      mouthOpenRef.current.visible = !surprised && (talkOpen > 0.22 || pose === 'wave');
      mouthTeethRef.current.visible = !surprised && (talkOpen > 0.34 || pose === 'wave');
      mouthSmileRef.current.scale.x = damp(mouthSmileRef.current.scale.x, pose === 'coding' ? 0.65 : 1.1, 9);
      mouthSmileRef.current.scale.y = damp(mouthSmileRef.current.scale.y, pose === 'coding' ? 0.38 : 0.92 + talkOpen * 0.2, 12);
      if (mouthOpenRef.current.visible) {
        mouthOpenRef.current.scale.y = damp(mouthOpenRef.current.scale.y, 0.35 + talkOpen * 0.65, 16);
      }
    }
  });

  return (
    <group ref={rootRef} position={[-0.58, 0, -0.56]} rotation={[0, Math.PI, 0]}>
      <group ref={hipRef} position={[0, 0.48, 0]}>
        {/* LEFT LEG (Hip -> Thigh -> Knee -> Calf -> Foot) */}
        <group ref={leftHipRef} position={[-0.095, 0, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.22, 6, 12]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.34, 0]}>
            <mesh position={[0, -0.21, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.3, 6, 12]} />
              <meshToonMaterial color={pantsColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, -0.41, 0.045]} scale={[1, 0.68, 1.38]} castShadow>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshToonMaterial color="#EFE6D8" gradientMap={grad3} />
              <Outlines thickness={0.009} color={INK_COLOR} />
            </mesh>
          </group>
        </group>

        {/* RIGHT LEG */}
        <group ref={rightHipRef} position={[0.095, 0, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.22, 6, 12]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.34, 0]}>
            <mesh position={[0, -0.21, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.3, 6, 12]} />
              <meshToonMaterial color={pantsColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, -0.41, 0.045]} scale={[1, 0.68, 1.38]} castShadow>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshToonMaterial color="#EFE6D8" gradientMap={grad3} />
              <Outlines thickness={0.009} color={INK_COLOR} />
            </mesh>
          </group>
        </group>

        {/* TORSO */}
        <group ref={torsoRef} position={[0, 0.28, 0]}>
          <mesh scale={[1.06, 1.0, 0.86]} castShadow receiveShadow>
            <capsuleGeometry args={[0.185, 0.25, 10, 18]} />
            <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
            <Outlines thickness={0.012} color={INK_COLOR} />
          </mesh>
          <mesh position={[0, -0.17, 0]} scale={[1.07, 1, 0.88]}>
            <cylinderGeometry args={[0.188, 0.195, 0.065, 18]} />
            <meshToonMaterial color={sweaterTrim} gradientMap={grad3} />
            <Outlines thickness={0.009} color={INK_COLOR} />
          </mesh>
          <mesh position={[0, 0.22, 0.01]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.118, 0.036, 10, 20]} />
            <meshToonMaterial color={sweaterTrim} gradientMap={grad3} />
          </mesh>
          <mesh position={[0, 0.236, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.095, 0.016, 8, 20]} />
            <meshToonMaterial color={innerCollar} gradientMap={grad3} />
          </mesh>
          {/* Delicate gold pendant */}
          <mesh position={[0, 0.215, 0.08]} rotation={[Math.PI / 2.6, 0, 0]}>
            <torusGeometry args={[0.068, 0.004, 6, 18, Math.PI * 1.1]} />
            <meshBasicMaterial color="#E9BC6F" />
          </mesh>
          <mesh position={[0, 0.175, 0.148]}>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshBasicMaterial color="#E9BC6F" />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.29, 0.005]}>
            <cylinderGeometry args={[0.056, 0.068, 0.125, 14]} />
            <meshToonMaterial color={skinColor} gradientMap={grad3} />
            <Outlines thickness={0.008} color={INK_COLOR} />
          </mesh>

          {/* LEFT ARM */}
          <group ref={leftShoulderRef} position={[-0.22, 0.16, 0.01]}>
            <mesh castShadow>
              <sphereGeometry args={[0.076, 12, 12]} />
              <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.16, 6, 12]} />
              <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -0.22, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.054, 10, 10]} />
                <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
              </mesh>
              <mesh position={[0, -0.1, 0]} castShadow>
                <capsuleGeometry args={[0.052, 0.14, 6, 12]} />
                <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
                <Outlines thickness={0.01} color={INK_COLOR} />
              </mesh>
              <mesh position={[0, -0.185, 0]}>
                <cylinderGeometry args={[0.049, 0.046, 0.042, 12]} />
                <meshToonMaterial color={sweaterTrim} gradientMap={grad3} />
              </mesh>
              <group ref={leftWristRef}>
                <StylizedHand
                  side="left"
                  skinColor={skinColor}
                  gradientMap={grad3}
                  fingerGroupRef={leftFingersRef}
                />
              </group>
            </group>
          </group>

          {/* RIGHT ARM */}
          <group ref={rightShoulderRef} position={[0.22, 0.16, 0.01]}>
            <mesh castShadow>
              <sphereGeometry args={[0.076, 12, 12]} />
              <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, -0.11, 0]} castShadow>
              <capsuleGeometry args={[0.058, 0.16, 6, 12]} />
              <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -0.22, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.054, 10, 10]} />
                <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
              </mesh>
              <mesh position={[0, -0.1, 0]} castShadow>
                <capsuleGeometry args={[0.052, 0.14, 6, 12]} />
                <meshToonMaterial color={sweaterColor} gradientMap={grad3} />
                <Outlines thickness={0.01} color={INK_COLOR} />
              </mesh>
              <mesh position={[0, -0.185, 0]}>
                <cylinderGeometry args={[0.049, 0.046, 0.042, 12]} />
                <meshToonMaterial color={sweaterTrim} gradientMap={grad3} />
              </mesh>
              <group ref={rightWristRef}>
                <StylizedHand
                  side="right"
                  skinColor={skinColor}
                  gradientMap={grad3}
                  fingerGroupRef={rightFingersRef}
                />
              </group>
            </group>
          </group>

          {/* HEAD */}
          <group ref={headRef} position={[0, 0.51, 0.02]}>
            <mesh scale={[1.02, 1.04, 0.96]} castShadow receiveShadow>
              <sphereGeometry args={[0.212, 26, 26]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
              <Outlines thickness={0.012} color={INK_COLOR} />
            </mesh>
            <mesh position={[-0.088, -0.055, 0.07]} scale={[1.15, 0.88, 0.95]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
            </mesh>
            <mesh position={[0.088, -0.055, 0.07]} scale={[1.15, 0.88, 0.95]}>
              <sphereGeometry args={[0.1, 14, 14]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
            </mesh>
            <mesh position={[0, -0.125, 0.068]} scale={[0.92, 0.72, 0.85]}>
              <sphereGeometry args={[0.11, 14, 14]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
            </mesh>

            {/* Ears + gold hoops */}
            <mesh position={[-0.212, -0.01, -0.015]} scale={[0.62, 1, 0.82]}>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>
            <mesh position={[0.212, -0.01, -0.015]} scale={[0.62, 1, 0.82]}>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>
            <mesh position={[-0.222, -0.058, -0.01]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.024, 0.0055, 6, 16]} />
              <meshBasicMaterial color="#E9BC6F" />
            </mesh>
            <mesh position={[0.222, -0.058, -0.01]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.024, 0.0055, 6, 16]} />
              <meshBasicMaterial color="#E9BC6F" />
            </mesh>

            {/* Cel-shaded shaggy hair */}
            <mesh position={[0, 0.065, -0.045]} scale={[1.08, 1.06, 1.04]} castShadow>
              <sphereGeometry args={[0.218, 22, 20]} />
              <meshToonMaterial color={hairColor} gradientMap={grad3} />
              <Outlines thickness={0.012} color={INK_COLOR} />
            </mesh>
            <group ref={hairBackRef}>
              {locks.slice(4).map((l, i) => (
                <HairLock key={`back-${i}`} points={l.points} radius={l.radius} color={hairColor} />
              ))}
            </group>
            <group ref={bangsRef}>
              {locks.slice(0, 4).map((l, i) => (
                <HairLock key={`bang-${i}`} points={l.points} radius={l.radius} color={hairColor} />
              ))}
            </group>
            <mesh ref={strayHairRef} position={[0.035, 0.305, 0.02]} rotation={[0.15, 0, 0.38]} castShadow>
              <capsuleGeometry args={[0.016, 0.075, 5, 10]} />
              <meshToonMaterial color={hairColor} gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>

            {/* Eyes */}
            <StylizedEye
              side="left"
              pupilRef={leftPupilRef}
              upperLidRef={leftUpperLidRef}
              lowerLidRef={leftLowerLidRef}
              skinColor={skinColor}
            />
            <StylizedEye
              side="right"
              pupilRef={rightPupilRef}
              upperLidRef={rightUpperLidRef}
              lowerLidRef={rightLowerLidRef}
              skinColor={skinColor}
            />

            {/* Inked arched eyebrows */}
            <group ref={browLeftRef} position={[-0.076, 0.088, 0.198]}>
              <mesh rotation={[0, -0.15, 0.08]}>
                <torusGeometry args={[0.038, 0.0086, 6, 14, Math.PI * 0.72]} />
                <meshBasicMaterial color={INK_COLOR} />
              </mesh>
            </group>
            <group ref={browRightRef} position={[0.076, 0.088, 0.198]}>
              <mesh rotation={[0, 0.15, Math.PI * 0.28]}>
                <torusGeometry args={[0.038, 0.0086, 6, 14, Math.PI * 0.72]} />
                <meshBasicMaterial color={INK_COLOR} />
              </mesh>
            </group>

            {/* Thin round glasses */}
            <group position={[0, 0.024, 0.222]}>
              <mesh position={[-0.074, 0, 0]}>
                <torusGeometry args={[0.058, 0.0056, 6, 24]} />
                <meshBasicMaterial color="#2D201A" />
              </mesh>
              <mesh position={[0.074, 0, 0]}>
                <torusGeometry args={[0.058, 0.0056, 6, 24]} />
                <meshBasicMaterial color="#2D201A" />
              </mesh>
              <mesh position={[0, 0.006, 0.002]}>
                <boxGeometry args={[0.036, 0.0065, 0.0065]} />
                <meshBasicMaterial color="#2D201A" />
              </mesh>
              <mesh position={[-0.165, 0.004, -0.11]} rotation={[0, -0.35, 0]}>
                <boxGeometry args={[0.006, 0.006, 0.22]} />
                <meshBasicMaterial color="#2D201A" />
              </mesh>
              <mesh position={[0.165, 0.004, -0.11]} rotation={[0, 0.35, 0]}>
                <boxGeometry args={[0.006, 0.006, 0.22]} />
                <meshBasicMaterial color="#2D201A" />
              </mesh>
            </group>

            {/* Soft cel blush */}
            <mesh position={[-0.125, -0.036, 0.164]} scale={[1.35, 0.72, 0.35]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshBasicMaterial color="#D97862" transparent opacity={0.34} depthWrite={false} />
            </mesh>
            <mesh position={[0.125, -0.036, 0.164]} scale={[1.35, 0.72, 0.35]}>
              <sphereGeometry args={[0.032, 10, 10]} />
              <meshBasicMaterial color="#D97862" transparent opacity={0.34} depthWrite={false} />
            </mesh>

            {/* Nose */}
            <mesh position={[0, -0.018, 0.214]} scale={[1.12, 0.84, 0.9]}>
              <sphereGeometry args={[0.02, 10, 10]} />
              <meshToonMaterial color="#7C482C" gradientMap={grad3} />
              <Outlines thickness={0.004} color={INK_COLOR} />
            </mesh>

            {/* Animated mouth */}
            <group position={[0, -0.068, 0.196]}>
              <mesh ref={mouthOpenRef} visible={false} position={[0, -0.006, -0.002]} scale={[1, 0.55, 0.4]}>
                <sphereGeometry args={[0.034, 12, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
                <meshBasicMaterial color="#4D1A18" />
              </mesh>
              <mesh ref={mouthTeethRef} visible={false} position={[0, -0.005, 0.01]} scale={[1, 0.36, 0.25]}>
                <boxGeometry args={[0.044, 0.024, 0.016]} />
                <meshBasicMaterial color="#FFFBF5" />
              </mesh>
              <mesh ref={mouthSmileRef} rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.042, 0.0074, 6, 18, Math.PI]} />
                <meshBasicMaterial color={INK_COLOR} />
              </mesh>
              <mesh ref={mouthORef} visible={false} position={[0, -0.006, 0.012]} scale={[0.85, 1.15, 0.6]}>
                <torusGeometry args={[0.02, 0.0076, 8, 16]} />
                <meshBasicMaterial color={INK_COLOR} />
              </mesh>
            </group>

            {showExclamation && (
              <Html position={[0.26, 0.42, 0]} center distanceFactor={5.8} zIndexRange={[10, 0]}>
                <div className="animate-bounce select-none rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-3 py-0.5 font-display text-xl font-bold text-[#261C17] shadow-soft">
                  !
                </div>
              </Html>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
