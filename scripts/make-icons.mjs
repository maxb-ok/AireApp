import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '../brand/icons/generated');

function crc32(buf) {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function roundedRect(x, y, size, radius) {
  const inner = (px, py, cx, cy, r) => {
    const dx = Math.abs(px - cx);
    const dy = Math.abs(py - cy);
    if (dx <= size / 2 - r && dy <= size / 2) return true;
    if (dy <= size / 2 - r && dx <= size / 2) return true;
    const ox = dx - (size / 2 - r);
    const oy = dy - (size / 2 - r);
    return ox >= 0 && oy >= 0 && ox * ox + oy * oy <= r * r;
  };
  return inner(x + 0.5, y + 0.5, size / 2, size / 2, radius);
}

function makePng(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const radius = size * 0.22;
  const cx = size / 2;
  const cy = size / 2;
  const dot = size * 0.16;
  const border = Math.max(1, Math.round(size * 0.04));

  for (let y = 0; y < size; y++) {
    raw[(size * 4 + 1) * y] = 0;
    for (let x = 0; x < size; x++) {
      const i = (size * 4 + 1) * y + 1 + x * 4;
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const inDot = dx * dx + dy * dy <= dot * dot;
      const inFill = roundedRect(x, y, size, radius);
      const inOuter = roundedRect(x, y, size, radius + border * 0.2);

      if (inDot) {
        raw[i] = 230;
        raw[i + 1] = 230;
        raw[i + 2] = 230;
        raw[i + 3] = 220;
      } else if (inFill) {
        raw[i] = 34;
        raw[i + 1] = 34;
        raw[i + 2] = 42;
        raw[i + 3] = 255;
      } else if (inOuter) {
        raw[i] = 255;
        raw[i + 1] = 255;
        raw[i + 2] = 255;
        raw[i + 3] = 36;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(outDir, { recursive: true });
for (const size of [16, 32, 48, 128]) {
  writeFileSync(join(outDir, `icon${size}.png`), makePng(size));
}
console.log('icons written to', outDir);
