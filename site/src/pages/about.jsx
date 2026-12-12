import { Link } from "react-router-dom";
import useData from "../useData";
import LineChart from "../components/LineChart";
import PixelFrame from "../components/PixelFrame";

const STEPS = [
  [
    "The world",
    "world.py",
    "8,000 synthetic New Yorkers, each with a borough, age, political lean, trust in the press and time online. Neighborhoods lean alike, and people mostly follow people like them.",
  ],
  [
    "The behavior network",
    "models.py",
    "A PyTorch network learns how a resident reacts to the video: how likely they are to believe it and share it, given who around them already has.",
  ],
  [
    "The targeting network",
    "models.py",
    "A second network ranks every resident by how likely they are to spread a scandal. The top 300 saw the video first.",
  ],
  [
    "Nine days",
    "simulate.py",
    "The city is played out hour by hour. Each hour, everyone who has seen the video gets a prediction from the behavior network. Some share it, and their followers see it next.",
  ],
  [
    "The evidence",
    "evidence.py",
    "The records that expose the fake, written by hand to match the true story: the edited upload date, the bar that opened in 2021, the panel, the payments.",
  ],
  [
    "The checks",
    "checks.py",
    "22 tests confirm every clue holds before anything reaches this site.",
  ],
];

export default function About() {
  const about = useData("about.json");
  const reach = useData("reach_by_hour.json");
  const logs = about?.training_logs;
  const t = about?.tables;

  return (
    <main className="page about">
      <p className="label">about this project</p>
      <h1 className="about-title">The city is synthetic. The method is not.</h1>
      <p className="about-lead">
        Everyone in this story was generated. No real person's data was used.
        The deepfake's spread was not scripted: it came out of a simulation,
        driven by two neural networks.
      </p>

      {t && (
        <div className="about-stats">
          <div>
            <p className="about-num">{about.residents.toLocaleString()}</p>
            <p className="label">residents</p>
          </div>
          <div>
            <p className="about-num">{t.follows.toLocaleString()}</p>
            <p className="label">connections between them</p>
          </div>
          <div>
            <p className="about-num">216</p>
            <p className="label">hours simulated</p>
          </div>
          <div>
            <p className="about-num">{t.exposures.toLocaleString()}</p>
            <p className="label">saw the video</p>
          </div>
        </div>
      )}

      <section className="about-section">
        <h2 className="about-h2">How it was built</h2>
        <ol className="about-steps">
          {STEPS.map(([title, file, text]) => (
            <li key={title}>
              <p className="about-step-title">
                {title} <span className="label">{file}</span>
              </p>
              <p className="about-step-text">{text}</p>
            </li>
          ))}
        </ol>
        <p className="label">
          Python, pandas and PyTorch build the city. This site, in React, only
          reads what the pipeline exports.
        </p>
      </section>

      {reach && (
        <section className="about-section">
          <h2 className="about-h2">The spread came out in three waves</h2>
          <p className="about-step-text">
            Nobody told the simulation when to speed up. The waves come from the
            fake accounts, the influencers and the press, plus people sleeping
            overnight.
          </p>
          <LineChart
            points={reach
              .slice(0, 73)
              .map((r) => [r.hour, r.residents_reached])}
            xLabel="hours after the first post (first 3 days)"
            yLabel="residents reached"
            markers={[
              { x: 0, label: "fake accounts" },
              { x: 7.3, label: "influencers" },
              { x: 18.8, label: "press" },
            ]}
            format={(v) => Math.round(v).toLocaleString()}
          />
        </section>
      )}

      {logs && (
        <section className="about-section">
          <h2 className="about-h2">The networks learning</h2>
          <p className="about-step-text">
            Loss is how wrong a network's guesses are. It drops as the network
            learns, then levels off. It never reaches zero, because people in
            the city are partly random.
          </p>
          <div className="about-charts">
            <div>
              <p className="label">behavior network</p>
              <LineChart
                points={logs.resident_model}
                xLabel="training rounds"
                yLabel="loss"
                format={(v) => v.toFixed(2)}
                height={200}
              />
            </div>
            <div>
              <p className="label">targeting network</p>
              <LineChart
                points={logs.targeting_model}
                xLabel="training rounds"
                yLabel="loss"
                format={(v) => v.toFixed(2)}
                height={200}
              />
            </div>
          </div>
        </section>
      )}

      <section className="about-section about-end">
        <div className="about-frame">
          <PixelFrame
            seams={7}
            caption="the video, with every seam the records expose"
          />
        </div>
        <p className="about-step-text">
          The targeting network does what real campaigns do: it ranks people by
          how easy they are to reach and persuade. You can see how it would have
          scored you at the end of the story.
        </p>
        <p style={{ marginTop: 24 }}>
          <Link to="/" className="label about-link">
            start the story →
          </Link>
        </p>
      </section>
    </main>
  );
}
