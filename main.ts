import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Transition table: T[(mod << 8) + byte] = new mod-97 residue after feeding
// the byte's decimal expansion (digit: 1 digit, letter: 2 digits 10-35).
// Sentinels: 200 = LF, 201 = invalid byte, 202 = space.
const T = new Uint8Array(97 * 256).fill(201);
for (let m = 0; m < 97; m++) {
  const base = m << 8;
  for (let d = 0; d < 10; d++) T[base + 48 + d] = (m * 10 + d) % 97;
  for (let l = 0; l < 26; l++) {
    const v = (m * 100 + 10 + l) % 97;
    T[base + 65 + l] = v;
    T[base + 97 + l] = v;
  }
  T[base + 32] = 202;
  T[base + 10] = 200;
}

// The head's six decimal digits fold in at the end: the rotated value is
// body * 10^6 + headValue and 10^6 mod 97 = 27, so a line is valid iff
// mod * 27 + headValue = 1 (mod 97). Folding letters with 100 = 3 (mod 97)
// gives a `head` congruent to headValue (mod 97), at most
// ((35 * 3 + 35) * 10 + 9) * 10 + 9 = 14099. Since 27 * 18 = 1 (mod 97),
// validity is then mod === TARGET[head], with no division per line.
// TARGET has period 97; fill one period and copy it by doubling.
const TARGET = new Uint8Array(16384);
for (let h = 0; h < 97; h++) TARGET[h] = ((98 - h) * 18) % 97;
for (let len = 97; len < 16384;) {
  const c = Math.min(len, 16384 - len);
  TARGET.set(TARGET.subarray(0, c), len);
  len += c;
}

const name = readdirSync('/input')[0];
let buf = readFileSync('/input/' + name);
// Guarantee an LF sentinel so the body scan never runs past the end.
if (buf.length && buf[buf.length - 1] !== 10)
  buf = Buffer.concat([buf, Buffer.from([10])]);

const n = buf.length;
let cap = n + 64;
let out = Buffer.allocUnsafe(cap);
let o = 0;
let i = 0;

while (i < n) {
  let c0 = 88, c1 = 88, head = 0, pos = 0, bad = 0;
  // Fast head: CCdd with no spaces (the common case).
  const u0 = buf[i] & 223, u1 = buf[i + 1] & 223;
  const d2 = buf[i + 2] - 48, d3 = buf[i + 3] - 48;
  if (u0 >= 65 && u0 <= 90 && u1 >= 65 && u1 <= 90 &&
      d2 >= 0 && d2 < 10 && d3 >= 0 && d3 < 10) {
    c0 = u0; c1 = u1;
    head = (((u0 - 55) * 3 + (u1 - 55)) * 10 + d2) * 10 + d3;
    pos = 4; i += 4;
  } else {
    while (pos < 4) {
      const b = buf[i++];
      if (b === 32) continue;
      if (b === 10) { i--; break; }
      let u = b;
      if (u >= 97 && u <= 122) u -= 32;
      if (pos < 2) {
        if (u < 65 || u > 90) { bad = 1; c0 = 88; c1 = 88; break; }
        if (pos === 0) c0 = u; else c1 = u;
        head = head * 3 + (u - 55);
      } else {
        if (b < 48 || b > 57) { bad = 2; break; }
        head = head * 10 + (b - 48);
      }
      pos++;
    }
  }

  // Body: residues only, unrolled eight bytes at a time. Length comes
  // from the byte offset minus spaces, not a per-byte count.
  let mod = 0, spaces = 0;
  const bodyStart = i;
  if (!bad && pos === 4) {
    while (true) {
      let m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
      m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
      m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
      m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
      m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
      m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
      m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
      m = T[(mod << 8) + buf[i]];
      if (m >= 97) { if (m === 202) { i++; spaces++; continue; } if (m === 200) break; bad = 2; break; }
      mod = m; i++;
    }
  }
  if (bad || pos < 4) {
    while (i < n && buf[i] !== 10) i++;
    if (pos < 2) { c0 = 88; c1 = 88; }
  }
  const total = pos + (i - bodyStart - spaces);
  if (i < n) i++; // consume LF
  const ok = !bad && total >= 15 && total <= 34 && mod === TARGET[head];

  if (o + 11 > cap) {
    const nb = Buffer.allocUnsafe(cap * 2);
    out.copy(nb);
    out = nb;
    cap *= 2;
  }
  out[o] = c0; out[o + 1] = c1; out[o + 2] = 32;
  if (ok) {
    out[o + 3] = 86; out[o + 4] = 65; out[o + 5] = 76;
    out[o + 6] = 73; out[o + 7] = 68; out[o + 8] = 10;
    o += 9;
  } else {
    out[o + 3] = 73; out[o + 4] = 78; out[o + 5] = 86; out[o + 6] = 65;
    out[o + 7] = 76; out[o + 8] = 73; out[o + 9] = 68; out[o + 10] = 10;
    o += 11;
  }
}

writeFileSync('/output/' + name.slice(0, -3) + '.out', out.subarray(0, o));
