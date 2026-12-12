import { useEffect, useRef, useState } from "react";
import {
  frameValues,
  hash,
  FRAME_COLS,
  FRAME_ROWS,
  grey,
  prefersReducedMotion,
} from "../lib/pixels";

const FRAME = frameValues();

/*  each copy is a little more degraded, like a file re-saved again and again. meant to represent the loss in quality but how it doesn't disapear
 */
export default function PixelCopies({ count = 144, columns = 16 }) {
  const canvasRef = useRef(null);
  const [shown, setShown] = useState(prefersReducedMotion() ? count : 0);

  useEffect(() => {
    if (shown === count) return;
    let id;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        id = setInterval(
          () =>
            setShown((n) => {
              if (n + 3 >= count) {
                clearInterval(id);
                return count;
              }
              return n + 3;
            }),
          40,
        );
      },
      { threshold: 0.3 },
    );
    observer.observe(canvasRef.current);
    return () => {
      observer.disconnect();
      clearInterval(id);
    };
  }, [count]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const draw = () => {
      const width = canvas.clientWidth;
      const gap = 4;
      const tileW = (width - gap * (columns - 1)) / columns;
      const tileH = tileW * (FRAME_ROWS / FRAME_COLS);
      const rows = Math.ceil(count / columns);
      const height = rows * tileH + (rows - 1) * gap;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const px = tileW / FRAME_COLS;
      for (let k = 0; k < shown; k++) {
        const tx = (k % columns) * (tileW + gap);
        const ty = Math.floor(k / columns) * (tileH + gap);
        const decay = k / count; // later copies are worse
        const block = 1 + Math.floor(decay * 3); // and blockier
        for (let r = 0; r < FRAME_ROWS; r += block) {
          for (let c = 0; c < FRAME_COLS; c += block) {
            const v = FRAME.values[r * FRAME_COLS + c];
            const noise = (hash(c + k, r, 4) - 0.5) * decay * 0.5;
            ctx.fillStyle = grey(v * (1 - decay * 0.35) + noise);
            ctx.fillRect(tx + c * px, ty + r * px, px * block, px * block);
          }
        }
      }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [shown, count, columns]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", display: "block" }}
      role="img"
      aria-label={`${count} copies of the video frame, each more degraded`}
    />
  );
}
