import { useState } from "react";
import Chapter from "../components/chapters";
import PixelFrame from "../components/PixelFrame";
import useData from "../useData";

function format(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value))
    return value.slice(0, 16).replace("T", " ");
  if (typeof value === "boolean") return value ? "yes" : "no";
  return String(value);
}

function RecordTable({ rows }) {
  if (!rows?.length) return null;
  const columns = Object.keys(rows[0]);
  return (
    <div className="record-table-wrap">
      <table className="record-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c.replaceAll("_", " ")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {columns.map((c) => (
                <td key={c}>{format(row[c])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function mood(count) {
  if (count === 0) return "There's nothing in there you need.";
  if (count < 3) return "Why are you looking at that?";
  if (count < 6) return "Files get copied. Dates change.";
  if (count < 10) return "I don't know who that is.";
  return "Stop.";
}

function UploadCompare({ versions }) {
  return (
    <div className="compare">
      {versions.map((v) => (
        <div key={v.version} className="compare-col">
          <p className="label">
            version {v.version} · valid from {format(v.valid_from)}
          </p>
          <p className="compare-date">{format(v.recorded_at)}</p>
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
      <div className="split split-top">
        <div className="split-text">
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
        </div>
        {/* the frame comes apart at its seams as records are opened */}
        <div className="split-visual sticky-visual">
          <PixelFrame
            seams={seen.length}
            caption={seen.length ? "where I was stitched together" : "me"}
          />
        </div>
      </div>
    </Chapter>
  );
}
