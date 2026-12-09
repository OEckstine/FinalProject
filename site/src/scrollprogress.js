import { useEffect, useState } from "react";

//how far youve scrolled through an element. 0 is the top 1 is bottom
export default function useScrollProgress(ref) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function update() {
      const box = ref.current.getBoundingClientRect();
      const distance = box.height - window.innerHeight;
      setProgress(Math.min(1, Math.max(0, -box.top / distance)));
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref]);

  return progress;
}
