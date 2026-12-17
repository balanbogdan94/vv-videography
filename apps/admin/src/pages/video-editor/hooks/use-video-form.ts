import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  videoInputSchema,
  youtubeIdFromUrl,
  type Category,
  type Video,
  type VideoInput,
} from "@vv/contracts";
import { useCommand } from "@/hooks/use-command";
import { contentService } from "@/services/content-service";
import type { UploadKind } from "../models/upload-rules";
import {
  initialFormValues,
  saveMessage,
  toVideoInputCandidate,
  validationMessages,
  type VideoFormValues,
} from "../models/video-form";

export function useVideoForm({
  video,
  categories,
}: {
  video?: Video;
  categories: Category[];
}) {
  const navigate = useNavigate();
  const [values, setValues] = useState(() =>
    initialFormValues(video, categories),
  );
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [uploading, setUploading] = useState<Record<string, boolean>>({});

  const save = useCommand(
    (input: VideoInput) => contentService.saveVideo(input, video?.id),
    (input) => saveMessage(input.includeInSite),
  );
  const youtubeId = youtubeIdFromUrl(values.youtubeUrl);
  const busy = Object.values(uploading).some(Boolean);

  const update = (patch: Partial<VideoFormValues>) =>
    setValues((current) => ({ ...current, ...patch }));
  const setUploadBusy = (kind: UploadKind, value: boolean) =>
    setUploading((current) => ({ ...current, [kind]: value }));

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || save.isPending) return;
    const parsed = videoInputSchema.safeParse(
      toVideoInputCandidate(values, youtubeId),
    );
    if (!parsed.success) {
      setValidationErrors(validationMessages(parsed.error.issues));
      return;
    }
    setValidationErrors([]);
    save.mutate(parsed.data, {
      onSuccess: () => {
        void navigate({ to: "/videos" });
      },
    });
  }

  return {
    values,
    update,
    youtubeId,
    busy,
    setUploadBusy,
    validationErrors,
    save,
    submit,
  };
}
