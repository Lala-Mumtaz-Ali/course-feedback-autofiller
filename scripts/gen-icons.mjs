// Generates placeholder PNG icons (solid color with a centered checkmark)
// at 16, 48, and 128 px into public/icons/. Replace with real artwork later.
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync, crc32 } from "node:zlib";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "public", "icons");

const BG = [67, 56, 202, 255]; // var(--primary) #4338ca
const FG = [255, 255, 255, 255];

const SIZES = [16, 48, 128];

function isCheckmarkPixel(x, y, size) {
  // Check shape: two strokes, slightly thicker for larger sizes.
  const stroke = Math.max(1, Math.round(size / 12));
  const cx = size / 2;
  const cy = size / 2;
  // left stroke: from (cx-size*0.25, cy) to (cx-size*0.05, cy+size*0.18)
  // right stroke: from (cx-size*0.05, cy+size*0.18) to (cx+size*0.25, cy-size*0.18)
  const onSegment = (x0, y0, x1, y1) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return false;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len2));
    const px = x0 + t * dx;
    const py = y0 + t * dy;
    const dist = Math.hypot(x - px, y - py);
    return dist <= stroke;
  };
  return (
    onSegment(cx - size * 0.25, cy, cx - size * 0.05, cy + size * 0.18) ||
    onSegment(
      cx - size * 0.05,
      cy + size * 0.18,
      cx + size * 0.25,
      cy - size * 0.22,
    )
  );
}

function makePng(size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const rowLen = 1 + size * 4;
  const raw = Buffer.alloc(rowLen * size);
  for (let y = 0; y < size; y++) {
    const off = y * rowLen;
    raw[off] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const px = off + 1 + x * 4;
      const c = isCheckmarkPixel(x, y, size) ? FG : BG;
      raw[px] = c[0];
      raw[px + 1] = c[1];
      raw[px + 2] = c[2];
      raw[px + 3] = c[3];
    }
  }
  const idat = deflateSync(raw);

  const chunks = [
    sig,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ];
  return Buffer.concat(chunks);
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcInput = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([length, typeBuf, data, crc]);
}

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

for (const size of SIZES) {
  const buf = makePng(size);
  const path = join(OUT_DIR, `icon${size}.png`);
  writeFileSync(path, buf);
  console.log(`wrote ${path} (${buf.length} bytes)`);
}
