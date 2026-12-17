import type { SourceType } from "../models/video-form";

export function SourcePicker({
  sourceType,
  onChange,
}: {
  sourceType: SourceType;
  onChange: (type: SourceType) => void;
}) {
  return (
    <fieldset className="source-picker">
      <legend>Sursă video</legend>
      {(["file", "youtube"] as const).map((type) => (
        <label className={sourceType === type ? "selected" : ""} key={type}>
          <input
            type="radio"
            name="source"
            value={type}
            checked={sourceType === type}
            onChange={() => onChange(type)}
          />
          {type === "file" ? "Fișier propriu" : "YouTube"}
        </label>
      ))}
    </fieldset>
  );
}
