import { useEffect, useState } from "react";

export default function App() {
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    fetch("/data/timeline.json")
      .then((r) => r.json())
      .then(setTimeline);
  }, []);

  return (
    <main style={{ padding: 40, fontFamily: "monospace" }}>
      <h1>Case 1103</h1>
      {timeline.map((e) => (
        <p key={e.time}>
          {e.time.slice(0, 16)} · {e.event}
        </p>
      ))}
    </main>
  );
}
