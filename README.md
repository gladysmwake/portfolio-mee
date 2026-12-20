# The World of Gladys — Interactive 3D & Classic Portfolio

An interactive portfolio for **Gladys Mwake** (Backend Development · UI/UX Design · Software Engineering) built around two connected experiences sharing one data source:

1. **3D Studio (Animated Episode Mode)** — A cel-shaded 3D workspace where Gladys is coding at her desk. Visitors can ring the doorbell to trigger an animated sequence: she walks over, opens the door, welcomes the visitor in, and both pull up chairs to talk through her thinking, projects, background, and contact options.
2. **Classic View (Recruiter Mode)** — A fast, readable editorial portfolio with a one-click toggle in the top bar, featuring **How I Think**, **Selected Work** (including a live link to [MindBloom](https://mindbloom-app-two.vercel.app/)), **Technical Toolkit**, **Background**, and an ATS-friendly **Print / Save PDF CV**.

---

## Features

- **Cel-Shaded 3D Studio** (`Three.js` + `@react-three/fiber` + `@react-three/drei`) with custom 3-step toon ramps and espresso ink outlines.
- **Choreographed Doorbell Episode** — Gladys types at her desk, reacts to the doorbell, walks across the room, opens a hinged door, welcomes the Visitor character, and sits down for a two-character conversation.
- **Web Audio Sound Effects** — Synthesized doorbell chime, keyboard clicks, footsteps, door latch/creak, chair slide, and UI chimes (zero external audio asset dependencies, toggleable in the top bar).
- **Help MindBloom Bloom** — A 15-second interactive floating-bubble mini-game introducing MindBloom's calm-over-noise philosophy and linking directly to the live app.
- **Real Contact & Meetup Booking** — Send a message directly to email, copy email, book a time slot in EAT (UTC+3), open a pre-filled Google Calendar event, or download a `.ics` calendar invite.
- **Drop-In Custom `.glb` Avatar Loader** — Ready for rigged **VRoid Studio**, **Avaturn**, or **MetaPerson** + **Mixamo** characters via `src/three/RiggedAvatarSlot.tsx` (see `public/models/README.md`).

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **3D & Animation:** Three.js, React Three Fiber, Drei, custom `EpisodeChoreographer` & spring physics
- **State:** Zustand
- **Audio:** Web Audio API (`src/audio/soundEngine.ts`)

---

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

### Optional Email Form Key
Contact and meetup requests work out of the box via FormSubmit (the first submission sends a one-time activation email to the configured address). To use Web3Forms instead, copy `.env.example` to `.env` and set `VITE_WEB3FORMS_KEY`.
