"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

/** Click-to-play YouTube video. Nothing loads from the player until the visitor taps. */
export default function ArticleVideo({ youtubeId, title }: { youtubeId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure className="mt-8">
      <div className="relative aspect-video overflow-hidden rounded-sm bg-ink/5">
        {playing ? (
          <iframe
            title={title}
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            className="absolute inset-0"
            onClick={() => {
              setPlaying(true);
              trackEvent("watch_video", { video_id: youtubeId, platform: "youtube" });
            }}
            aria-label={`Play video: ${title}`}
          >
            <Image
              src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
              alt=""
              fill
              sizes="(min-width: 768px) 44rem, 100vw"
              className="object-cover"
              priority
              unoptimized
            />
            <span className="absolute inset-0 flex items-center justify-center bg-ink/25">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-paper text-maroon shadow-sm">
                <Play size={22} fill="currentColor" aria-hidden />
              </span>
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-sm text-ink-muted">Watch: {title}</figcaption>
    </figure>
  );
}
