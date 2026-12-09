import { useState } from "react";
import Chapter from "../components/chapters";
import Narration from "../components/narration";
import useData from "../useData";

const CHOICES = [
  "Yes. He said it.",
  "No. It's fake.",
  "I'm not sure.",
];

// read and save the visitor's answer in their browser.
function loadAnswer() {
  try { return localStorage.getItem("case1103_first_answer"); } catch { return null; }
}
function saveAnswer(answer) {
  try { localStorage.setItem("case1103_first_answer", answer); } catch {}
}

export default function Gone() {
  const timeline = useData("timeline.json");
  const [answer, setAnswer] = useState(loadAnswer());
  const last = timeline?.[timeline.length - 1];   //on day 9 he suspends

  function choose(choice) {
    if (answer) return;       // locked once chosen
    saveAnswer(choice);
    setAnswer(choice);
  }

  return (
    <Chapter label="v. gone · day 9">
      <div style={{ marginTop: 40 }}>
        <Narration lines={["He's off the ballot. I did that.", "Somebody had to."]} />
      </div>

      {last && <p className="gone-event">{last.event}.</p>}
      <p className="label">Ballots already mailed still show his name.</p>

      <div className="choice">
        <p className="choice-q">Do you believe the video?</p>
        <div className="choice-options">
          {CHOICES.map((c) => (
            <button key={c} onClick={() => choose(c)} disabled={!!answer}
              className={`choice-btn ${answer === c ? "picked" : ""}`}>
              {c}
            </button>
          ))}
        </div>
        {answer && <p className="label" style={{ marginTop: 16 }}>Your answer is saved. You can't change it.</p>}
      </div>

      <p className="colleague">
        "He never said anything like that to me. Nobody asked me."
        <span className="label">former colleague</span>
      </p>
    </Chapter>
  );
}