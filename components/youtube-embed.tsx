"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { parseYouTubeVideoId } from "@/lib/youtube";

type Props = {
  url: string;
  title: string;
};

/** Video YouTube yang diputar di tempat: gambar sampul dulu, iframe muncul saat diklik. */
export default function YouTubeEmbed({ url, title }: Props) {
  const [playing, setPlaying] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);
  const videoId = parseYouTubeVideoId(url);
  if (!videoId) return null;

  if (playing) {
    return (
      <div className="aspect-video overflow-hidden rounded-xl">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={`Video ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Putar video rujukan ${title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-xl border bg-ink"
    >
      {!thumbnailFailed && (
        <Image
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 560px"
          className="object-cover"
          onError={() => setThumbnailFailed(true)}
        />
      )}
      <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-ink/40">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:scale-105">
          <Play className="size-6 translate-x-0.5" />
        </span>
      </span>
    </button>
  );
}
