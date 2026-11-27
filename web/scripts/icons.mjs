// Generates the PWA / Play Store icons from an SVG (run: node scripts/icons.mjs).
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const mark = (pad) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#f26b1d"/>
  <g transform="translate(${pad} ${pad}) scale(${(512 - 2 * pad) / 512})">
    <circle cx="256" cy="300" r="190" fill="#fff6ea"/>
    <ellipse cx="256" cy="128" rx="190" ry="40" fill="#8a4a1c"/>
    <path d="M170 128c8-70 44-96 86-96s78 26 86 96z" fill="#c26a2a"/>
    <path d="M175 106h162" stroke="#ffc53d" stroke-width="18"/>
    <text x="256" y="372" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="190" fill="#f26b1d">ZO</text>
  </g>
</svg>`;

mkdirSync("public/icons", { recursive: true });
const jobs = [
  ["public/icons/icon-192.png", 192, 24],
  ["public/icons/icon-512.png", 512, 24],
  ["public/icons/apple-touch-icon.png", 180, 24],
  ["public/icons/maskable-512.png", 512, 80], // safe zone for Android adaptive icons
];
for (const [out, size, pad] of jobs) {
  await sharp(Buffer.from(mark(pad))).resize(size, size).png().toFile(out);
  console.log("wrote", out);
}
await sharp(Buffer.from(mark(24))).resize(48, 48).png().toFile("src/app/icon.png");
