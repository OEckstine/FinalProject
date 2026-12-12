import { useEffect, useRef, useState } from "react";
import {
  frameValues,
  hash,
  FRAME_COLS,
  FRAME_ROWS,
  SEAMS,
  grey,
  setupCanvas,
  prefersReducedMotion,
} from "../lib/pixels";

const FRAME = frameValues();
const HI = "#EBFF3B";

/*how the deepfakes "body" and its frame drawn in pixels
  assemble: the pixels fly in and settle when it scrolls into view 
  seams: how many records the visitor has opened yellow boxes show where it was stitched 
  flash: briefly lights up the mouth the only part that was generated 
  caption: small text under the frame
*/
export default function PixelFrame({
  assemble = false,
  seams = 0,
  flash = 0,
  caption,
}) {
  const canvasRef = useRef(null);
  const [progress, setProgress] = useState(
    assemble && !prefersReducedMotion() ? 0 : 1,
  );
  const [glitch, setGlitch] = useState(0);

  // assemble once its on screen
  useEffect(() => {
    if (!assemble || progress === 1) return;
    const canvas = canvasRef.current;
    let frame;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / 1800);
          setProgress(p);
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [assemble]);

  // every few seconds a row slips just slightly, more often once seams are exposed.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(
      () => {
        setGlitch(Date.now());
        setTimeout(() => setGlitch(0), 140);
      },
      seams > 0 ? 1800 : 4200,
    );
    return () => clearInterval(id);
  }, [seams]);

  // brief mouth flash when a redacted line is opened
  const [flashOn, setFlashOn] = useState(false);
  useEffect(() => {
    if (!flash) return;
    setFlashOn(true);
    const t = setTimeout(() => setFlashOn(false), 900);
    return () => clearTimeout(t);
  }, [flash]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const draw = () => {
      const { ctx, cell, width, height } = setupCanvas(
        canvas,
        FRAME_COLS,
        FRAME_ROWS,
      );
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);
      const slipRow = glitch ? 2 + Math.floor(hash(glitch % 97, 1) * 12) : -1;
      const shown = SEAMS.filter((s) => seams >= s.at);
      const faceSplit = shown.length ? Math.min(shown.length, 3) * 0.12 : 0;

      FRAME.values.forEach((v, i) => {
        const c = i % FRAME_COLS,
          r = Math.floor(i / FRAME_COLS);
        const part = FRAME.parts[i];
        // each pixel has its own start point and delay the mouth arrives last
        const delay = part === "mouth" ? 0.7 : hash(c, r, 6) * 0.45;
        const t = Math.max(0, Math.min(1, (progress - delay) / 0.3));
        const ease = 1 - Math.pow(1 - t, 3);
        const fromX = c + (hash(c, r, 1) - 0.5) * 30,
          fromY = r + (hash(c, r, 2) - 0.5) * 22;
        let x = fromX + (c - fromX) * ease;
        let y = fromY + (r - fromY) * ease;
        if (r === slipRow) x += 0.6;
        if (part === "face" || part === "mouth") x += faceSplit; // the face drifts off its body
        ctx.globalAlpha = t;
        const mouthLit =
          part === "mouth" && (progress < 1 || flashOn || seams >= 3);
        ctx.fillStyle = mouthLit ? HI : grey(v);
        ctx.fillRect(x * cell, y * cell, cell * 0.92, cell * 0.92);
      });
      ctx.globalAlpha = 1;

      // the seams
      ctx.lineWidth = 1;
      ctx.font = `${Math.max(10, cell * 0.42)}px Helvetica, Arial, sans-serif`;
      shown.forEach((s) => {
        const [c, r, w, h] = s.box;
        ctx.strokeStyle = HI;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(
          c * cell + 0.5,
          r * cell + 0.5,
          w * cell - 1,
          h * cell - 1,
        );
        ctx.setLineDash([]);
        const label = s.label;
        const tw = ctx.measureText(label).width + 8;
        const lx = Math.min(c * cell, width - tw),
          ly = (r + h) * cell + 2;
        ctx.fillStyle = HI;
        ctx.fillRect(lx, ly, tw, cell * 0.62);
        ctx.fillStyle = "#000";
        ctx.fillText(label, lx + 4, ly + cell * 0.47);
      });
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [progress, seams, glitch, flashOn]);

  return (
    <figure className="pixel-frame">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          seams > 0
            ? `The video frame, with ${Math.min(seams, SEAMS.length)} seams marked`
            : "A pixelated frame from the video"
        }
      />
      {caption && <figcaption className="label">{caption}</figcaption>}
    </figure>
  );
}
