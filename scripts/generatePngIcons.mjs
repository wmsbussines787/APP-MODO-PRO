import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function crc32(buffer) {
  let crc = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ -1) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function setPixel(image, width, x, y, color) {
  const index = (y * width + x) * 4;
  image[index] = color[0];
  image[index + 1] = color[1];
  image[index + 2] = color[2];
  image[index + 3] = color[3];
}

function drawCircle(image, width, height, cx, cy, radius, color) {
  const r2 = radius * radius;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) setPixel(image, width, x, y, color);
    }
  }
}

function drawRoundedRect(image, width, height, x0, y0, w, h, radius, color) {
  for (let y = y0; y < y0 + h; y += 1) {
    for (let x = x0; x < x0 + w; x += 1) {
      const dx = Math.max(x0 - x, 0, x - (x0 + w - 1));
      const dy = Math.max(y0 - y, 0, y - (y0 + h - 1));
      const cornerX = x < x0 + radius ? x0 + radius : x > x0 + w - radius ? x0 + w - radius : x;
      const cornerY = y < y0 + radius ? y0 + radius : y > y0 + h - radius ? y0 + h - radius : y;
      const inCorner = (x - cornerX) ** 2 + (y - cornerY) ** 2 <= radius ** 2;
      if ((dx === 0 && dy === 0) || inCorner) setPixel(image, width, x, y, color);
    }
  }
}

function drawIcon(size, outPath) {
  const image = Buffer.alloc(size * size * 4);
  const bg = [7, 16, 20, 255];
  const panel = [15, 31, 43, 255];
  const cyan = [0, 212, 255, 255];
  const mint = [0, 255, 148, 255];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) setPixel(image, size, x, y, bg);
  }

  drawCircle(image, size, size, size / 2, size / 2, size * 0.36, panel);
  drawCircle(image, size, size, size / 2, size / 2, size * 0.34, [10, 20, 30, 255]);
  drawRoundedRect(image, size, size, Math.round(size * 0.26), Math.round(size * 0.52), Math.round(size * 0.48), Math.round(size * 0.1), Math.round(size * 0.03), mint);
  drawRoundedRect(image, size, size, Math.round(size * 0.18), Math.round(size * 0.47), Math.round(size * 0.12), Math.round(size * 0.2), Math.round(size * 0.025), mint);
  drawRoundedRect(image, size, size, Math.round(size * 0.7), Math.round(size * 0.47), Math.round(size * 0.12), Math.round(size * 0.2), Math.round(size * 0.025), mint);
  drawRoundedRect(image, size, size, Math.round(size * 0.3), Math.round(size * 0.3), Math.round(size * 0.4), Math.round(size * 0.045), Math.round(size * 0.025), cyan);

  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    image.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const png = Buffer.concat([
    header,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  writeFileSync(outPath, png);
}

drawIcon(192, resolve(root, 'public/icons/icon-192.png'));
drawIcon(512, resolve(root, 'public/icons/icon-512.png'));
console.log('Generated PNG icons');
