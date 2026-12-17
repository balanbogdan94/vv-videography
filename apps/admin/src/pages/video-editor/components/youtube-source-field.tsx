import { ArrowUpRight } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";

export function YoutubeSourceField({
  youtubeUrl,
  youtubeId,
  onChange,
}: {
  youtubeUrl: string;
  youtubeId: string | null;
  onChange: (url: string) => void;
}) {
  return (
    <label>
      Link YouTube
      <Input
        type="url"
        required
        value={youtubeUrl}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://www.youtube.com/shorts/…"
      />
      <span className="caption">
        Acceptă linkuri watch, Shorts și youtu.be. Thumbnail-ul vine de pe
        YouTube.
      </span>
      {youtubeId && (
        <a
          className="inline-link"
          href={`https://www.youtube.com/watch?v=${youtubeId}`}
          target="_blank"
          rel="noreferrer"
        >
          Verifică filmul pe YouTube
          <ArrowUpRight size={17} />
        </a>
      )}
    </label>
  );
}
