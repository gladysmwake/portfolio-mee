import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { applyToonStyleToGLTF } from './toonMaterials';

export interface RiggedAvatarSlotProps {
  /** Public path to the exported .glb file (e.g. "/models/gladys.glb"). */
  url: string;
  /** Preferred Mixamo/Blender animation clip name to crossfade into. */
  clipName: string;
  /** World-space position of the character's feet. */
  position: [number, number, number];
  /** Facing angle around Y axis (radians). */
  rotationY: number;
  /** Uniform scale adjustment for VRoid/Avaturn/MetaPerson exports. */
  scale?: number;
  /** Fallback procedural character rendered if no .glb file exists yet. */
  fallback: React.ReactNode;
}

class ModelErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function LoadedGLBCharacter({
  url,
  clipName,
  position,
  rotationY,
  scale = 1,
}: Omit<RiggedAvatarSlotProps, 'fallback'>) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(url);
  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    applyToonStyleToGLTF(copy, 3);
    return copy;
  }, [scene]);

  const { actions, names } = useAnimations(animations, groupRef);

  // Match desired logical state against Mixamo / VRoid / custom clip names
  useEffect(() => {
    if (!names.length) return;
    const lowered = clipName.toLowerCase();
    const matched =
      names.find((n) => n.toLowerCase() === lowered) ||
      names.find((n) => n.toLowerCase().includes(lowered)) ||
      names.find((n) => n.toLowerCase().includes('idle')) ||
      names[0];

    const action = actions[matched];
    if (!action) return;
    action.reset().fadeIn(0.28).play();
    return () => {
      action.fadeOut(0.28);
    };
  }, [actions, names, clipName]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-6 * dt);
    groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, position[0], k);
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, position[1], k);
    groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, position[2], k);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, rotationY, k);
  });

  return (
    <group ref={groupRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * Drop-in slot for a rigged VRoid Studio, Avaturn, MetaPerson, or Blender .glb character.
 * Automatically applies our cel-shaded toon gradient ramp on load.
 * If the .glb is not yet added, renders the animated procedural toon character seamlessly.
 */
export function RiggedAvatarSlot(props: RiggedAvatarSlotProps) {
  return (
    <ModelErrorBoundary fallback={props.fallback}>
      <Suspense fallback={props.fallback}>
        <LoadedGLBCharacter
          url={props.url}
          clipName={props.clipName}
          position={props.position}
          rotationY={props.rotationY}
          scale={props.scale}
        />
      </Suspense>
    </ModelErrorBoundary>
  );
}
