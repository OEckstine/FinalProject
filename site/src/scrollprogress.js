import { useEffect, useState } from "react";

//how far youve scrolled through an element. 0 is the top 1 is bottom

export default function useScrollProgress(ref) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    function update() {
      if (!ref.current) return;
      const box = ref.current.getBoundingClientRect();
      const distance = box.height - window.innerHeight;
      if (distance <= 0) {
        setProgress(0);
        return;
      } // nothing to scroll through
      const p = -box.top / distance;
      setProgress(Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0);
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref]);

  return progress;
}
