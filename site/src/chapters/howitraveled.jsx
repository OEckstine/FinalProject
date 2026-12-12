import { lazy, Suspense, useRef } from "react";
import useData from "../useData";
import useScrollProgress from "../scrollprogress";
import { hasWebGL } from "../lib/webgl";

// three.js is large, so it only loads when this chapter is needed
const City3D = lazy(() => import("../components/City3D"));

function stage(hour) {
  if (hour < 7)
    return {
      label: "wave 1 · the fake accounts",
      line: "First the quiet accounts.",
    };
  if (hour < 19)
    return { label: "wave 2 · influencers", line: "Then the loud ones." };
  if (hour < 48)
    return { label: "wave 3 · the press", line: "Then the newspapers." };
  return {
    label: "after",
    line: "I didn't go out alone. I was handed from person to person, and every share felt like a thank-you.",
  };
}

export default function HowITraveled() {
  const ref = useRef(null);
  const progress = useScrollProgress(ref);
  const spread = useData("spread.json");
  const reach = useData("reach_by_hour.json");

  const hour = Math.round(215 * progress * progress);
  const row = reach?.[hour];
  const total = spread?.households.length ?? 1;
  const { label, line } = stage(hour);
  const clock = spread
    ? new Date(new Date(spread.t0).getTime() + hour * 3600000).toLocaleString(
        "en-US",
        { weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false },
      )
    : "";

  return (
    <section ref={ref} className="traveled">
      <div className="traveled-sticky">
        <div className="traveled-text">
          <p className="label">iii. how I traveled · {clock}</p>
          <p className="mono traveled-line">{line}</p>
          <p className="label" style={{ marginTop: 16 }}>
            {label}
          </p>
          {row && (
            <div className="counter">
              <p className="mono counter-big">
                {row.residents_reached.toLocaleString()}
              </p>
              <p className="label">
                households reached ·{" "}
                {Math.round((row.residents_reached / total) * 100)}%
              </p>
              <p className="label">
                {row.residents_shared.toLocaleString()} shared it
              </p>
            </div>
          )}
          <p className="label legend">
            <span className="key key-target" /> first 300 &nbsp;{" "}
            <span className="key key-reached" /> saw it &nbsp;{" "}
            <span className="key key-shared" /> shared it
          </p>
        </div>
        <div className="traveled-map">
          {hasWebGL() ? (
            <Suspense fallback={<p className="label">loading the city…</p>}>
              <City3D spread={spread} hour={hour} />
            </Suspense>
          ) : (
            <p className="label">This part needs WebGL to show the city.</p>
          )}
        </div>
      </div>
    </section>
  );
}
