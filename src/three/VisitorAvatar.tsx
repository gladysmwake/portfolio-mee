import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { INK_COLOR, getToonGradient } from './toonMaterials';

export type VisitorPose =
  | 'outside'
  | 'wave'
  | 'walk'
  | 'pullChair'
  | 'sit'
  | 'ask'
  | 'nod'
  | 'lookDesk'
  | 'lookShelf'
  | 'clap';

export interface VisitorMotion {
  x: number;
  z: number;
  rotY: number;
  pose: VisitorPose;
  visible: boolean;
}

interface VisitorAvatarProps {
  motionRef: React.MutableRefObject<VisitorMotion>;
  showLabel?: boolean;
}

/**
 * Stylized cel-shaded Visitor character representing whoever opened the portfolio.
 * Neutral warm aesthetic (mustard jacket, cream scarf, slate trousers) so anyone feels welcomed!
 */
export function VisitorAvatar({
  motionRef,
  showLabel = false,
}: VisitorAvatarProps) {
  const grad3 = useMemo(() => getToonGradient(3), []);
  const rootRef = useRef<THREE.Group>(null);
  const hipRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const scarfTailRef = useRef<THREE.Mesh>(null);
  const leftLidRef = useRef<THREE.Mesh>(null);
  const rightLidRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);

  const jacketColor = '#D99B4E';
  const scarfColor = '#F3EAD9';
  const skinColor = '#C49A78';
  const hairColor = '#3A2B24';
  const pantsColor = '#344754';

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { x, z, rotY: rotationY, pose, visible } = motionRef.current;
    const damp = (curr: number, target: number, speed = 8) =>
      THREE.MathUtils.lerp(curr, target, 1 - Math.exp(-speed * dt));

    if (rootRef.current) {
      rootRef.current.visible = visible;
      if (!visible) return;
      rootRef.current.position.x = x;
      rootRef.current.position.z = z;
      const diff = Math.atan2(
        Math.sin(rotationY - rootRef.current.rotation.y),
        Math.cos(rotationY - rootRef.current.rotation.y)
      );
      rootRef.current.rotation.y += diff * (1 - Math.exp(-9.5 * dt));
    }

    const isStanding = pose === 'outside' || pose === 'wave' || pose === 'walk' || pose === 'pullChair';
    const isWalking = pose === 'walk' || pose === 'pullChair';

    const walkPhase = t * 9.2 + 1.1;
    const stride = isWalking ? Math.sin(walkPhase) : 0;
    const bounce = isWalking ? Math.abs(Math.sin(walkPhase)) * 0.04 : 0;

    if (hipRef.current) {
      hipRef.current.position.y = damp(
        hipRef.current.position.y,
        (isStanding ? 0.78 : 0.48) + bounce,
        9
      );
    }

    if (leftHipRef.current && rightHipRef.current && leftKneeRef.current && rightKneeRef.current) {
      if (isWalking) {
        leftHipRef.current.rotation.x = damp(leftHipRef.current.rotation.x, stride * 0.5, 13);
        rightHipRef.current.rotation.x = damp(rightHipRef.current.rotation.x, -stride * 0.5, 13);
        leftKneeRef.current.rotation.x = damp(leftKneeRef.current.rotation.x, Math.max(0, -stride) * 0.55, 13);
        rightKneeRef.current.rotation.x = damp(rightKneeRef.current.rotation.x, Math.max(0, stride) * 0.55, 13);
      } else if (isStanding) {
        leftHipRef.current.rotation.x = damp(leftHipRef.current.rotation.x, 0, 10);
        rightHipRef.current.rotation.x = damp(rightHipRef.current.rotation.x, 0, 10);
        leftKneeRef.current.rotation.x = damp(leftKneeRef.current.rotation.x, 0, 10);
        rightKneeRef.current.rotation.x = damp(rightKneeRef.current.rotation.x, 0, 10);
      } else {
        leftHipRef.current.rotation.x = damp(leftHipRef.current.rotation.x, -Math.PI / 2, 10);
        rightHipRef.current.rotation.x = damp(rightHipRef.current.rotation.x, -Math.PI / 2, 10);
        leftKneeRef.current.rotation.x = damp(leftKneeRef.current.rotation.x, Math.PI / 2, 10);
        rightKneeRef.current.rotation.x = damp(rightKneeRef.current.rotation.x, Math.PI / 2, 10);
      }
    }

    if (torsoRef.current) {
      torsoRef.current.position.y = 0.28 + Math.sin(t * 2 + 0.8) * 0.009;
      torsoRef.current.rotation.x = damp(
        torsoRef.current.rotation.x,
        pose === 'pullChair' ? 0.14 : pose === 'walk' ? 0.06 : pose === 'ask' ? 0.08 : 0.02,
        8
      );
      torsoRef.current.rotation.z = damp(
        torsoRef.current.rotation.z,
        isWalking ? stride * 0.035 : 0,
        8
      );
    }

    if (headRef.current) {
      let hx = 0;
      let hy = 0;
      let hz = 0;
      if (pose === 'nod') hx = 0.06 + Math.sin(t * 4.5) * 0.08;
      else if (pose === 'ask') {
        hx = -0.04;
        hz = 0.09;
      } else if (pose === 'lookDesk') {
        hy = -0.45;
        hx = 0.04;
      } else if (pose === 'lookShelf') {
        hy = -0.7;
      } else if (pose === 'wave') {
        hz = 0.06;
      }
      headRef.current.rotation.x = damp(headRef.current.rotation.x, hx, 7);
      headRef.current.rotation.y = damp(headRef.current.rotation.y, hy, 7);
      headRef.current.rotation.z = damp(headRef.current.rotation.z, hz, 7);
    }

    if (scarfTailRef.current) {
      scarfTailRef.current.rotation.x = 0.25 + (isWalking ? 0.22 : 0) + Math.sin(t * 3.1) * 0.08;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (pose === 'wave') {
        leftArmRef.current.rotation.x = damp(leftArmRef.current.rotation.x, -0.1, 8);
        rightArmRef.current.rotation.x = damp(rightArmRef.current.rotation.x, -2.05, 10);
        rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, -0.35 + Math.sin(t * 7.8) * 0.25, 12);
      } else if (pose === 'walk') {
        leftArmRef.current.rotation.x = damp(leftArmRef.current.rotation.x, -stride * 0.45, 12);
        rightArmRef.current.rotation.x = damp(rightArmRef.current.rotation.x, stride * 0.45, 12);
        rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, -0.1, 10);
      } else if (pose === 'pullChair') {
        leftArmRef.current.rotation.x = damp(leftArmRef.current.rotation.x, -0.95, 9);
        rightArmRef.current.rotation.x = damp(rightArmRef.current.rotation.x, -0.95, 9);
        rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, -0.12, 9);
      } else if (pose === 'ask') {
        leftArmRef.current.rotation.x = damp(leftArmRef.current.rotation.x, -0.58 + Math.sin(t * 3.4) * 0.08, 8);
        rightArmRef.current.rotation.x = damp(rightArmRef.current.rotation.x, -0.45, 8);
        rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, -0.18, 8);
      } else if (pose === 'clap') {
        const clap = Math.abs(Math.sin(t * 9.5));
        leftArmRef.current.rotation.x = damp(leftArmRef.current.rotation.x, -1.05, 12);
        rightArmRef.current.rotation.x = damp(rightArmRef.current.rotation.x, -1.05, 12);
        leftArmRef.current.rotation.z = damp(leftArmRef.current.rotation.z, -0.18 - clap * 0.22, 16);
        rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, 0.18 + clap * 0.22, 16);
      } else {
        leftArmRef.current.rotation.x = damp(leftArmRef.current.rotation.x, -0.35, 7);
        rightArmRef.current.rotation.x = damp(rightArmRef.current.rotation.x, -0.35, 7);
        rightArmRef.current.rotation.z = damp(rightArmRef.current.rotation.z, -0.14, 7);
      }
    }

    // Subtle natural blink offset from Gladys
    const blink = (t + 1.3) % 4.3 > 4.12 ? 0.2 : -0.95;
    if (leftLidRef.current && rightLidRef.current) {
      leftLidRef.current.rotation.x = damp(leftLidRef.current.rotation.x, blink, 18);
      rightLidRef.current.rotation.x = damp(rightLidRef.current.rotation.x, blink, 18);
    }
    if (mouthRef.current) {
      const talking = pose === 'ask';
      mouthRef.current.scale.y = damp(
        mouthRef.current.scale.y,
        talking ? 0.9 + Math.max(0, Math.sin(t * 12)) * 0.45 : 0.85,
        14
      );
    }
  });

  return (
    <group ref={rootRef} position={[3.32, 0, 0.55]} rotation={[0, -Math.PI / 2, 0]} visible={false}>
      <group ref={hipRef} position={[0, 0.78, 0]}>
        {/* LEFT LEG */}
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
              <meshToonMaterial color="#4B3A2F" gradientMap={grad3} />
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
              <meshToonMaterial color="#4B3A2F" gradientMap={grad3} />
              <Outlines thickness={0.009} color={INK_COLOR} />
            </mesh>
          </group>
        </group>

        {/* TORSO */}
        <group ref={torsoRef} position={[0, 0.28, 0]}>
          <mesh scale={[1.05, 1, 0.86]} castShadow>
            <capsuleGeometry args={[0.18, 0.25, 10, 18]} />
            <meshToonMaterial color={jacketColor} gradientMap={grad3} />
            <Outlines thickness={0.012} color={INK_COLOR} />
          </mesh>
          {/* Cozy scarf */}
          <mesh position={[0, 0.22, 0.01]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.125, 0.044, 10, 20]} />
            <meshToonMaterial color={scarfColor} gradientMap={grad3} />
            <Outlines thickness={0.009} color={INK_COLOR} />
          </mesh>
          <mesh ref={scarfTailRef} position={[0.07, 0.08, 0.16]} rotation={[0.25, 0, -0.14]} castShadow>
            <boxGeometry args={[0.065, 0.22, 0.025]} />
            <meshToonMaterial color={scarfColor} gradientMap={grad3} />
            <Outlines thickness={0.008} color={INK_COLOR} />
          </mesh>

          {/* Neck */}
          <mesh position={[0, 0.29, 0]}>
            <cylinderGeometry args={[0.055, 0.066, 0.12, 12]} />
            <meshToonMaterial color={skinColor} gradientMap={grad3} />
            <Outlines thickness={0.008} color={INK_COLOR} />
          </mesh>

          {/* Arms */}
          <group ref={leftArmRef} position={[-0.22, 0.16, 0.01]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.28, 6, 12]} />
              <meshToonMaterial color={jacketColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, -0.37, 0.01]} castShadow>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>
          </group>
          <group ref={rightArmRef} position={[0.22, 0.16, 0.01]}>
            <mesh position={[0, -0.18, 0]} castShadow>
              <capsuleGeometry args={[0.056, 0.28, 6, 12]} />
              <meshToonMaterial color={jacketColor} gradientMap={grad3} />
              <Outlines thickness={0.01} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, -0.37, 0.01]} castShadow>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>
          </group>

          {/* Head */}
          <group ref={headRef} position={[0, 0.5, 0.02]}>
            <mesh scale={[1, 1.03, 0.95]} castShadow>
              <sphereGeometry args={[0.2, 22, 22]} />
              <meshToonMaterial color={skinColor} gradientMap={grad3} />
              <Outlines thickness={0.012} color={INK_COLOR} />
            </mesh>
            {/* Friendly short swept hair cap */}
            <mesh position={[0, 0.075, -0.028]} scale={[1.06, 0.98, 1.04]} castShadow>
              <sphereGeometry args={[0.2, 18, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshToonMaterial color={hairColor} gradientMap={grad3} />
              <Outlines thickness={0.011} color={INK_COLOR} />
            </mesh>
            <mesh position={[0.02, 0.16, 0.12]} rotation={[0.3, 0, -0.25]} castShadow>
              <capsuleGeometry args={[0.055, 0.12, 5, 10]} />
              <meshToonMaterial color={hairColor} gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>

            {/* Clean toon eyes */}
            {[-0.068, 0.068].map((ex, i) => (
              <group key={i} position={[ex, 0.02, 0.178]}>
                <mesh scale={[1, 1.12, 0.6]}>
                  <sphereGeometry args={[0.036, 14, 14]} />
                  <meshBasicMaterial color="#FFFBF5" />
                </mesh>
                <mesh position={[0, 0, 0.018]}>
                  <sphereGeometry args={[0.021, 12, 12]} />
                  <meshBasicMaterial color="#1A1412" />
                </mesh>
                <mesh position={[-0.007, 0.008, 0.03]}>
                  <sphereGeometry args={[0.006, 6, 6]} />
                  <meshBasicMaterial color="#FFFFFF" />
                </mesh>
                <mesh
                  ref={i === 0 ? leftLidRef : rightLidRef}
                  position={[0, 0.002, 0.003]}
                  rotation={[-0.95, 0, 0]}
                  scale={[1.1, 1.18, 0.72]}
                >
                  <sphereGeometry args={[0.038, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                  <meshToonMaterial color={skinColor} gradientMap={grad3} />
                </mesh>
              </group>
            ))}

            {/* Warm smile */}
            <mesh ref={mouthRef} position={[0, -0.065, 0.186]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.034, 0.0066, 6, 16, Math.PI]} />
              <meshBasicMaterial color={INK_COLOR} />
            </mesh>

            {showLabel && (
              <Html position={[0, 0.36, 0]} center distanceFactor={6} zIndexRange={[10, 0]}>
                <span className="whitespace-nowrap rounded-full border border-[#261C17] bg-[#D99B4E] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#261C17] shadow-card">
                  You
                </span>
              </Html>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
