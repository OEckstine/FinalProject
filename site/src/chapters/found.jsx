import Chapter from "../components/chapters";
import Narration from "../components/narration";
import PixelFrame from "../components/PixelFrame";
import useData from "../useData";

export default function Found() {
  const uploads = useData("upload_versions.json");
  const shown = uploads?.find((u) => u.version === 2); // the faked 2019 date

  return (
    <Chapter label="i. found">
      <div className="split">
        <div className="split-text">
          <Narration
            lines={[
              "I don't remember being made. I remember being found.",
              "An old phone. A bar on Atlantic Avenue. 2019. He didn't know anyone was recording.",
              "I waited a long time for someone to see me.",
            ]}
          />
        </div>
        <div className="split-visual">
          <PixelFrame
            assemble
            caption={
              shown
                ? `${shown.file} · 01:14 · recorded ${shown.recorded_at.slice(0, 10)}`
                : ""
            }
          />
        </div>
      </div>
    </Chapter>
  );
}
