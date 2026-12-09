import { useState } from "react";
import Chapter from "../components/chapters";
import useData from "../useData";
import RecordTable from "../components/recordtable";

// the deepfakes main line getting shorter the more you open it
function mood(count) {
  if (count === 0) return "There's nothing in there you need.";
  if (count < 3) return "Why are you looking at that?";
  if (count < 6) return "Files get copied. Dates change.";
  if (count < 10) return "I don't know who that is.";
  return "Stop.";
}

function UploadCompare({ versions }) {
  const [before, after] = versions;
  return (
    <div className="compare">
      {[before, after].map((v) => (
        <div key={v.version} className="compare-col">
          <p className="label">
            version {v.version} · valid from{" "}
            {v.valid_from.slice(0, 16).replace("T", " ")}
          </p>
          <p className="compare-date">
            {v.recorded_at.slice(0, 16).replace("T", " ")}
          </p>
          <p className="label">
            recorded at{v.edited_by ? ` · edited by ${v.edited_by}` : ""}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function MadeOf() {
  const records = useData("records.json");
  const versions = useData("upload_versions.json");
  const [openId, setOpenId] = useState(null);
  const [seen, setSeen] = useState([]);

  function open(id) {
    setOpenId(openId === id ? null : id);
    if (!seen.includes(id)) setSeen([...seen, id]);
  }

  if (!records) return null;

  return (
    <Chapter label="vi. what I'm made of">
      <p className="mono madeof-line">{mood(seen.length)}</p>
      <p className="label" style={{ marginTop: 12 }}>
        records opened · {seen.length} of {records.length}
      </p>

      <div className="cards">
        {records.map((r) => (
          <div
            key={r.id}
            className={`card ${openId === r.id ? "open" : ""} ${seen.includes(r.id) ? "seen" : ""}`}
          >
            <button
              className="card-head"
              onClick={() => open(r.id)}
              aria-expanded={openId === r.id}
            >
              <span>{r.title}</span>
              <span className="label">
                {openId === r.id ? "close" : "open"}
              </span>
            </button>

            {openId === r.id && (
              <div className="card-body">
                {r.id === "upload" && versions ? (
                  <UploadCompare versions={versions} />
                ) : (
                  <RecordTable rows={r.rows} />
                )}
                {r.deepfake_says && (
                  <p className="mono card-aside">"{r.deepfake_says}"</p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </Chapter>
  );
}
