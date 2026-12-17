import { Link } from "@tanstack/react-router";
import type { Category } from "@vv/contracts";
import { SelectField } from "@/components/select-field";
import type { UploadKind } from "../models/upload-rules";
import type {
  FormUpdate,
  VideoFormat,
  VideoFormValues,
} from "../models/video-form";
import { FileSourceFields } from "./file-source-fields";
import { SourcePicker } from "./source-picker";
import { YoutubeSourceField } from "./youtube-source-field";

export function ImageSection({
  values,
  update,
  categories,
  youtubeId,
  onUploadBusy,
}: {
  values: VideoFormValues;
  update: FormUpdate;
  categories: Category[];
  youtubeId: string | null;
  onUploadBusy: (kind: UploadKind, busy: boolean) => void;
}) {
  return (
    <section className="form-section">
      <div className="section-heading">
        <span className="eyebrow">02 / Imaginea</span>
      </div>
      <div className="form-grid">
        <label>
          Categorie
          <SelectField
            required
            value={values.categoryId}
            onValueChange={(categoryId) => update({ categoryId })}
            placeholder="Alege o categorie"
            options={categories.map((c) => ({
              value: c.id,
              label: c.name.ro,
            }))}
          />
        </label>
        <label>
          Format
          <SelectField
            value={values.format}
            onValueChange={(value) =>
              update({ format: value as VideoFormat, poster: undefined })
            }
            options={[
              { value: "portrait", label: "Vertical · 9:16" },
              { value: "landscape", label: "Orizontal · 16:9" },
            ]}
          />
        </label>
      </div>
      {!categories.length && (
        <p className="caption">
          Adaugă mai întâi o categorie în pagina{" "}
          <Link className="inline-link" to="/categories">
            Categorii
          </Link>
          .
        </p>
      )}
      <SourcePicker
        sourceType={values.sourceType}
        onChange={(sourceType) => update({ sourceType })}
      />
      {values.sourceType === "file" ? (
        <FileSourceFields
          values={values}
          update={update}
          onUploadBusy={onUploadBusy}
        />
      ) : (
        <YoutubeSourceField
          youtubeUrl={values.youtubeUrl}
          youtubeId={youtubeId}
          onChange={(youtubeUrl) => update({ youtubeUrl })}
        />
      )}
    </section>
  );
}
