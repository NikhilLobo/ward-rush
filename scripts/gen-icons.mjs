// Run with: node scripts/gen-icons.mjs
// Requires: npm install canvas (optional, or use an online tool)
// Alternative: use https://realfavicongenerator.net with the favicon.svg

import { createCanvas } from 'canvas';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const r = size * 0.22;

  // Background
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, r);
  ctx.fill();

  // Cross (+ symbol)
  const cw = size * 0.12;
  const cl = size * 0.6;
  const cx = size / 2;
  const cy = size / 2;
  ctx.fillStyle = '#4ade80';

  // Vertical bar
  ctx.fillRect(cx - cw / 2, cy - cl / 2, cw, cl);
  // Horizontal bar
  ctx.fillRect(cx - cl / 2, cy - cw / 2, cl, cw);

  // Ring
  ctx.strokeStyle = 'rgba(74,222,128,0.35)';
  ctx.lineWidth = size * 0.04;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  return canvas.toBuffer('image/png');
}

try {
  const out = join(__dirname, '..', 'public', 'icons');
  writeFileSync(join(out, 'icon-192.png'), drawIcon(192));
  writeFileSync(join(out, 'icon-512.png'), drawIcon(512));
  console.log('Icons generated in public/icons/');
} catch (e) {
  console.error('canvas package not installed. Run: npm install canvas\nOr use https://realfavicongenerator.net with public/favicon.svg');
}
