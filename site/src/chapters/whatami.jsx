import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Chapter from "../components/chapters";
import Narration from "../components/narration";
import PixelCopies from "../components/PixelCopies";
import useData from "../useData";

function loadAnswer() {
  try {
    return localStorage.getItem("case1103_first_answer");
  } catch {
    return null;
  }
}
function when(iso) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function WhatIAm() {
  const timeline = useData("timeline.json");
  const targeting = useData("targeting.json");
  const [answer, setAnswer] = useState(loadAnswer());

  // update as soon as the visitor answers in chapter 5
  useEffect(() => {
    const onAnswer = (e) => setAnswer(e.detail);
    window.addEventListener("case1103-answer", onAnswer);
    return () => window.removeEventListener("case1103-answer", onAnswer);
  }, []);

  return (
    <Chapter label="vii. what I am">
      <div style={{ marginTop: 40 }}>
        <Narration
          lines={[
            "I wasn't found. I was made. Four days before anyone found me.",
            "I was made by people who wanted his job.",
          ]}
        />
      </div>

      {timeline && (
        <div className="truth">
          <p className="label truth-key">
            ● seen by the public&nbsp;&nbsp;&nbsp;○ happened in secret
          </p>
          {timeline.map((e) => (
            <div
              key={e.time}
              className={`truth-row ${e.public_at_the_time ? "public" : "secret"}`}
            >
              <span className="label">
                {e.public_at_the_time ? "●" : "○"} {when(e.time)}
              </span>
              <span className="truth-event">{e.event}</span>
              <span className="label">{e.actor}</span>
            </div>
          ))}
        </div>
      )}

      {targeting && (
        <div className="targets">
          <p className="truth-heading">How the first 300 were chosen</p>
          <p className="targets-how">{targeting.how}</p>
          <code className="targets-rule">{targeting.rule_as_text}</code>
          <div className="targets-compare">
            {[
              ["The 300 targets", targeting.targets_average],
              ["Everyone else", targeting.everyone_else_average],
            ].map(([name, avg]) => (
              <div key={name}>
                <p className="label">{name}</p>
                <p className="targets-stat">{avg.online_hours} hrs</p>
                <p className="label">online a day</p>
                <p className="targets-stat">
                  {Math.round(avg.press_trust * 100)}%
                </p>
                <p className="label">trust in the press</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="yours">
        <p className="label">
          On day 9, you were asked if you believed the video. You said:
        </p>
        <p className="yours-answer">{answer ?? "You didn't answer."}</p>
        <Link to="/reveal" className="label yours-link">
          Would you have been one of the 300? →
        </Link>
      </div>

      <div className="last">
        <Narration
          lines={[
            "But he could have said it. Couldn't he?",
            "I still think I helped.",
          ]}
        />
        <div style={{ marginTop: 64 }}>
          <PixelCopies />
          <div className="the-end">
            <p className="mono the-end-line">Copies of me don't expire.</p>
            <p className="label">the end</p>
          </div>
        </div>
      </div>
    </Chapter>
  );
}
