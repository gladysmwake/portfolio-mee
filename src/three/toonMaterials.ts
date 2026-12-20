import * as THREE from 'three';

let cachedThreeStep: THREE.DataTexture | null = null;
let cachedTwoStep: THREE.DataTexture | null = null;

/** Crisp 3-step cartoon cel-shading ramp (shadow / midtone / lit). */
export function getToonGradient(steps: 2 | 3 = 3): THREE.DataTexture {
  if (steps === 2 && cachedTwoStep) return cachedTwoStep;
  if (steps === 3 && cachedThreeStep) return cachedThreeStep;

  const data =
    steps === 2
      ? new Uint8Array([
          132, 132, 132, 255,
          255, 255, 255, 255,
        ])
      : new Uint8Array([
          126, 126, 126, 255,
          196, 196, 196, 255,
          255, 255, 255, 255,
        ]);

  const tex = new THREE.DataTexture(data, steps, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;

  if (steps === 2) cachedTwoStep = tex;
  else cachedThreeStep = tex;
  return tex;
}

/** Warm espresso ink color — softer & more cinematic than pure black. */
export const INK_COLOR = '#261C17';

/**
 * Converts any imported PBR GLB scene (VRoid Studio, Avaturn, MetaPerson, Blender)
 * into matching cel-shaded MeshToonMaterials while preserving its original textures.
 */
export function applyToonStyleToGLTF(root: THREE.Object3D, steps: 2 | 3 = 3): void {
  const gradientMap = getToonGradient(steps);

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const convert = (mat: THREE.Material): THREE.Material => {
      if (mat instanceof THREE.MeshToonMaterial) return mat;
      const src = mat as THREE.MeshStandardMaterial;
      return new THREE.MeshToonMaterial({
        name: src.name,
        color: src.color ? src.color.clone() : new THREE.Color('#ffffff'),
        map: src.map ?? null,
        gradientMap,
        transparent: src.transparent,
        opacity: src.opacity,
        side: src.side,
        emissive: src.emissive ? src.emissive.clone() : new THREE.Color('#000000'),
        emissiveIntensity: src.emissiveIntensity ?? 0,
      });
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(convert);
    } else if (mesh.material) {
      mesh.material = convert(mesh.material);
    }
  });
}
