/**
 * Generates a UUID v7 (time-ordered UUID).
 * UUID v7 uses the current Unix timestamp in milliseconds as the most
 * significant bits, making it naturally sortable by creation time.
 */
export function uuidv7(): string {
  const now = Date.now(); // ms since epoch

  // 48-bit timestamp
  const tHigh = Math.floor(now / 0x100000000); // top 16 bits of 48
  const tLow = now & 0xffffffff; // low 32 bits

  // Random bytes for the rest
  const randA = Math.floor(Math.random() * 0x1000); // 12 bits
  const randB =
    (0x8000 | Math.floor(Math.random() * 0x4000)) & 0xbfff; // variant bits
  const randB2 = Math.floor(Math.random() * 0x10000);
  const randC = Math.floor(Math.random() * 0x100000000);
  const randD = Math.floor(Math.random() * 0x100000000);

  const hex = [
    pad(tHigh, 4),
    pad(tLow >>> 16, 4),
    pad(tLow & 0xffff, 4),
    '7' + pad(randA, 3),
    pad((randB & 0x3fff) | 0x8000, 4),
    pad(randB2, 4),
    pad(randC >>> 0, 8),
    pad(randD >>> 0, 8),
  ];

  // Format: xxxxxxxx-xxxx-7xxx-yxxx-xxxxxxxxxxxx
  const full = hex.join('');
  return [
    full.slice(0, 8),
    full.slice(8, 12),
    full.slice(12, 16),
    full.slice(16, 20),
    full.slice(20, 32),
  ].join('-');
}

function pad(n: number, len: number): string {
  return n.toString(16).padStart(len, '0');
}