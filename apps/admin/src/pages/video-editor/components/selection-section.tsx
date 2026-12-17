import type { FormUpdate, VideoFormValues } from "../models/video-form";

export function SelectionSection({
  values,
  update,
}: {
  values: VideoFormValues;
  update: FormUpdate;
}) {
  return (
    <section className="form-section">
      <div className="section-heading">
        <span className="eyebrow">03 / Selecția</span>
      </div>
      <label className="check-row">
        <input
          type="checkbox"
          checked={values.featured}
          onChange={(e) => update({ featured: e.target.checked })}
        />
        <span>
          Film ales
          <span className="caption">
            Poate apărea în selecția de pe pagina principală.
          </span>
        </span>
      </label>
      <label className="check-row">
        <input
          type="checkbox"
          checked={values.includeInSite}
          onChange={(e) => update({ includeInSite: e.target.checked })}
        />
        <span>
          Include în site
          <span className="caption">
            Lasă opțiunea debifată pentru a păstra filmul ca ciornă. Bifarea îl
            adaugă în selecția pentru următoarea publicare.
          </span>
        </span>
      </label>
    </section>
  );
}
