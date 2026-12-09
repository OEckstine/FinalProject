import { useEffect, useRef } from "react";

// this draws one square per household. Dark once the video has reached them
export default function CityGrid({ spread, hour }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!spread) return;
    const canvas = canvasRef.current;
    const [gridW, gridH] = spread.grid;
    const width = canvas.clientWidth;
    const cell = width / gridW;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = gridH * cell * dpr;
    canvas.style.height = `${gridH * cell}px`;

    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, gridH * cell);

    for (const [x, y, , firstSeen, , , targeted] of spread.households) {
      const reached = firstSeen >= 0 && firstSeen <= hour;
      if (reached && targeted) ctx.fillStyle = "#F2F2EE";
      else if (reached) ctx.fillStyle = "#CFCBC2";
      else ctx.fillStyle = "#2A2A2A";
      ctx.fillRect(x * cell, y * cell, cell * 0.8, cell * 0.8);

      // the first 300 chosen by the targeting network get a yellow mark early on
      if (reached && targeted && hour < 8) {
        ctx.fillStyle = "#EBFF3B";
        ctx.fillRect(
          x * cell + cell * 0.2,
          y * cell + cell * 0.2,
          cell * 0.4,
          cell * 0.4,
        );
      }
    }
  }, [spread, hour]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", display: "block" }}
      role="img"
      aria-label={`Map of New York households reached by the video at hour ${hour}`}
    />
  );
}
