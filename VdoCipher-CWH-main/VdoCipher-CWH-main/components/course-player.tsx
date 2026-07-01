"use client";

import { useEffect, useState } from "react";

type PlayerVideo = { id: string; title: string };

export function CoursePlayer({ videos }: { videos: PlayerVideo[] }) {
  const [selectedId, setSelectedId] = useState(videos[0]?.id ?? null);

  if (videos.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        This course has no videos yet.
      </p>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
      <div className="aspect-video w-full overflow-hidden rounded-2xl border border-black/[.08] bg-black dark:border-white/[.145]">
        {selectedId ? (
          <VdoPlayer key={selectedId} videoId={selectedId} />
        ) : null}
      </div>

      <ul className="flex flex-col gap-2">
        {videos.map((video, index) => {
          const active = video.id === selectedId;
          return (
            <li key={video.id}>
              <button
                onClick={() => setSelectedId(video.id)}
                className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                  active
                    ? "border-transparent bg-foreground text-background"
                    : "border-black/[.08] hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
                }`}
              >
                <span className="text-xs opacity-60">{index + 1}</span>
                <span>{video.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function VdoPlayer({ videoId }: { videoId: string }) {
  const [playback, setPlayback] = useState<{
    otp: string;
    playbackInfo: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPlayback(null);
    setError(null);

    fetch(`/api/videos/${videoId}/otp`, { method: "POST" })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error ?? "Could not load video");
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled) setPlayback(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [videoId]);

  if (error) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-red-400">
        {error}
      </div>
    );
  }

  if (!playback) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-zinc-400">
        Loading video…
      </div>
    );
  }

  const src = `https://player.vdocipher.com/v2/?otp=${encodeURIComponent(
    playback.otp,
  )}&playbackInfo=${encodeURIComponent(playback.playbackInfo)}`;

  return (
    <iframe
      key={videoId}
      src={src}
      allow="encrypted-media; fullscreen"
      allowFullScreen
      className="h-full w-full border-0"
      title="Course video"
    />
  );
}
