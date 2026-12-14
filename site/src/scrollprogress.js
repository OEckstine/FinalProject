import { useEffect, useState } from "react";

//how far youve scrolled through an element. 0 is the top 1 is bottom
export default function useScrollProgress(ref) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    function update() {
      const box = ref.current.getBoundingClientRect();
      const distance = box.height - window.innerHeight;
      setProgress(Math.min(1, Math.max(0, -box.top / distance)));
    }
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update); // at most once per screen refresh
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
}
