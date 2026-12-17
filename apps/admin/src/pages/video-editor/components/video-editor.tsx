import type { Category, Video } from "@vv/contracts";
import { ErrorBox } from "@/components/error-box";
import { useVideoForm } from "../hooks/use-video-form";
import { EditorHeading } from "./editor-heading";
import { FormActions } from "./form-actions";
import { ImageSection } from "./image-section";
import { SelectionSection } from "./selection-section";
import { StorySection } from "./story-section";
import { ValidationSummary } from "./validation-summary";

export function VideoEditor({
  video,
  categories,
  firstVideo,
}: {
  video?: Video;
  categories: Category[];
  firstVideo: boolean;
}) {
  const form = useVideoForm({ video, categories });
  return (
    <>
      <EditorHeading isNew={!video} firstVideo={firstVideo} />
      <form className="video-form" onSubmit={form.submit}>
        <StorySection values={form.values} update={form.update} />
        <ImageSection
          values={form.values}
          update={form.update}
          categories={categories}
          youtubeId={form.youtubeId}
          onUploadBusy={form.setUploadBusy}
        />
        <SelectionSection values={form.values} update={form.update} />
        {form.validationErrors.length > 0 && (
          <ValidationSummary errors={form.validationErrors} />
        )}
        {form.save.error && <ErrorBox error={form.save.error} />}
        <FormActions
          saving={form.save.isPending}
          busy={form.busy}
          includeInSite={form.values.includeInSite}
        />
      </form>
    </>
  );
}
