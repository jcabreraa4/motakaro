import { useEffect, useState } from 'react';

export type MediaRef = React.RefObject<HTMLMediaElement | null>;

const events = ['play', 'pause', 'volumechange', 'ratechange', 'loadedmetadata', 'durationchange'];

// What a Video and an Audio Share
export function useMedia(mediaRef: MediaRef) {
  const [state, setState] = useState({ isPlaying: false, isMuted: false, volume: 1, speed: 1, duration: 0 });

  useEffect(() => {
    const media = mediaRef.current!;
    const handleChange = () => setState({ isPlaying: !media.paused, isMuted: media.muted, volume: media.volume, speed: media.playbackRate, duration: Number.isFinite(media.duration) ? media.duration : 0 });
    handleChange(); // Loaded Before React
    events.forEach((event) => media.addEventListener(event, handleChange));
    return () => events.forEach((event) => media.removeEventListener(event, handleChange));
  }, [mediaRef]);

  function togglePlay() {
    const media = mediaRef.current!;
    if (media.paused)
      media.play().catch(() => {}); // Its Error Has an Event
    else media.pause();
  }

  function toggleMute() {
    const media = mediaRef.current!;
    media.muted = !media.muted;
    if (!media.muted && !media.volume) media.volume = 1;
  }

  return { ...state, togglePlay, toggleMute };
}
