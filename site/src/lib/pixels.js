// the shared pixel art for the deepfake's frame and people's obscured faces. everything is made from numbers to looks the same on every visit.
// repeatable random number from 0 to 1 for any pair of numbers.
export function hash(a, b, seed = 0) {
  const x = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453;
  return x - Math.floor(x);
}

export const FRAME_COLS = 24;
export const FRAME_ROWS = 16;

//the videos frame: a man at a bar table, his face lifted from the panel footage.
//returns one brightness (0 to 1) per pixel plus which pixels belong to each part.
export function frameValues() {
  const values = [];
  const parts = [];
  for (let r = 0; r < FRAME_ROWS; r++) {
    for (let c = 0; c < FRAME_COLS; c++) {
      const n = hash(c, r, 9);
      const dx = c - 11.5,
        dy = r - 4.6;
      const head = (dx * dx) / 6 + (dy * dy) / 5.2 <= 1;
      const body = r >= 8 && Math.abs(c - 11.5) <= 2.5 + (r - 8) * 1.4;
      const table = r >= 13;
      const lights = r <= 3 && (c <= 5 || c >= 18);
      const crowd = r >= 5 && r <= 10 && (c <= 4 || c >= 19);
      const mouth = r === 6 && c >= 10 && c <= 13;
      let v;
      if (mouth) v = 0.38 + n * 0.08;
      else if (head) v = 0.74 + n * 0.14;
      else if (body) v = 0.06 + n * 0.05;
      else if (table) v = 0.2 + n * 0.06;
      else if (lights) v = 0.86 + n * 0.12;
      else if (crowd) v = 0.48 + n * 0.12;
      else v = 0.32 + n * 0.1;
      values.push(v);
      parts.push(
        mouth
          ? "mouth"
          : head
            ? "face"
            : crowd
              ? "crowd"
              : lights
                ? "lights"
                : "other",
      );
    }
  }
  return { values, parts };
}

// the seams the records expose in pixel coordinates
export const SEAMS = [
  { at: 1, label: "face lifted from a 2019 panel", box: [8, 1, 8, 7] },
  { at: 3, label: "voice: 58% match", box: [10, 6, 4, 1] },
  { at: 5, label: "background loops every 6s", box: [0, 5, 5, 6] },
  { at: 7, label: "bar opened in 2021", box: [17, 0, 7, 4] },
];

//an obscured face different for every seed
export function portraitValues(seed, cols = 8, rows = 10) {
  const out = [];
  const tone = 0.5 + hash(seed, 1, 3) * 0.3;
  const shift = (hash(seed, 2, 5) - 0.5) * 0.8;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const n = hash(c, r, seed);
      const dx = c - (cols - 1) / 2 - shift,
        dy = r - rows * 0.38;
      const head = (dx * dx) / (cols * 0.2) + (dy * dy) / (rows * 0.32) <= 1;
      const body =
        r >= rows * 0.72 &&
        Math.abs(c - (cols - 1) / 2) <= 1.5 + (r - rows * 0.72) * 1.2;
      out.push(head ? tone + n * 0.18 : body ? 0.22 + n * 0.1 : 0.1 + n * 0.05);
    }
  }
  return out;
}

//a number from any text so the same handle always gets the same face
export function seedFrom(text) {
  let s = 0;
  for (const ch of text) s = (s * 31 + ch.charCodeAt(0)) % 100000;
  return s;
}

export function grey(v) {
  const g = Math.round(Math.max(0, Math.min(1, v)) * 255);
  return `rgb(${g},${g},${g})`;
}

//sets up a sharp canvas at the size it appears on screen
export function setupCanvas(canvas, cols, rows) {
  const width = canvas.clientWidth;
  const cell = width / cols;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(rows * cell * dpr);
  canvas.style.height = `${rows * cell}px`;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, cell, width, height: rows * cell };
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
