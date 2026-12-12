import { useState } from "react";
import Chapter from "../components/chapters";
import Narration from "../components/narration";
import PixelFrame from "../components/PixelFrame";

const TRANSCRIPT = [
  { time: "00:03", text: '"So you know how this works."' },
  { time: "00:11", text: '"Nobody in that office is going to say anything."' },
  {
    time: "00:24",
    redacted: true,
    reaction: '"I had to stop watching at 0:24."',
    who: "reply, 214 likes",
  },
  {
    time: "00:33",
    redacted: true,
    reaction: '"My mom worked with him. I called her."',
    who: "reply, Bushwick",
  },
  {
    time: "00:41",
    redacted: true,
    reaction: '"I don\'t need to hear the rest."',
    who: "repost caption",
  },
  {
    time: "00:58",
    redacted: true,
    reaction: '"This is the one that ended it for me."',
    who: "reply, Astoria",
  },
  { time: "01:06", text: '"That\'s just how it is."' },
];

export default function WhatIShow() {
  const [opened, setOpened] = useState([]);

  function open(time) {
    if (!opened.includes(time)) setOpened([...opened, time]);
  }

  return (
    <Chapter label="ii. what I show">
      <div style={{ marginTop: 40 }}>
        <Narration
          lines={[
            "I'm not proud of what he says. I'm proud that someone finally heard it.",
            "People like him are careful in public. I'm what he's like when he isn't.",
          ]}
        />
      </div>

      <div className="split split-top">
        <div className="transcript split-text">
          {TRANSCRIPT.map((line) => (
            <div className="line" key={line.time}>
              <span className="time">{line.time}</span>
              {!line.redacted && <span className="words">{line.text}</span>}
              {line.redacted && !opened.includes(line.time) && (
                <button
                  className="redacted"
                  onClick={() => open(line.time)}
                  aria-label={`Redacted line at ${line.time}. Show a reaction.`}
                />
              )}
              {line.redacted && opened.includes(line.time) && (
                <p className="words reaction">
                  {line.reaction}
                  <small className="label">{line.who}</small>
                </p>
              )}
            </div>
          ))}
          <p className="label" style={{ marginTop: 24 }}>
            tap a blacked-out line
          </p>
        </div>
        <div className="split-visual sticky-visual">
          <PixelFrame
            flash={opened.length}
            caption={`frame ${opened.length ? opened[opened.length - 1] : "00:00"}`}
          />
        </div>
      </div>
    </Chapter>
  );
}
