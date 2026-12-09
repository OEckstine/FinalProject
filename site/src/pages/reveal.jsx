import { Link } from "react-router-dom";
import useData from "../useData";
import { scoreVisitor, loadProfile } from "../targeting";

export default function Reveal() {
  const targeting = useData("targeting.json");
  const profile = loadProfile();

  if (!profile) {
    return (
      <main className="page">
        <p className="mono">You skipped the questions.</p>
        <Link to="/" className="label" style={{ color: "var(--ink)" }}>
          Answer them →
        </Link>
      </main>
    );
  }
  if (!targeting) return null;

  const score = scoreVisitor(targeting.model, profile);
  const chosen = score >= targeting.threshold_score;

  return (
    <main className="page reveal-page">
      <p className="label">
        the same network that chose the first 300 scored you
      </p>
      <p className="reveal-score">{Math.round(score * 100)}</p>
      <p className="label">
        your score · the cutoff was{" "}
        {Math.round(targeting.threshold_score * 100)}
      </p>

      <p className="mono reveal-verdict">
        {chosen
          ? "You would have seen me first. Sunday, 11:40 pm."
          : "You weren't one of the first 300. I would have reached you anyway, through someone you trust."}
      </p>

      <div className="reveal-why">
        <p className="label">what the network looked at</p>
        <p>
          {profile.online} hours online a day ·{" "}
          {Math.round(profile.trust * 100)}% trust in the news · age{" "}
          {profile.age}
        </p>
      </div>

      <Link to="/story" className="label" style={{ color: "var(--ink)" }}>
        ← back to the story
      </Link>
    </main>
  );
}
