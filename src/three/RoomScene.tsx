import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, Float, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { STORY_CHAPTERS } from '../data/portfolio';
import { useExperienceStore } from '../store/useExperienceStore';
import { soundEngine } from '../audio/soundEngine';
import { GladysAvatar, CharacterMotion, GladysPose } from './GladysAvatar';
import { VisitorAvatar, VisitorMotion, VisitorPose } from './VisitorAvatar';
import { RiggedAvatarSlot } from './RiggedAvatarSlot';
import { INK_COLOR, getToonGradient } from './toonMaterials';
import {
  createCodeScreenTexture,
  createMindBloomScreenTexture,
  createCoastalArtPosterTexture,
  createCredentialsPosterTexture,
  createRugTexture,
  createWindowSkyTexture,
} from './textures';

/**
 * Flip to true once you place your exported VRoid Studio / Avaturn / MetaPerson
 * file at `public/models/gladys.glb` (see `public/models/README.md`).
 */
const USE_CUSTOM_GLADYS_GLB = false;

const GLADYS_DESK: [number, number] = [-0.58, -0.56];
const GLADYS_DOOR: [number, number] = [1.88, 0.52];
const GLADYS_ASIDE: [number, number] = [1.46, -0.1];

const VISITOR_OUTSIDE: [number, number] = [3.42, 0.55];
const VISITOR_ENTRY: [number, number] = [1.96, 0.55];
const VISITOR_CHAIR_GRAB: [number, number] = [1.48, -0.45];
const CHAIR2_REST: [number, number] = [1.32, -0.7];
const CHAIR2_SIT: [number, number] = [0.62, -0.34];

function smoothstep(t: number): number {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function lerpAngle(a: number, b: number, t: number): number {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a));
  return a + diff * t;
}

function headingBetween(x1: number, z1: number, x2: number, z2: number, fallback: number): number {
  const dx = x2 - x1;
  const dz = z2 - z1;
  if (Math.hypot(dx, dz) < 0.005) return fallback;
  return Math.atan2(dx, dz);
}

function FloatingDust() {
  const ref = useRef<THREE.Points>(null);
  const count = 40;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 4.6;
      arr[i * 3 + 1] = 0.5 + Math.random() * 2.3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.14) * 0.05;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.06;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.042} color="#FFE7B3" transparent opacity={0.6} depthWrite={false} />
    </points>
  );
}

function MugSteam() {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const cycle = (t * 0.5 + i * 0.33) % 1;
      m.position.y = 0.08 + cycle * 0.24;
      m.position.x = Math.sin(t * 2 + i) * 0.015;
      m.scale.setScalar(0.55 + cycle * 0.9);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.42;
    });
  });

  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshBasicMaterial color="#FFFBF5" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

interface ChairMotion {
  x: number;
  z: number;
  rotY: number;
}

function ToonChair({
  motionRef,
  color,
  grad3,
}: {
  motionRef: React.MutableRefObject<ChairMotion>;
  color: string;
  grad3: THREE.DataTexture;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = motionRef.current;
    const k = 1 - Math.exp(-8 * Math.min(delta, 0.05));
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, target.x, k);
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, target.z, k);
    const diff = Math.atan2(
      Math.sin(target.rotY - ref.current.rotation.y),
      Math.cos(target.rotY - ref.current.rotation.y)
    );
    ref.current.rotation.y += diff * k;
  });

  return (
    <group ref={ref} position={[motionRef.current.x, 0, motionRef.current.z]}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.34, 10]} />
        <meshToonMaterial color="#3A312C" gradientMap={grad3} />
        <Outlines thickness={0.01} color={INK_COLOR} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = (i / 5) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, ang, 0]}>
            <mesh position={[0.16, 0.08, 0]} rotation={[0, 0, -0.12]} castShadow>
              <boxGeometry args={[0.3, 0.03, 0.035]} />
              <meshToonMaterial color="#3A312C" gradientMap={grad3} />
            </mesh>
            <mesh position={[0.29, 0.035, 0]}>
              <sphereGeometry args={[0.032, 8, 8]} />
              <meshBasicMaterial color={INK_COLOR} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.43, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.08, 0.48]} />
        <meshToonMaterial color={color} gradientMap={grad3} />
        <Outlines thickness={0.014} color={INK_COLOR} />
      </mesh>
      <mesh position={[0, 0.74, -0.22]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.52, 0.075]} />
        <meshToonMaterial color={color} gradientMap={grad3} />
        <Outlines thickness={0.014} color={INK_COLOR} />
      </mesh>
    </group>
  );
}

/**
 * Single frame-accurate episode choreographer.
 * Drives Gladys, Visitor, both chairs, the hinged door, SFX, and camera on smooth
 * continuous curves with zero snapping or foot sliding.
 */
function EpisodeChoreographer({
  gladysRef,
  visitorRef,
  chair1Ref,
  chair2Ref,
  doorHingeRef,
}: {
  gladysRef: React.MutableRefObject<CharacterMotion>;
  visitorRef: React.MutableRefObject<VisitorMotion>;
  chair1Ref: React.MutableRefObject<ChairMotion>;
  chair2Ref: React.MutableRefObject<ChairMotion>;
  doorHingeRef: React.RefObject<THREE.Group>;
}) {
  const { camera, pointer } = useThree();
  const stage = useExperienceStore((s) => s.stage);
  const chapter = useExperienceStore((s) => s.chapter);
  const lineIndex = useExperienceStore((s) => s.lineIndex);
  const soundEnabled = useExperienceStore((s) => s.soundEnabled);
  const celebrating = useExperienceStore((s) => s.celebrating);
  const setStage = useExperienceStore((s) => s.setStage);

  const stageTimer = useRef(0);
  const lastStage = useRef(stage);
  const stepTimer = useRef(0);
  const doorSfxFired = useRef(false);
  const chairSfxFired = useRef(false);

  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const currentTarget = useRef(new THREE.Vector3(-0.55, 1.12, -0.8));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (lastStage.current !== stage) {
      lastStage.current = stage;
      stageTimer.current = 0;
      stepTimer.current = 0.14;
      doorSfxFired.current = false;
      chairSfxFired.current = false;
    }
    stageTimer.current += dt;
    const t = stageTimer.current;

    const g = gladysRef.current;
    const v = visitorRef.current;
    const c1 = chair1Ref.current;
    const c2 = chair2Ref.current;
    let doorTarget = 0;

    if (stage === 'coding') {
      g.x = GLADYS_DESK[0];
      g.z = GLADYS_DESK[1];
      g.rotY = Math.PI;
      g.pose = 'coding';
      c1.x = GLADYS_DESK[0];
      c1.z = GLADYS_DESK[1];
      c1.rotY = Math.PI;

      v.visible = false;
      v.x = VISITOR_OUTSIDE[0];
      v.z = VISITOR_OUTSIDE[1];
      v.rotY = -Math.PI / 2;
      v.pose = 'outside';

      c2.x = CHAIR2_REST[0];
      c2.z = CHAIR2_REST[1];
      c2.rotY = -0.78;
      doorTarget = 0;

      desiredPos.set(-1.32 + pointer.x * 0.16, 2.04 + pointer.y * 0.08, 2.38);
      desiredTarget.set(-0.55, 1.12, -1.06);
    } else if (stage === 'doorbell') {
      const p = smoothstep(t / 0.65);
      g.x = GLADYS_DESK[0];
      g.z = GLADYS_DESK[1];
      g.rotY = lerpAngle(Math.PI, 1.15, p);
      g.pose = 'surprised';
      c1.rotY = lerpAngle(Math.PI, 0.96, p);

      v.visible = true;
      v.x = VISITOR_OUTSIDE[0];
      v.z = VISITOR_OUTSIDE[1];
      v.pose = 'outside';
      doorTarget = 0;

      desiredPos.set(1.05 + pointer.x * 0.14, 1.98, 4.15);
      desiredTarget.set(0.35, 1.15, -0.15);

      if (t > 0.95) setStage('walkingToDoor');
    } else if (stage === 'walkingToDoor') {
      // Smooth continuous walk from desk -> door (0..2.1s), then stop & open door (2.1..3.1s)
      const walkEnd = 2.05;
      const walkP = smoothstep(t / walkEnd);
      const gx = THREE.MathUtils.lerp(GLADYS_DESK[0], GLADYS_DOOR[0], walkP);
      const gz = THREE.MathUtils.lerp(GLADYS_DESK[1], GLADYS_DOOR[1], walkP);
      const isMoving = t < walkEnd - 0.04;

      g.x = gx;
      g.z = gz;
      g.rotY = isMoving
        ? headingBetween(GLADYS_DESK[0], GLADYS_DESK[1], GLADYS_DOOR[0], GLADYS_DOOR[1], 1.15)
        : Math.PI / 2;
      g.pose = isMoving ? 'walk' : 'openDoor';

      c1.x = GLADYS_DESK[0];
      c1.z = GLADYS_DESK[1];
      c1.rotY = 0.96;

      v.visible = true;
      v.x = VISITOR_OUTSIDE[0];
      v.z = VISITOR_OUTSIDE[1];
      v.rotY = -Math.PI / 2;
      v.pose = 'outside';

      if (soundEnabled && isMoving) {
        stepTimer.current -= dt;
        if (stepTimer.current <= 0) {
          soundEngine.playFootstep();
          stepTimer.current = 0.34;
        }
      }
      if (t >= walkEnd) {
        if (soundEnabled && !doorSfxFired.current) {
          soundEngine.playDoorOpen();
          doorSfxFired.current = true;
        }
        doorTarget = -Math.PI * 0.56 * smoothstep((t - walkEnd) / 0.8);
      }

      // Smooth camera track follows Gladys right toward the doorway!
      desiredPos.set(
        THREE.MathUtils.lerp(0.65, 0.25, walkP) + pointer.x * 0.12,
        1.94,
        THREE.MathUtils.lerp(3.9, 3.25, walkP)
      );
      desiredTarget.set(
        THREE.MathUtils.lerp(0.45, 2.05, walkP),
        1.16,
        THREE.MathUtils.lerp(-0.1, 0.45, walkP)
      );

      if (t > 3.1) setStage('visitorEnters');
    } else if (stage === 'visitorEnters') {
      doorTarget = -Math.PI * 0.56;
      // Gladys steps smoothly aside (0..0.9s) and gestures "Come in!" (0.9..3.0s)
      const gAsideP = smoothstep(t / 0.9);
      g.x = THREE.MathUtils.lerp(GLADYS_DOOR[0], GLADYS_ASIDE[0], gAsideP);
      g.z = THREE.MathUtils.lerp(GLADYS_DOOR[1], GLADYS_ASIDE[1], gAsideP);
      g.rotY = gAsideP < 0.92
        ? headingBetween(GLADYS_DOOR[0], GLADYS_DOOR[1], GLADYS_ASIDE[0], GLADYS_ASIDE[1], 0.5)
        : 0.45;
      g.pose = gAsideP < 0.92 ? 'walk' : 'gestureIn';

      // Visitor waves (0..0.85s), then smoothly walks in through the open doorway (0.85..2.85s)
      v.visible = true;
      if (t < 0.85) {
        v.x = VISITOR_OUTSIDE[0];
        v.z = VISITOR_OUTSIDE[1];
        v.rotY = -Math.PI / 2;
        v.pose = 'wave';
      } else {
        const enterP = smoothstep((t - 0.85) / 1.9);
        v.x = THREE.MathUtils.lerp(VISITOR_OUTSIDE[0], VISITOR_ENTRY[0], enterP);
        v.z = THREE.MathUtils.lerp(VISITOR_OUTSIDE[1], VISITOR_ENTRY[1], enterP);
        v.rotY = -Math.PI / 2;
        v.pose = enterP < 0.96 ? 'walk' : 'wave';

        if (soundEnabled && enterP < 0.95) {
          stepTimer.current -= dt;
          if (stepTimer.current <= 0) {
            soundEngine.playFootstep();
            stepTimer.current = 0.36;
          }
        }
      }

      desiredPos.set(0.2 + pointer.x * 0.12, 1.92, 3.25);
      desiredTarget.set(2.05, 1.18, 0.42);

      if (t > 3.0) setStage('pullingChair');
    } else if (stage === 'pullingChair') {
      // Door swings smoothly back closed
      doorTarget = -Math.PI * 0.56 * (1 - smoothstep(t / 1.1));

      // Gladys walks back smoothly from aside -> desk (0..1.75s), then sits & waves (1.75..3.7s)
      const gBackP = smoothstep(t / 1.75);
      g.x = THREE.MathUtils.lerp(GLADYS_ASIDE[0], GLADYS_DESK[0], gBackP);
      g.z = THREE.MathUtils.lerp(GLADYS_ASIDE[1], GLADYS_DESK[1], gBackP);
      g.rotY = gBackP < 0.95
        ? headingBetween(GLADYS_ASIDE[0], GLADYS_ASIDE[1], GLADYS_DESK[0], GLADYS_DESK[1], -1.8)
        : 0.9;
      g.pose = gBackP < 0.95 ? 'walk' : 'wave';
      c1.rotY = gBackP < 0.95 ? 0.95 : 0.9;

      // Visitor Phase 1 (0..1.25s): walk to parked chair; Phase 2 (1.25..2.85s): pull chair alongside desk; Phase 3 (2.85+): sit!
      v.visible = true;
      if (t < 1.25) {
        const p1 = smoothstep(t / 1.25);
        v.x = THREE.MathUtils.lerp(VISITOR_ENTRY[0], VISITOR_CHAIR_GRAB[0], p1);
        v.z = THREE.MathUtils.lerp(VISITOR_ENTRY[1], VISITOR_CHAIR_GRAB[1], p1);
        v.rotY = headingBetween(VISITOR_ENTRY[0], VISITOR_ENTRY[1], VISITOR_CHAIR_GRAB[0], VISITOR_CHAIR_GRAB[1], -2.2);
        v.pose = 'walk';
        c2.x = CHAIR2_REST[0];
        c2.z = CHAIR2_REST[1];
        c2.rotY = -0.78;
      } else if (t < 2.9) {
        if (soundEnabled && !chairSfxFired.current) {
          soundEngine.playChairSlide();
          chairSfxFired.current = true;
        }
        const p2 = smoothstep((t - 1.25) / 1.6);
        c2.x = THREE.MathUtils.lerp(CHAIR2_REST[0], CHAIR2_SIT[0], p2);
        c2.z = THREE.MathUtils.lerp(CHAIR2_REST[1], CHAIR2_SIT[1], p2);
        c2.rotY = lerpAngle(-0.78, -1.08, p2);
        // Visitor stands right behind chair moving smoothly with it
        v.x = c2.x + 0.34;
        v.z = c2.z + 0.16;
        v.rotY = -1.08;
        v.pose = 'pullChair';
      } else {
        c2.x = CHAIR2_SIT[0];
        c2.z = CHAIR2_SIT[1];
        c2.rotY = -1.08;
        v.x = CHAIR2_SIT[0];
        v.z = CHAIR2_SIT[1];
        v.rotY = -1.08;
        v.pose = 'sit';
      }

      const camP = smoothstep(t / 3.0);
      desiredPos.set(
        THREE.MathUtils.lerp(0.25, 1.38, camP) + pointer.x * 0.14,
        1.92,
        THREE.MathUtils.lerp(3.25, 3.65, camP)
      );
      desiredTarget.set(
        THREE.MathUtils.lerp(1.7, 0.02, camP),
        1.08,
        THREE.MathUtils.lerp(0.25, -0.52, camP)
      );

      if (t > 3.55) setStage('conversing');
    } else {
      // 'conversing'
      doorTarget = 0;
      const active = STORY_CHAPTERS.find((c) => c.id === chapter) || STORY_CHAPTERS[0];
      const line = active.lines[lineIndex] || active.lines[0];

      g.x = GLADYS_DESK[0];
      g.z = GLADYS_DESK[1];
      v.visible = true;
      v.x = CHAIR2_SIT[0];
      v.z = CHAIR2_SIT[1];
      c1.x = GLADYS_DESK[0];
      c1.z = GLADYS_DESK[1];
      c2.x = CHAIR2_SIT[0];
      c2.z = CHAIR2_SIT[1];

      if (celebrating) {
        g.pose = 'celebrate';
        v.pose = 'clap';
        g.rotY = 0.85;
        c1.rotY = 0.85;
        v.rotY = -1.05;
        c2.rotY = -1.05;
      } else {
        g.pose = (line?.gladysMood ?? 'talk') as GladysPose;
        v.pose = (line?.visitorMood ?? 'nod') as VisitorPose;

        if (chapter === 'projects') {
          g.rotY = 2.65;
          c1.rotY = 2.65;
          v.rotY = -2.32;
          c2.rotY = -2.25;
        } else if (chapter === 'journey') {
          g.rotY = -1.25;
          c1.rotY = -1.25;
          v.rotY = -1.55;
          c2.rotY = -1.45;
        } else if (chapter === 'contact') {
          g.rotY = 0.82;
          c1.rotY = 0.82;
          v.rotY = -0.78;
          c2.rotY = -0.88;
        } else {
          g.rotY = 0.92;
          c1.rotY = 0.92;
          v.rotY = -1.1;
          c2.rotY = -1.1;
        }
      }

      const speakerNudge = line?.speaker === 'visitor' ? 0.16 : -0.14;
      desiredPos.set(
        active.cameraPos[0] + speakerNudge + pointer.x * 0.14,
        active.cameraPos[1] + pointer.y * 0.08,
        active.cameraPos[2]
      );
      desiredTarget.set(active.cameraTarget[0], active.cameraTarget[1], active.cameraTarget[2]);
    }

    // Smooth door swing
    if (doorHingeRef.current) {
      doorHingeRef.current.rotation.y = THREE.MathUtils.lerp(
        doorHingeRef.current.rotation.y,
        doorTarget,
        1 - Math.exp(-8 * dt)
      );
    }

    // Smooth cinematic camera glide
    const k = 1 - Math.exp(-3.6 * dt);
    camera.position.lerp(desiredPos, k);
    currentTarget.current.lerp(desiredTarget, k);
    camera.lookAt(currentTarget.current);
  });

  return null;
}

export function RoomScene() {
  const stage = useExperienceStore((s) => s.stage);
  const chapter = useExperienceStore((s) => s.chapter);
  const ringDoorbell = useExperienceStore((s) => s.ringDoorbell);
  const setChapter = useExperienceStore((s) => s.setChapter);
  const openProject = useExperienceStore((s) => s.openProject);
  const setGameOpen = useExperienceStore((s) => s.setGameOpen);
  const openContact = useExperienceStore((s) => s.openContact);
  const activeProjectId = useExperienceStore((s) => s.activeProjectId);
  const cvOpen = useExperienceStore((s) => s.cvOpen);
  const gameOpen = useExperienceStore((s) => s.gameOpen);
  const contactOpen = useExperienceStore((s) => s.contactOpen);
  const anyOverlayOpen = Boolean(activeProjectId || cvOpen || gameOpen || contactOpen);

  const grad3 = useMemo(() => getToonGradient(3), []);
  const doorHingeRef = useRef<THREE.Group>(null);
  const [hoveredProp, setHoveredProp] = useState<string | null>(null);

  const gladysMotionRef = useRef<CharacterMotion>({
    x: GLADYS_DESK[0],
    z: GLADYS_DESK[1],
    rotY: Math.PI,
    pose: 'coding',
  });
  const visitorMotionRef = useRef<VisitorMotion>({
    x: VISITOR_OUTSIDE[0],
    z: VISITOR_OUTSIDE[1],
    rotY: -Math.PI / 2,
    pose: 'outside',
    visible: false,
  });
  const chair1Ref = useRef<ChairMotion>({ x: GLADYS_DESK[0], z: GLADYS_DESK[1], rotY: Math.PI });
  const chair2Ref = useRef<ChairMotion>({ x: CHAIR2_REST[0], z: CHAIR2_REST[1], rotY: -0.78 });

  useEffect(() => {
    document.body.style.cursor = hoveredProp ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredProp]);

  const codeTex = useMemo(() => createCodeScreenTexture(), []);
  const mindBloomTex = useMemo(() => createMindBloomScreenTexture(), []);
  const posterCoastal = useMemo(() => createCoastalArtPosterTexture(), []);
  const posterTum = useMemo(() => createCredentialsPosterTexture(), []);
  const rugTex = useMemo(() => createRugTexture(), []);
  const skyTex = useMemo(() => createWindowSkyTexture(), []);

  useEffect(() => {
    return () => {
      codeTex.dispose();
      mindBloomTex.dispose();
      posterCoastal.dispose();
      posterTum.dispose();
      rugTex.dispose();
      skyTex.dispose();
    };
  }, [codeTex, mindBloomTex, posterCoastal, posterTum, rugTex, skyTex]);

  const gladysFallback = (
    <GladysAvatar motionRef={gladysMotionRef} showExclamation={!anyOverlayOpen && stage === 'doorbell'} />
  );

  return (
    <>
      <color attach="background" args={['#2E2620']} />
      <fog attach="fog" args={['#2E2620', 11, 24]} />

      <EpisodeChoreographer
        gladysRef={gladysMotionRef}
        visitorRef={visitorMotionRef}
        chair1Ref={chair1Ref}
        chair2Ref={chair2Ref}
        doorHingeRef={doorHingeRef}
      />

      {/* Crisp cel-shaded lighting rig */}
      <ambientLight intensity={0.72} color="#FFF4E4" />
      <hemisphereLight args={['#CDE0EE', '#856A4E', 0.48]} />
      <directionalLight
        position={[3.6, 5.8, 4.4]}
        intensity={1.35}
        color="#FFF1DC"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />
      <pointLight position={[-1.42, 1.4, -1.25]} intensity={1.85} distance={4.8} decay={2} color="#FFD08A" />
      <pointLight position={[3.6, 1.85, 0.55]} intensity={1.6} distance={4.2} decay={2} color="#FFE4BD" />

      <FloatingDust />

      {/* FLOOR & WOVEN RUG */}
      <group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.1]} receiveShadow>
          <planeGeometry args={[5.8, 4.6]} />
          <meshToonMaterial color="#A9825C" gradientMap={grad3} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.008, 0.25]} receiveShadow>
          <planeGeometry args={[3.5, 2.3]} />
          <meshToonMaterial map={rugTex} gradientMap={grad3} />
        </mesh>
      </group>

      {/* OUTSIDE HALLWAY ALCOVE */}
      <group position={[3.55, 0, 0.55]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 2.0]} />
          <meshToonMaterial color="#C8A27A" gradientMap={grad3} />
        </mesh>
        <mesh position={[0.75, 1.45, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[2.2, 3.0]} />
          <meshBasicMaterial color="#F6E3C3" />
        </mesh>
        <mesh position={[0, 1.45, -0.82]}>
          <boxGeometry args={[1.6, 3.0, 0.1]} />
          <meshToonMaterial color="#E6D2B5" gradientMap={grad3} />
        </mesh>
        <mesh position={[0, 1.45, 0.82]}>
          <boxGeometry args={[1.6, 3.0, 0.1]} />
          <meshToonMaterial color="#E6D2B5" gradientMap={grad3} />
        </mesh>
      </group>

      {/* CEL-SHADED WALLS */}
      <group>
        <mesh position={[0, 1.65, -1.95]} receiveShadow>
          <boxGeometry args={[5.76, 3.3, 0.16]} />
          <meshToonMaterial color="#F4ECDF" gradientMap={grad3} />
        </mesh>
        <mesh position={[0, 0.09, -1.86]}>
          <boxGeometry args={[5.6, 0.18, 0.04]} />
          <meshToonMaterial color="#6D4B34" gradientMap={grad3} />
          <Outlines thickness={0.008} color={INK_COLOR} />
        </mesh>

        <mesh position={[-2.8, 1.65, 0.15]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
          <boxGeometry args={[4.4, 3.3, 0.16]} />
          <meshToonMaterial color="#ECE1D0" gradientMap={grad3} />
        </mesh>
        <mesh position={[-2.71, 0.09, 0.15]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[4.2, 0.18, 0.04]} />
          <meshToonMaterial color="#6D4B34" gradientMap={grad3} />
        </mesh>

        {/* Right wall segments leaving real opening z: 0.06..1.04, y: 0..2.16 */}
        <mesh position={[2.8, 1.65, -0.99]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <boxGeometry args={[2.1, 3.3, 0.16]} />
          <meshToonMaterial color="#ECE1D0" gradientMap={grad3} />
        </mesh>
        <mesh position={[2.8, 1.65, 1.69]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <boxGeometry args={[1.3, 3.3, 0.16]} />
          <meshToonMaterial color="#ECE1D0" gradientMap={grad3} />
        </mesh>
        <mesh position={[2.8, 2.73, 0.55]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
          <boxGeometry args={[1.0, 1.14, 0.16]} />
          <meshToonMaterial color="#ECE1D0" gradientMap={grad3} />
        </mesh>
      </group>

      {/* WINDOW (Click to book meetup / open Contact!) */}
      <group
        position={[1.42, 1.72, -1.84]}
        onPointerOver={() => setHoveredProp('window')}
        onPointerOut={() => setHoveredProp(null)}
        onClick={() => openContact('meetup')}
      >
        <mesh castShadow>
          <boxGeometry args={[1.68, 1.48, 0.09]} />
          <meshToonMaterial color="#6A4933" gradientMap={grad3} />
          <Outlines thickness={0.014} color={INK_COLOR} />
        </mesh>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[1.48, 1.28]} />
          <meshBasicMaterial map={skyTex} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[0.05, 1.32, 0.04]} />
          <meshToonMaterial color="#6A4933" gradientMap={grad3} />
        </mesh>
        <mesh position={[0, 0.04, 0.06]}>
          <boxGeometry args={[1.5, 0.05, 0.04]} />
          <meshToonMaterial color="#6A4933" gradientMap={grad3} />
        </mesh>
        <mesh position={[0, -0.76, 0.12]} castShadow>
          <boxGeometry args={[1.82, 0.07, 0.28]} />
          <meshToonMaterial color="#7B563C" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <group position={[-0.55, -0.63, 0.12]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.09, 0.07, 0.16, 12]} />
            <meshToonMaterial color="#D48454" gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <mesh position={[0, 0.13, 0]} castShadow>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color="#4D8960" gradientMap={grad3} />
            <Outlines thickness={0.011} color={INK_COLOR} />
          </mesh>
        </group>
      </group>

      {/* CODING DESK, MONITORS & CLICKABLE ARCADE GAMEPAD */}
      <group position={[-0.58, 0, -1.38]}>
        <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.07, 0.86]} />
          <meshToonMaterial color="#8A6144" gradientMap={grad3} />
          <Outlines thickness={0.014} color={INK_COLOR} />
        </mesh>
        {[
          [-0.95, 0.37, -0.32],
          [0.95, 0.37, -0.32],
          [-0.95, 0.37, 0.32],
          [0.95, 0.37, 0.32],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <boxGeometry args={[0.07, 0.74, 0.07]} />
            <meshToonMaterial color="#4A3426" gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
        ))}

        <mesh position={[0.68, 0.37, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[0.48, 0.7, 0.68]} />
          <meshToonMaterial color="#6D4B34" gradientMap={grad3} />
          <Outlines thickness={0.014} color={INK_COLOR} />
        </mesh>
        {[0.56, 0.36, 0.16].map((y, i) => (
          <mesh key={i} position={[0.68, y, 0.37]}>
            <boxGeometry args={[0.18, 0.025, 0.025]} />
            <meshBasicMaterial color="#E6B86E" />
          </mesh>
        ))}

        {/* Left Monitor: Live Code */}
        <group
          position={[-0.28, 1.18, -0.18]}
          rotation={[0, 0.16, 0]}
          onPointerOver={() => setHoveredProp('code')}
          onPointerOut={() => setHoveredProp(null)}
          onClick={() => openProject('mindbloom')}
        >
          <mesh position={[0, -0.27, -0.02]} castShadow>
            <boxGeometry args={[0.07, 0.24, 0.06]} />
            <meshToonMaterial color="#2D3632" gradientMap={grad3} />
          </mesh>
          <mesh position={[0, -0.37, 0.02]}>
            <boxGeometry args={[0.26, 0.025, 0.18]} />
            <meshToonMaterial color="#2D3632" gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.78, 0.48, 0.04]} />
            <meshToonMaterial color="#26302B" gradientMap={grad3} />
            <Outlines thickness={0.013} color={INK_COLOR} />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <planeGeometry args={[0.72, 0.42]} />
            <meshBasicMaterial map={codeTex} />
          </mesh>
        </group>

        {/* Right Monitor: MindBloom Architecture */}
        <group
          position={[0.46, 1.14, -0.12]}
          rotation={[0, -0.32, 0]}
          onPointerOver={() => setHoveredProp('mindbloom')}
          onPointerOut={() => setHoveredProp(null)}
          onClick={() => openProject('mindbloom')}
        >
          <mesh position={[0, -0.25, -0.02]} castShadow>
            <boxGeometry args={[0.06, 0.2, 0.05]} />
            <meshToonMaterial color="#2D3632" gradientMap={grad3} />
          </mesh>
          <mesh position={[0, -0.34, 0.02]}>
            <boxGeometry args={[0.22, 0.022, 0.16]} />
            <meshToonMaterial color="#2D3632" gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.62, 0.42, 0.036]} />
            <meshToonMaterial color="#26302B" gradientMap={grad3} />
            <Outlines thickness={0.013} color={INK_COLOR} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.57, 0.37]} />
            <meshBasicMaterial map={mindBloomTex} />
          </mesh>
          {!anyOverlayOpen && stage === 'conversing' && chapter === 'projects' && (
            <Html position={[0, 0.34, 0]} center distanceFactor={5} zIndexRange={[10, 0]}>
              <button
                onClick={() => openProject('mindbloom')}
                className="whitespace-nowrap rounded-full border-2 border-[#261C17] bg-[#FAF6F0] px-3 py-1 text-xs font-semibold text-[#1F3A2E] shadow-soft transition hover:bg-[#F2CC8F]"
              >
                Inspect MindBloom ↗
              </button>
            </Html>
          )}
        </group>

        {/* Keyboard & Mouse */}
        <mesh position={[-0.08, 0.81, 0.16]} castShadow>
          <boxGeometry args={[0.54, 0.028, 0.19]} />
          <meshToonMaterial color="#2D3632" gradientMap={grad3} />
          <Outlines thickness={0.008} color={INK_COLOR} />
        </mesh>
        <mesh position={[-0.08, 0.826, 0.16]}>
          <boxGeometry args={[0.48, 0.01, 0.13]} />
          <meshToonMaterial color="#F2EAE0" gradientMap={grad3} />
        </mesh>
        <mesh position={[0.31, 0.81, 0.17]}>
          <capsuleGeometry args={[0.028, 0.04, 6, 10]} />
          <meshToonMaterial color="#425049" gradientMap={grad3} />
          <Outlines thickness={0.007} color={INK_COLOR} />
        </mesh>

        {/* CLICKABLE RETRO GAMEPAD -> Launches the "Ship the Feature" mini-game! */}
        <group
          position={[-0.6, 0.835, 0.24]}
          rotation={[0.05, 0.35, 0]}
          onPointerOver={() => setHoveredProp('game')}
          onPointerOut={() => setHoveredProp(null)}
          onClick={() => setGameOpen(true)}
        >
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.042, 0.13]} />
            <meshToonMaterial color="#E6B86E" gradientMap={grad3} />
            <Outlines thickness={0.009} color={INK_COLOR} />
          </mesh>
          <mesh position={[-0.07, 0.024, 0]}>
            <boxGeometry args={[0.05, 0.012, 0.016]} />
            <meshBasicMaterial color={INK_COLOR} />
          </mesh>
          <mesh position={[-0.07, 0.024, 0]}>
            <boxGeometry args={[0.016, 0.012, 0.05]} />
            <meshBasicMaterial color={INK_COLOR} />
          </mesh>
          <mesh position={[0.065, 0.026, 0.014]}>
            <cylinderGeometry args={[0.016, 0.016, 0.012, 10]} />
            <meshBasicMaterial color="#C97A4A" />
          </mesh>
          <mesh position={[0.095, 0.026, -0.014]}>
            <cylinderGeometry args={[0.016, 0.016, 0.012, 10]} />
            <meshBasicMaterial color="#2E6F52" />
          </mesh>
          {!anyOverlayOpen && stage === 'conversing' && (chapter === 'welcome' || chapter === 'about') && (
            <Html position={[0, 0.18, 0]} center distanceFactor={5.2} zIndexRange={[10, 0]}>
              <button
                onClick={() => setGameOpen(true)}
                className="whitespace-nowrap rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-3 py-1 text-[11px] font-bold text-[#261C17] shadow-soft transition hover:bg-[#FAF6F0]"
              >
                Play mini-game
              </button>
            </Html>
          )}
        </group>

        {/* Steaming Mug */}
        <group position={[0.58, 0.86, 0.22]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.056, 0.05, 0.125, 14]} />
            <meshToonMaterial color="#FAF6F0" gradientMap={grad3} />
            <Outlines thickness={0.009} color={INK_COLOR} />
          </mesh>
          <mesh position={[0.058, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.032, 0.009, 6, 14, Math.PI]} />
            <meshToonMaterial color="#FAF6F0" gradientMap={grad3} />
          </mesh>
          <MugSteam />
        </group>

        {/* Desk lamp */}
        <group position={[-0.84, 0.8, 0.06]}>
          <mesh position={[0, 0.015, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.12, 0.03, 14]} />
            <meshToonMaterial color="#2F5241" gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <mesh position={[0, 0.25, -0.04]} rotation={[0.14, 0, -0.1]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.48, 8]} />
            <meshToonMaterial color="#2F5241" gradientMap={grad3} />
          </mesh>
          <mesh position={[0.08, 0.49, 0.04]} rotation={[0.25, 0, -0.45]} castShadow>
            <coneGeometry args={[0.14, 0.18, 16, 1, true]} />
            <meshToonMaterial color="#E09456" side={THREE.DoubleSide} gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <mesh position={[0.11, 0.43, 0.05]}>
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshBasicMaterial color="#FFE7AE" />
          </mesh>
        </group>

        {/* Sticky notes */}
        {[
          [-0.9, 1.48, -0.44, '#F2CC8F', 0.08],
          [-0.72, 1.54, -0.44, '#D7E2D9', -0.06],
          [-0.81, 1.32, -0.44, '#F0B69A', -0.04],
        ].map(([x, y, z, color, rot], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]} rotation={[0, 0, rot as number]}>
            <planeGeometry args={[0.13, 0.13]} />
            <meshBasicMaterial color={color as string} />
          </mesh>
        ))}

        {/* Small book stack */}
        <mesh position={[-0.74, 0.825, -0.25]} castShadow>
          <boxGeometry args={[0.24, 0.055, 0.18]} />
          <meshToonMaterial color="#2E6F52" gradientMap={grad3} />
          <Outlines thickness={0.008} color={INK_COLOR} />
        </mesh>
        <mesh position={[-0.73, 0.875, -0.25]} rotation={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[0.21, 0.045, 0.16]} />
          <meshToonMaterial color="#D48454" gradientMap={grad3} />
          <Outlines thickness={0.008} color={INK_COLOR} />
        </mesh>
      </group>

      {/* BACK WALL MOMBASA PRINT */}
      <group position={[-1.92, 1.88, -1.85]}>
        <mesh castShadow>
          <boxGeometry args={[0.66, 0.84, 0.04]} />
          <meshToonMaterial color="#5A3C29" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.58, 0.76]} />
          <meshBasicMaterial map={posterCoastal} />
        </mesh>
      </group>

      {/* OPEN BOOKSHELF */}
      <group
        position={[-2.52, 0, -0.58]}
        rotation={[0, Math.PI / 2, 0]}
        onPointerOver={() => setHoveredProp('shelf')}
        onPointerOut={() => setHoveredProp(null)}
        onClick={() => setChapter('journey')}
      >
        <mesh position={[0, 1.05, -0.19]} receiveShadow>
          <boxGeometry args={[1.38, 2.1, 0.04]} />
          <meshToonMaterial color="#5A3C29" gradientMap={grad3} />
        </mesh>
        <mesh position={[-0.67, 1.05, 0]} castShadow>
          <boxGeometry args={[0.05, 2.1, 0.42]} />
          <meshToonMaterial color="#76513A" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <mesh position={[0.67, 1.05, 0]} castShadow>
          <boxGeometry args={[0.05, 2.1, 0.42]} />
          <meshToonMaterial color="#76513A" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <mesh position={[0, 2.08, 0]} castShadow>
          <boxGeometry args={[1.4, 0.05, 0.44]} />
          <meshToonMaterial color="#76513A" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <mesh position={[0, 0.09, 0]} castShadow>
          <boxGeometry args={[1.38, 0.18, 0.42]} />
          <meshToonMaterial color="#674630" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        {[0.58, 1.08, 1.58].map((y, idx) => (
          <mesh key={idx} position={[0, y, 0.01]} receiveShadow>
            <boxGeometry args={[1.3, 0.04, 0.38]} />
            <meshToonMaterial color="#8A6144" gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
        ))}
        {[
          [-0.46, 1.76, '#2E6F52', 0.32],
          [-0.36, 1.74, '#D48454', 0.28],
          [-0.26, 1.77, '#426678', 0.34],
          [-0.15, 1.73, '#E0B26F', 0.26],
          [-0.04, 1.75, '#FAF0DC', 0.3],
          [0.16, 1.26, '#1F3A2E', 0.32],
          [0.27, 1.24, '#D48454', 0.28],
          [0.38, 1.27, '#5E8A70', 0.34],
          [0.49, 1.25, '#E2C99A', 0.3],
          [-0.45, 0.77, '#D48454', 0.34],
          [-0.34, 0.79, '#2E6F52', 0.38],
          [-0.22, 0.75, '#426678', 0.3],
          [-0.1, 0.77, '#FAF0DC', 0.34],
        ].map(([x, y, c, h], i) => (
          <mesh key={i} position={[x as number, y as number, 0.03]} castShadow>
            <boxGeometry args={[0.088, h as number, 0.24]} />
            <meshToonMaterial color={c as string} gradientMap={grad3} />
            <Outlines thickness={0.008} color={INK_COLOR} />
          </mesh>
        ))}
        <group position={[0.38, 1.68, 0.04]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.095, 0.075, 0.16, 12]} />
            <meshToonMaterial color="#D48454" gradientMap={grad3} />
            <Outlines thickness={0.01} color={INK_COLOR} />
          </mesh>
          <mesh position={[0, 0.13, 0]} castShadow>
            <sphereGeometry args={[0.115, 10, 10]} />
            <meshToonMaterial color="#4D8960" gradientMap={grad3} />
            <Outlines thickness={0.011} color={INK_COLOR} />
          </mesh>
        </group>
        <mesh position={[0.32, 0.72, 0.04]} castShadow>
          <boxGeometry args={[0.42, 0.24, 0.28]} />
          <meshToonMaterial color="#D4B58C" gradientMap={grad3} />
          <Outlines thickness={0.01} color={INK_COLOR} />
        </mesh>
      </group>

      {/* EDUCATION & TRAINING POSTER */}
      <group
        position={[-2.7, 1.78, 0.72]}
        rotation={[0, Math.PI / 2, 0]}
        onPointerOver={() => setHoveredProp('poster')}
        onPointerOut={() => setHoveredProp(null)}
        onClick={() => setChapter('journey')}
      >
        <mesh castShadow>
          <boxGeometry args={[0.72, 0.92, 0.04]} />
          <meshToonMaterial color="#5A3C29" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[0.64, 0.84]} />
          <meshBasicMaterial map={posterTum} />
        </mesh>
      </group>

      {/* Potted monstera plant */}
      <group position={[-2.18, 0, -1.48]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.16, 0.44, 12]} />
          <meshToonMaterial color="#D48454" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        {[
          [0, 0.62, 0, 0.24],
          [-0.16, 0.56, 0.1, 0.18],
          [0.16, 0.68, -0.06, 0.19],
          [0.08, 0.78, 0.12, 0.17],
          [-0.12, 0.75, -0.1, 0.17],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <sphereGeometry args={[r, 10, 10]} />
            <meshToonMaterial color={i % 2 === 0 ? '#3F7A54' : '#569469'} gradientMap={grad3} />
            <Outlines thickness={0.012} color={INK_COLOR} />
          </mesh>
        ))}
      </group>

      {/* DOOR FRAME, REAL HINGED DOOR & DOORBELL */}
      <group position={[2.72, 0, 0.55]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[-0.54, 1.12, 0]} castShadow>
          <boxGeometry args={[0.1, 2.24, 0.18]} />
          <meshToonMaterial color="#5A3C29" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <mesh position={[0.54, 1.12, 0]} castShadow>
          <boxGeometry args={[0.1, 2.24, 0.18]} />
          <meshToonMaterial color="#5A3C29" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>
        <mesh position={[0, 2.22, 0]} castShadow>
          <boxGeometry args={[1.18, 0.12, 0.2]} />
          <meshToonMaterial color="#5A3C29" gradientMap={grad3} />
          <Outlines thickness={0.012} color={INK_COLOR} />
        </mesh>

        <group ref={doorHingeRef} position={[0.49, 0, 0]}>
          <group position={[-0.49, 0, 0]}>
            <mesh position={[0, 1.08, 0]} receiveShadow>
              <boxGeometry args={[0.98, 2.16, 0.06]} />
              <meshToonMaterial color="#8A5E3E" gradientMap={grad3} />
              <Outlines thickness={0.014} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, 1.54, 0.04]}>
              <boxGeometry args={[0.66, 0.72, 0.02]} />
              <meshToonMaterial color="#734E33" gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>
            <mesh position={[0, 0.66, 0.04]}>
              <boxGeometry args={[0.66, 0.72, 0.02]} />
              <meshToonMaterial color="#734E33" gradientMap={grad3} />
              <Outlines thickness={0.008} color={INK_COLOR} />
            </mesh>
            <mesh position={[-0.36, 1.04, 0.075]}>
              <sphereGeometry args={[0.048, 10, 10]} />
              <meshBasicMaterial color="#E9BC6F" />
            </mesh>
          </group>
        </group>

        <mesh position={[0, 0.015, 0.45]} receiveShadow>
          <boxGeometry args={[0.92, 0.025, 0.52]} />
          <meshToonMaterial color="#C89566" gradientMap={grad3} />
          <Outlines thickness={0.01} color={INK_COLOR} />
        </mesh>

        <group
          position={[-0.74, 1.28, 0.06]}
          onPointerOver={() => setHoveredProp('doorbell')}
          onPointerOut={() => setHoveredProp(null)}
          onClick={ringDoorbell}
        >
          <mesh>
            <boxGeometry args={[0.14, 0.22, 0.035]} />
            <meshToonMaterial color="#3A281C" gradientMap={grad3} />
            <Outlines thickness={0.009} color={INK_COLOR} />
          </mesh>
          <Float speed={3.2} floatIntensity={0.01} rotationIntensity={0}>
            <mesh position={[0, 0, 0.025]}>
              <cylinderGeometry args={[0.036, 0.036, 0.022, 14]} />
              <meshBasicMaterial color={stage === 'coding' ? '#FFD07A' : '#96C9AE'} />
            </mesh>
          </Float>
          {!anyOverlayOpen && stage === 'coding' && (
            <Html position={[0, 0.28, 0.1]} center distanceFactor={5.2} zIndexRange={[10, 0]}>
              <button
                onClick={ringDoorbell}
                className="whitespace-nowrap rounded-full border-2 border-[#261C17] bg-[#F2CC8F] px-3 py-1 text-xs font-bold text-[#261C17] shadow-soft transition hover:bg-[#FAF6F0]"
              >
                Ring doorbell
              </button>
            </Html>
          )}
          {!anyOverlayOpen && stage === 'doorbell' && (
            <Html position={[-0.1, 0.34, 0.1]} center distanceFactor={5.4} zIndexRange={[10, 0]}>
              <div className="rotate-[-6deg] whitespace-nowrap rounded-xl border-2 border-[#261C17] bg-[#F2CC8F] px-3.5 py-1 font-display text-sm font-bold text-[#261C17] shadow-soft">
                DING-DONG!
              </div>
            </Html>
          )}
        </group>
      </group>

      {/* BOTH STUDIO CHAIRS */}
      <ToonChair motionRef={chair1Ref} color="#D48454" grad3={grad3} />
      <ToonChair motionRef={chair2Ref} color="#6E8F7C" grad3={grad3} />

      {/* GLADYS (supports future VRoid/Avaturn GLB swap seamlessly!) */}
      {USE_CUSTOM_GLADYS_GLB ? (
        <RiggedAvatarSlot
          url="/models/gladys.glb"
          clipName={gladysMotionRef.current.pose}
          position={[gladysMotionRef.current.x, 0, gladysMotionRef.current.z]}
          rotationY={gladysMotionRef.current.rotY}
          fallback={gladysFallback}
        />
      ) : (
        gladysFallback
      )}

      {/* THE VISITOR ("You") */}
      <VisitorAvatar
        motionRef={visitorMotionRef}
        showLabel={!anyOverlayOpen && (stage === 'visitorEnters' || stage === 'conversing')}
      />
    </>
  );
}
