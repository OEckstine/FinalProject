//will wrap every chapter and fades scroll

import { useEffect, useRef, useState } from "react";

export default function Chapter({ label, children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  //tells once the browser is 20 percent visible
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { threshold: 0.2 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="chapter">
      <div className={`chapter-inner reveal ${visible ? "in" : ""}`}>
        <p className="label">{label}</p>
        {children}
      </div>
    </section>
  );
}
