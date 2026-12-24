/* Pola jalur PCB sebagai path SVG. Digambar lewat kode agar ringan; hasilnya selalu sama. */

function rng(seed: number) {
  let s = seed;
  return (a: number, b: number) => {
    s = (s * 16807) % 2147483647;
    return Math.round(a + ((b - a) * s) / 2147483647);
  };
}
const dot = (x: number, y: number) => `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0-8 0`;
const line = (p: number[][]) => 'M' + p.map((z) => z.join(' ')).join('L');

/** Prosesor di kanan. Jalur kirinya berjalan di atas dan di bawah teks, tidak lewat di belakangnya. Bidang 1440 x 640. */
export function chipPaths() {
  const R = rng(11);
  const X = 1150;
  const Y = 320;
  let d = '';
  const flow: string[] = [];
  for (let k = -7; k <= 7; k++) {
    const a = Math.abs(k);
    const g = Math.sign(k);
    const y = Y + k * 12;
    if (k) {
      const b = X - 104 - (7 - a) * 13;
      const yb = Y + g * (212 + (a - 1) * 13);
      const h = Math.abs(yb - y);
      const e = b - h - R(90, 640);
      const p = line([[X - 92, y], [b, y], [b - h, yb], [e, yb]]);
      d += p + dot(e - 4, yb);
      if ([-6, -3, 2, 5].includes(k)) flow.push(p);
    } else d += line([[X - 92, y], [X - 190, y]]) + dot(X - 194, y);
    const sh = a * 15;
    const b = X + 112 + (7 - a) * 13;
    const e = b + sh + R(40, 200);
    const q = line([[X + 92, y], [b, y], [b + sh, y + g * sh], [e, y + g * sh]]);
    d += q + dot(e + 4, y + g * sh);
    if (k === -4 || k === 3) flow.push(q);
    for (const v of [-1, 1]) {
      const x = X + k * 12;
      const c = 112 + (7 - a) * 13;
      const h = a * 20;
      const f = c + h + R(10, 90);
      d += line([[x, Y + v * 92], [x, Y + v * c], [x + g * h, Y + v * (c + h)], [x + g * h, Y + v * f]]) + dot(x + g * h, Y + v * (f + 4));
    }
  }
  d += `M${X - 84} ${Y - 84}h168v168h-168zM${X - 60} ${Y - 60}h120v120h-120zM${X - 60} ${Y - 46}l14-14`;
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (Math.abs(i) > 1 || Math.abs(j) > 1) d += `M${X + i * 14 - 2} ${Y + j * 14}h4`;
  return { d, flow };
}

/** Satu kelompok jalur di pojok kanan atas. Bidang 620 x 300. */
export function cornerPath() {
  const ends = [70, 150, 28, 205, 110, 185];
  return ends
    .map((e, i) => {
      const y = 26 + i * 11;
      const x = 390 - 5 * i;
      return `M620 ${y + 200}H${x + 200}L${x} ${y}H${e}` + dot(e - 4, y);
    })
    .join('');
}
