function format(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return value.slice(0, 16).replace("T", " ");
  }
  if (typeof value === "boolean") return value ? "yes" : "no";
  return String(value);
}

export default function RecordTable({ rows }) {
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
