import { useState } from "react";
import Chapter from "../components/chapters";
import Narration from "../components/narration";
import PixelPortrait from "../components/PixelPortrait";
import useData from "../useData";

const CHOICES = ["Yes. He said it.", "No. It's fake.", "I'm not sure."];

function loadAnswer() {
  try {
    return localStorage.getItem("case1103_first_answer");
  } catch {
    return null;
  }
}
function saveAnswer(answer) {
  try {
    localStorage.setItem("case1103_first_answer", answer);
  } catch {}
  // tell the rest of the page an answer was given
  window.dispatchEvent(new CustomEvent("case1103-answer", { detail: answer }));
}

export default function Gone() {
  const timeline = useData("timeline.json");
  const [answer, setAnswer] = useState(loadAnswer());
  const last = timeline?.[timeline.length - 1];

  function choose(choice) {
    if (answer) return;
    saveAnswer(choice);
    setAnswer(choice);
  }

  return (
    <Chapter label="v. gone · day 9">
      <div style={{ marginTop: 40 }}>
        <Narration
          lines={["He's off the ballot. I did that.", "Somebody had to."]}
        />
      </div>

      {/* the ballot: his name still printed, struck through */}
      <div
        className="ballot"
        aria-label="A mailed ballot. Theo Marsh's name is still printed on it."
      >
        <p className="label">official ballot · mayor · new york city · 2041</p>
        <p className="ballot-row">
          <span className="ballot-box" />{" "}
          <span className="ballot-name struck">Theo Marsh</span>
        </p>
        <p className="ballot-row">
          <span className="ballot-box" />{" "}
          <span className="ballot-name">Celia Brandt</span>
        </p>
        <p className="label">ballots already mailed still show his name</p>
      </div>

      {last && <p className="gone-event">{last.event}.</p>}

      <div className="choice">
        <p className="choice-q">Do you believe the video?</p>
        <div className="choice-options">
          {CHOICES.map((c) => (
            <button
              key={c}
              onClick={() => choose(c)}
              disabled={!!answer}
              className={`choice-btn ${answer === c ? "picked" : ""}`}
            >
              {c}
            </button>
          ))}
        </div>
        {answer && (
          <p className="label" style={{ marginTop: 16 }}>
            Your answer is saved. You can't change it.
          </p>
        )}
      </div>

      <div className="colleague">
        <PixelPortrait name="former colleague" size={48} />
        <p>
          "He never said anything like that to me. Nobody asked me."
          <span className="label">former colleague</span>
        </p>
      </div>
    </Chapter>
  );
}
