import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const width = 1200;
const height = 630;
const originalLogo = await readFile(new URL('../public/brand/le-logo.png', import.meta.url));
const crop = { left: 70, top: 280, width: 850, height: 1040 };
const feather = 90;
const { data: croppedLogo } = await sharp(originalLogo).extract(crop).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const rgba = Buffer.alloc(crop.width * crop.height * 4);
for (let y = 0; y < crop.height; y += 1) {
  for (let x = 0; x < crop.width; x += 1) {
    const sourceIndex = (y * crop.width + x) * 3;
    const targetIndex = (y * crop.width + x) * 4;
    const edge = Math.min(x, y, crop.width - 1 - x, crop.height - 1 - y);
    const red = croppedLogo[sourceIndex];
    const green = croppedLogo[sourceIndex + 1];
    const blue = croppedLogo[sourceIndex + 2];
    const distance = Math.hypot(red - 250, green - 245, blue - 241);
    const colorOpacity = Math.max(0, Math.min(1, (distance - 14) / 70));
    rgba[targetIndex] = red;
    rgba[targetIndex + 1] = green;
    rgba[targetIndex + 2] = blue;
    rgba[targetIndex + 3] = Math.round(255 * colorOpacity * Math.min(1, edge / feather));
  }
}
const monogram = await sharp(rgba, { raw: { width: crop.width, height: crop.height, channels: 4 } })
  .resize({ height: 540 })
  .png()
  .toBuffer();

const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <radialGradient id="blue"><stop stop-color="#28a8ed" stop-opacity=".28"/><stop offset="1" stop-color="#28a8ed" stop-opacity="0"/></radialGradient>
    <radialGradient id="pink"><stop stop-color="#ea2b78" stop-opacity=".23"/><stop offset="1" stop-color="#ea2b78" stop-opacity="0"/></radialGradient>
    <radialGradient id="gold"><stop stop-color="#f8aa38" stop-opacity=".22"/><stop offset="1" stop-color="#f8aa38" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#f5f0eb"/>
  <ellipse cx="805" cy="330" rx="350" ry="330" fill="url(#blue)"/>
  <ellipse cx="1050" cy="310" rx="280" ry="250" fill="url(#pink)"/>
  <ellipse cx="1050" cy="515" rx="270" ry="220" fill="url(#gold)"/>
  <path d="M64 68H1136M64 558H1136" stroke="#d9d1c9" stroke-width="1"/>
  <text x="64" y="113" font-family="Arial,Helvetica,sans-serif" font-size="16" font-weight="700" letter-spacing="3" fill="#2a5ec4">LISAN ESTRO®</text>
  <text x="64" y="282" font-family="Arial,Helvetica,sans-serif" font-size="104" font-weight="700" letter-spacing="-7" fill="#1a1714">Ideas with</text>
  <text x="64" y="382" font-family="Arial,Helvetica,sans-serif" font-size="104" font-weight="700" letter-spacing="-7" fill="#1a1714">edge.</text>
  <text x="66" y="454" font-family="Georgia,serif" font-size="53" font-style="italic" fill="#2a5ec4">Made to move.</text>
  <text x="64" y="592" font-family="Arial,Helvetica,sans-serif" font-size="16" letter-spacing="1.1" fill="#665e58">CREATIVE DIRECTION  ·  MOTION  ·  DIGITAL EXPERIENCES</text>
</svg>`);

const image = await sharp(background)
  .composite([{ input: monogram, left: 724, top: 36 }])
  .png({ compressionLevel: 9 })
  .toBuffer();

await writeFile(new URL('../public/brand/share-card-v2.png', import.meta.url), image);
console.log(`Generated 1200×630 share image (${Math.round(image.length / 1024)} KB)`);
