'use client';

import { useEffect, useRef, useState } from 'react';

interface InstagramCardMediaProps {
  src: string;
  isVideo: boolean;
  /** Starts the download. Turning it off again keeps the media, the card may still be sliding away. */
  load: boolean;
  /** Off screen or hidden cards stay paused, a playing video keeps downloading. */
  playing: boolean;
}

export default function InstagramCardMedia({ src, isVideo, load, playing }: InstagramCardMediaProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [wasLoaded, setWasLoaded] = useState(load);
  if (load && !wasLoaded) setWasLoaded(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // play() is refused in some power saving modes; the first frame stays then.
    if (playing) video.play().catch(() => {});
    else video.pause();
  }, [playing]);

  if (!load && !wasLoaded) return null;
  if (!isVideo) {
    return <img src={src} alt="" className="w-full h-full object-cover" draggable={false} />;
  }
  return (
    <video
      ref={videoRef}
      src={src}
      className="w-full h-full object-cover"
      muted
      loop
      playsInline
      preload="metadata"
      draggable={false}
    />
  );
}
