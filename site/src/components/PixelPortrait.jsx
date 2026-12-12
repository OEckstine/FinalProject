import { useEffect, useRef } from "react";
import { portraitValues, seedFrom, grey, setupCanvas } from "../lib/pixels";

/* an obscured face the same name always gets the same face.
  blank means no face at all for accounts with no real person behind them
*/
export default function PixelPortrait({
  name = "",
  size = 40,
  blank = false,
  label,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cols = 8,
      rows = 10;
    const { ctx, cell, width, height } = setupCanvas(
      canvasRef.current,
      cols,
      rows,
    );
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    if (blank) {
      ctx.fillStyle = "#1E1E1E";
      ctx.fillRect(0, 0, width, height);
      return;
    }
    portraitValues(seedFrom(name), cols, rows).forEach((v, i) => {
      ctx.fillStyle = grey(v);
      ctx.fillRect(
        (i % cols) * cell,
        Math.floor(i / cols) * cell,
        cell * 0.94,
        cell * 0.94,
      );
    });
  }, [name, blank, size]);

  return (
    <canvas
      ref={canvasRef}
      className="pixel-portrait"
      style={{ width: size }}
      role="img"
      aria-label={
        label ?? (blank ? "No profile picture" : `${name}, face obscured`)
      }
    />
  );
}
