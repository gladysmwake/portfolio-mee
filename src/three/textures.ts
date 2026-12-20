import * as THREE from 'three';

export function createCodeScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#16211C';
  ctx.fillRect(0, 0, 640, 400);

  // Top bar
  ctx.fillStyle = '#1F2F28';
  ctx.fillRect(0, 0, 640, 34);
  ['#E07A5F', '#F2CC8F', '#81B29A'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(22 + i * 20, 17, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = '#9BB3A6';
  ctx.font = '14px monospace';
  ctx.fillText('mindbloom/api/checkins.ts', 95, 22);

  const lines = [
    { text: 'import { router } from "./router";', color: '#D7E2D9' },
    { text: 'import { requireConsent } from "./privacy";', color: '#81B29A' },
    { text: '', color: '#fff' },
    { text: 'router.post("/check-ins", requireConsent, async (req, res) => {', color: '#F2CC8F' },
    { text: '  const { mood, reflection } = req.body;', color: '#D7E2D9' },
    { text: '  const entry = await db.checkIns.create({', color: '#D7E2D9' },
    { text: '    userId: req.user.id,', color: '#9BB3A6' },
    { text: '    mood, encryptedNote: seal(reflection),', color: '#E8A87C' },
    { text: '    createdAt: new Date(),', color: '#9BB3A6' },
    { text: '  });', color: '#D7E2D9' },
    { text: '  return res.status(201).json({ ok: true, id: entry.id });', color: '#81B29A' },
    { text: '});', color: '#F2CC8F' },
    { text: '', color: '#fff' },
    { text: '// TODO: test mobile spacing after this route :)', color: '#6E8579' },
    { text: 'API listening on :4000 (200 OK)', color: '#81B29A' },
  ];

  ctx.font = '16px monospace';
  lines.forEach((line, idx) => {
    ctx.fillStyle = '#4A6156';
    ctx.fillText(String(idx + 1).padStart(2, ' '), 16, 68 + idx * 21);
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, 52, 68 + idx * 21);
  });

  ctx.fillStyle = '#F2CC8F';
  ctx.fillRect(352, 349, 10, 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMindBloomScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, 512, 360);

  ctx.fillStyle = '#1F3A2E';
  ctx.fillRect(0, 0, 512, 72);
  ctx.fillStyle = '#FAF6F0';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('MindBloom', 28, 45);
  ctx.fillStyle = '#D7E2D9';
  ctx.font = '13px monospace';
  ctx.fillText('UI/UX + BACKEND FLOW', 292, 43);

  const boxes = [
    { x: 28, y: 108, w: 132, h: 74, fill: '#D7E2D9', label: 'Expo UI', sub: 'Check-ins' },
    { x: 190, y: 108, w: 132, h: 74, fill: '#F2EBE0', label: 'Node + TS', sub: 'REST API' },
    { x: 352, y: 108, w: 132, h: 74, fill: '#D7E2D9', label: 'Supabase', sub: 'Auth + SQL' },
  ];

  boxes.forEach((b) => {
    ctx.fillStyle = b.fill;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#1F3A2E';
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#1F2421';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(b.label, b.x + 18, b.y + 34);
    ctx.fillStyle = '#4F5953';
    ctx.font = '13px sans-serif';
    ctx.fillText(b.sub, b.x + 18, b.y + 56);
  });

  ctx.strokeStyle = '#C97A4A';
  ctx.lineWidth = 3;
  [
    [160, 145, 190, 145],
    [322, 145, 352, 145],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  ctx.fillStyle = '#1F3A2E';
  ctx.fillRect(28, 214, 456, 108);
  ctx.fillStyle = '#F2CC8F';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('CONSENT & PRIVACY LAYER', 50, 248);
  ctx.fillStyle = '#FAF6F0';
  ctx.font = '16px sans-serif';
  ctx.fillText('Calm interfaces on top, clear data', 50, 276);
  ctx.fillText('boundaries underneath.', 50, 300);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCoastalArtPosterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 520;
  const ctx = canvas.getContext('2d')!;

  // Matte cream border
  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, 400, 520);

  // Inner print frame (Bauhaus coastal Mombasa horizon)
  const px = 38;
  const py = 38;
  const pw = 324;
  const ph = 376;

  // Sky
  ctx.fillStyle = '#EFE3CF';
  ctx.fillRect(px, py, pw, ph);

  // Warm sun arch
  ctx.fillStyle = '#C97A4A';
  ctx.beginPath();
  ctx.arc(px + pw / 2, py + 178, 92, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Horizontal coastal sea bands
  ctx.fillStyle = '#5E7B6A';
  ctx.fillRect(px, py + 178, pw, 62);
  ctx.fillStyle = '#2E5443';
  ctx.fillRect(px, py + 240, pw, 54);
  ctx.fillStyle = '#1F3A2E';
  ctx.fillRect(px, py + 294, pw, 82);

  // Thin wave highlight lines
  ctx.strokeStyle = '#FAF6F0';
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 3;
  [
    [px + 54, py + 206, px + 188, py + 206],
    [px + 132, py + 224, px + 278, py + 224],
    [px + 72, py + 266, px + 228, py + 266],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Gallery caption
  ctx.fillStyle = '#1F3A2E';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOMBASA', 200, 456);
  ctx.fillStyle = '#5E7B6A';
  ctx.font = '12px monospace';
  ctx.fillText('4.0435 S  ·  39.6682 E', 200, 482);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCredentialsPosterTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 520;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FAF6F0';
  ctx.fillRect(0, 0, 400, 520);

  ctx.strokeStyle = '#1F3A2E';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 352, 472);

  ctx.fillStyle = '#C97A4A';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('EDUCATION & TRAINING', 52, 82);

  // Divider
  ctx.fillStyle = '#1F3A2E';
  ctx.fillRect(52, 98, 296, 2);

  // Moringa block
  ctx.fillStyle = '#1F3A2E';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('Moringa School', 52, 162);
  ctx.fillStyle = '#4F5953';
  ctx.font = '19px sans-serif';
  ctx.fillText('Software Engineering', 52, 194);
  ctx.fillStyle = '#5E7B6A';
  ctx.font = '14px monospace';
  ctx.fillText('2026', 52, 222);

  ctx.fillStyle = '#D7E2D9';
  ctx.fillRect(52, 254, 296, 2);

  // TUM block
  ctx.fillStyle = '#1F3A2E';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('TUM', 52, 314);
  ctx.fillStyle = '#4F5953';
  ctx.font = '18px sans-serif';
  ctx.fillText('BSc in Information Technology', 52, 346);
  ctx.fillStyle = '#5E7B6A';
  ctx.font = '14px monospace';
  ctx.fillText('2022 - 2026', 52, 374);

  // Bottom bar
  ctx.fillStyle = '#1F3A2E';
  ctx.fillRect(52, 422, 296, 40);
  ctx.fillStyle = '#FAF6F0';
  ctx.font = '13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('BACKEND  ·  UI/UX DESIGN', 200, 447);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#E8DFD1';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#C97A4A';
  ctx.lineWidth = 14;
  ctx.strokeRect(26, 26, 460, 460);

  ctx.strokeStyle = '#5E7B6A';
  ctx.lineWidth = 6;
  ctx.strokeRect(54, 54, 404, 404);

  ctx.strokeStyle = 'rgba(31,58,46,0.16)';
  ctx.lineWidth = 3;
  for (let y = 128; y <= 384; y += 128) {
    for (let x = 128; x <= 384; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, y - 42);
      ctx.lineTo(x + 42, y);
      ctx.lineTo(x, y + 42);
      ctx.lineTo(x - 42, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createWindowSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#1C3042');
  grad.addColorStop(0.55, '#3E5B6B');
  grad.addColorStop(0.84, '#C98E6B');
  grad.addColorStop(1, '#E8C39E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#FAF6F0';
  for (let i = 0; i < 42; i++) {
    const x = (i * 97) % 500;
    const y = (i * 53) % 240;
    const r = i % 5 === 0 ? 2.6 : 1.4;
    ctx.globalAlpha = 0.45 + (i % 4) * 0.14;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#FAF0DC';
  ctx.beginPath();
  ctx.arc(385, 118, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#243C50';
  ctx.beginPath();
  ctx.arc(399, 108, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#182829';
  ctx.fillRect(0, 445, 512, 67);
  ctx.beginPath();
  ctx.arc(90, 448, 48, Math.PI, 0);
  ctx.arc(170, 454, 38, Math.PI, 0);
  ctx.arc(415, 452, 54, Math.PI, 0);
  ctx.fill();

  ctx.strokeStyle = '#182829';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(310, 455);
  ctx.quadraticCurveTo(295, 370, 322, 315);
  ctx.stroke();

  const angles = [-2.4, -1.7, -1.0, -0.35, 0.3, 0.9];
  ctx.lineWidth = 6;
  angles.forEach((a) => {
    ctx.beginPath();
    ctx.moveTo(322, 315);
    ctx.quadraticCurveTo(
      322 + Math.cos(a) * 42,
      315 + Math.sin(a) * 28 - 10,
      322 + Math.cos(a) * 76,
      315 + Math.sin(a) * 48 + 18
    );
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
