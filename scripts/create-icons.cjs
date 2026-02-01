const fs = require('fs');
const path = require('path');

const sizes = [16, 48, 128];

async function createIconWithSharp(size) {
  const sharp = require('sharp');

  // Create SVG with blue background and white plus sign
  const barWidth = Math.max(2, Math.round(size * 0.2));
  const barLength = Math.round(size * 0.6);
  const center = size / 2;

  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="#4A90D9"/>
      <rect x="${Math.round(center - barWidth / 2)}" y="${Math.round(center - barLength / 2)}"
            width="${barWidth}" height="${barLength}" fill="white"/>
      <rect x="${Math.round(center - barLength / 2)}" y="${Math.round(center - barWidth / 2)}"
            width="${barLength}" height="${barWidth}" fill="white"/>
    </svg>
  `;

  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function main() {
  const iconsDir = path.join(__dirname, '..', 'icons');

  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }

  for (const size of sizes) {
    try {
      const buffer = await createIconWithSharp(size);
      fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), buffer);
      console.log(`Created icon${size}.png`);
    } catch (e) {
      console.error(`Failed to create icon${size}.png:`, e.message);
      // Fallback to minimal PNG
      const fallback = Buffer.from([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A,
        0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
        0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
        0x08, 0x02, 0x00, 0x00, 0x00, 0x90, 0x77, 0x53,
        0xDE, 0x00, 0x00, 0x00, 0x0C, 0x49, 0x44, 0x41,
        0x54, 0x08, 0xD7, 0x63, 0x48, 0xCD, 0x00, 0x00,
        0x00, 0x82, 0x00, 0x81, 0xDD, 0x8D, 0x24, 0x4B,
        0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44,
        0xAE, 0x42, 0x60, 0x82
      ]);
      fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), fallback);
      console.log(`Created fallback icon${size}.png`);
    }
  }

  console.log('Icons created successfully!');
}

main();
