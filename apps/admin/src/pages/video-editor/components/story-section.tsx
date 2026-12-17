import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  formLanguages,
  type FormUpdate,
  type VideoFormValues,
} from "../models/video-form";

export function StorySection({
  values,
  update,
}: {
  values: VideoFormValues;
  update: FormUpdate;
}) {
  const { title, description } = values;
  return (
    <section className="form-section">
      <div className="section-heading">
        <span className="eyebrow">01 / Povestea</span>
        <span className="caption">Titlurile sunt obligatorii în RO și EN</span>
      </div>
      <div className="bilingual">
        {formLanguages.map((lang) => (
          <div className="language-column" key={lang}>
            <h2>
              {lang === "ro" ? "Română" : "English"}
              <span>{lang.toUpperCase()}</span>
            </h2>
            <label>
              Titlu
              <Input
                required
                maxLength={200}
                aria-label={
                  lang === "ro" ? "Titlu în română" : "Titlu în engleză"
                }
                value={title[lang]}
                onChange={(e) =>
                  update({ title: { ...title, [lang]: e.target.value } })
                }
                placeholder={
                  lang === "ro"
                    ? "Cum se numește filmul?"
                    : "What is the film called?"
                }
              />
            </label>
            <label>
              Descriere
              <Textarea
                rows={5}
                maxLength={6000}
                value={description[lang]}
                onChange={(e) =>
                  update({
                    description: { ...description, [lang]: e.target.value },
                  })
                }
                placeholder={
                  lang === "ro"
                    ? "Puțin context pentru poveste…"
                    : "A little context for the story…"
                }
              />
            </label>
          </div>
        ))}
      </div>
    </section>
  );
}
