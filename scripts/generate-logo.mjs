import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <defs>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="5" result="noise" seed="3" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <linearGradient id="grad" x1="10%" y1="20%" x2="90%" y2="85%">
      <stop offset="0%" style="stop-color:#0566a2;stop-opacity:1" />
      <stop offset="40%" style="stop-color:#6b2c5f;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#bb245d;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="200" height="200" fill="#faf7f2"/>
  <text x="100" y="145" font-family="Georgia, serif" font-size="160" font-weight="bold" font-style="italic" text-anchor="middle" fill="url(#grad)" filter="url(#grain)" letter-spacing="-12" opacity="0.95">le</text>
</svg>`;

sharp(Buffer.from(svg))
  .resize(2000, 2000, { fit: 'contain', background: '#faf7f2' })
  .png({ quality: 100, compressionLevel: 9 })
  .toFile('C:\\Users\\FAIZAN\\Downloads\\lisan-estro-le-logo.png')
  .then((info) => {
    console.log(`✓ Created high-quality PNG`);
    console.log(`  Dimensions: ${info.width}×${info.height}px`);
    console.log(`  Size: ${(info.size / 1024).toFixed(1)}KB`);
    console.log(`  Location: C:\\Users\\FAIZAN\\Downloads\\lisan-estro-le-logo.png`);
  })
  .catch(err => {
    console.error('Error:', err.message);
    process.exit(1);
  });
