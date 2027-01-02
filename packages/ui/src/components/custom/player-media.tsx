import { useEffect, useState } from 'react';

import { PauseIcon, PlayIcon, Volume2Icon, VolumeXIcon } from 'lucide-react';

import { PlayerButton, PlayerTime } from '@workspace/ui/components/custom/player-controls';
import { Slider } from '@workspace/ui/components/slider';
import type { MediaRef, useMedia } from '@workspace/ui/hooks/use-media';

const speeds = [1, 1.25, 1.5, 2];

interface PlayerMediaProps {
  mediaRef: MediaRef;
  media: ReturnType<typeof useMedia>;
}

// Renders Alone While Playing
function PlayerProgress({ mediaRef, media: { isPlaying, duration } }: PlayerMediaProps) {
  const [time, setTime] = useState(0);

  useEffect(() => {
    const media = mediaRef.current!;
    const handleTime = () => setTime(media.currentTime);
    media.addEventListener('timeupdate', handleTime);
    return () => media.removeEventListener('timeupdate', handleTime);
  }, [mediaRef]);

  // Smooth in Short Ones
  useEffect(() => {
    if (!isPlaying) return;
    let frame = requestAnimationFrame(function handleFrame() {
      setTime(mediaRef.current!.currentTime);
      frame = requestAnimationFrame(handleFrame);
    });
    return () => cancelAnimationFrame(frame);
  }, [mediaRef, isPlaying]);

  function handleSeek(time: number) {
    mediaRef.current!.currentTime = time;
    setTime(time);
  }

  return (
    <PlayerTime
      time={time}
      duration={duration}
      onSeek={handleSeek}
    />
  );
}

// Same in Video and Audio
export function PlayerMedia({ mediaRef, media }: PlayerMediaProps) {
  const { isPlaying, isMuted, volume, speed, togglePlay, toggleMute } = media;

  function handleVolume(volume: number) {
    mediaRef.current!.volume = volume;
    mediaRef.current!.muted = volume === 0;
  }

  function handleSpeed() {
    mediaRef.current!.playbackRate = speeds[(speeds.indexOf(speed) + 1) % speeds.length]!;
  }

  return (
    <>
      <PlayerButton
        label={isPlaying ? 'Pause' : 'Play'}
        onClick={togglePlay}
      >
        {isPlaying ? <PauseIcon className="fill-current" /> : <PlayIcon className="fill-current" />}
      </PlayerButton>
      <PlayerProgress
        mediaRef={mediaRef}
        media={media}
      />
      <PlayerButton
        label={isMuted ? 'Unmute' : 'Mute'}
        onClick={toggleMute}
      >
        {isMuted ? <VolumeXIcon /> : <Volume2Icon />}
      </PlayerButton>
      <Slider
        aria-label="Volume"
        min={0}
        max={1}
        step={0.05}
        value={[isMuted ? 0 : volume]}
        className="mr-2 hidden w-16 cursor-pointer @lg:flex"
        onValueChange={([volume]) => handleVolume(volume!)}
      />
      <PlayerButton
        label="Speed"
        className="hidden w-11 text-xs tabular-nums @md:inline-flex"
        onClick={handleSpeed}
      >
        {speed}x
      </PlayerButton>
    </>
  );
}
