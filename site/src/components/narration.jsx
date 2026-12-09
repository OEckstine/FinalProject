//handles the narration display
export default function Narration({ lines }) {
  return (
    <div className="narration">
      {lines.map((line) => <p key={line}>{line}</p>)}
    </div>
  );
}