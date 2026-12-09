import { Link } from "react-router-dom";

export default function Intro() {
  return (
    <main className="page">
      <p className="label">case 1103</p>
      <p className="mono" style={{ fontSize: 30, marginTop: 24 }}>
        A video ended a campaign. Nobody could prove it was real.
      </p>
      <Link
        to="/story"
        className="mono"
        style={{ display: "inline-block", marginTop: 48, color: "var(--ink)" }}
      >
        begin →
      </Link>
    </main>
  );
}
