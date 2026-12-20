# Custom Rigged 3D Avatars (Option C — Step 2)

This folder is wired into `src/three/RiggedAvatarSlot.tsx` and automatically converts any imported `.glb` model into the site's **cel-shaded toon style**.

## Where to export your character
*(Note: Ready Player Me shut down on January 31, 2026.)*
- **VRoid Studio** (free Windows desktop app) — best for stylized/cartoon shaggy hair, sweaters, and expressive eyes. Export `.vrm`, then convert to `.glb` in Blender.
- **Avaturn** (web app) — fastest selfie-to-3D likeness, exports Mixamo-ready `.glb`.
- **MetaPerson** (web app) — selfie-to-3D alternative with clean humanoid rigs.

## Recommended Mixamo animation clips to embed in `gladys.glb`
Name each NLA track / clip inside Blender before exporting `.glb`:
- `typing` — sitting & typing at the desk
- `surprised` — hearing the doorbell
- `walk` — walking across the room to the door and back
- `opendoor` — reaching for the handle and opening the door
- `wave` — welcoming the visitor
- `sit` — sitting during the conversation
- `talk` — conversational hand gestures

## Wiring it up
1. Save your file as `public/models/gladys.glb` (optional: `public/models/visitor.glb`).
2. Optimize with `gltf-transform optimize gladys.glb gladys-opt.glb --draco --ktx2`.
3. Flip `USE_CUSTOM_GLADYS_GLB = true` inside `src/three/RoomScene.tsx`.
