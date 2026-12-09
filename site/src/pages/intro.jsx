import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveProfile } from "../targeting";

export default function Intro() {
  const navigate = useNavigate();
  const [age, setAge] = useState("");
  const [lean, setLean] = useState(0);
  const [trust, setTrust] = useState(50);
  const [online, setOnline] = useState("");
  const [supports, setSupports] = useState(null);
  const [error, setError] = useState("");

  function begin(e) {
    e.preventDefault();
    if (!age || age < 18 || age > 100)
      return setError("Enter an age between 18 and 100.");
    if (online === "" || online < 0 || online > 24)
      return setError("Enter hours online, 0 to 24.");
    if (supports === null) return setError("Answer the last question.");
    saveProfile({
      age: Number(age),
      lean: lean / 100,
      trust: trust / 100,
      online: Number(online),
      supports,
    });
    navigate("/story");
  }

  return (
    <main className="page intro">
      <p className="label">case 1103 · new york, 2041</p>
      <p className="intro-lead">
        A video ended a campaign. Nobody could prove it was real.
      </p>
      <p className="label" style={{ marginTop: 16 }}>
        Before you begin, a few questions. Your answers stay in your browser.
      </p>

      <form onSubmit={begin} className="intro-form">
        <label>
          How old are you?
          <input
            type="number"
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              setError("");
            }}
          />
        </label>

        <label>
          Where do you lean politically?
          <input
            type="range"
            min="-100"
            max="100"
            value={lean}
            onChange={(e) => setLean(Number(e.target.value))}
          />
          <span className="range-ends label">
            <span>left</span>
            <span>right</span>
          </span>
        </label>

        <label>
          How much do you trust the news?
          <input
            type="range"
            min="0"
            max="100"
            value={trust}
            onChange={(e) => setTrust(Number(e.target.value))}
          />
          <span className="range-ends label">
            <span>not at all</span>
            <span>completely</span>
          </span>
        </label>

        <label>
          Hours a day online?
          <input
            type="number"
            value={online}
            onChange={(e) => {
              setOnline(e.target.value);
              setError("");
            }}
          />
        </label>

        <fieldset>
          <legend>
            Theo Marsh: former public defender, fought for tenant protections.
            Would you vote for him?
          </legend>
          <div className="intro-yesno">
            <button
              type="button"
              className={supports === true ? "picked" : ""}
              onClick={() => {
                setSupports(true);
                setError("");
              }}
            >
              Yes
            </button>
            <button
              type="button"
              className={supports === false ? "picked" : ""}
              onClick={() => {
                setSupports(false);
                setError("");
              }}
            >
              No
            </button>
          </div>
        </fieldset>

        {error && <p className="intro-error">{error}</p>}
        <button type="submit" className="intro-begin">
          begin →
        </button>
      </form>
    </main>
  );
}
