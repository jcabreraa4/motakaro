import { type SyntheticEvent, useEffect, useRef, useState } from 'react';

import { Player, type PlayerRef } from '@remotion/player';
import { MaximizeIcon, MinimizeIcon, PauseIcon, PlayIcon, Volume2Icon, VolumeXIcon } from 'lucide-react';

import { PlayerBar, PlayerButton, PlayerStart, PlayerTime } from '@workspace/ui/components/custom/player-controls';
import { cn } from '@workspace/ui/lib/utils';
import { VideoComposition } from '@workspace/videos/components/video-composition';
import type { VideoProps } from '@workspace/videos/utils/video-script';
import { getTimeline } from '@workspace/videos/utils/video-timeline';

// Looks Like the Video Player
export function VideoPreview(props: VideoProps) {
  const { width, height, fps, durationInFrames, cuts } = getTimeline(props.script);
  const coverFrame = Math.round(cuts[0]!.durationInFrames * 0.7); // With Its Text

  const playerRef = useRef<PlayerRef>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const player = playerRef.current!;
    const handlePlaying = () => setIsPlaying(player.isPlaying());
    const handleFrame = () => setFrame(player.getCurrentFrame());
    const handleMuted = () => setIsMuted(player.isMuted());
    const handleFullscreen = () => setIsFullscreen(document.fullscreenElement === boxRef.current);

    player.addEventListener('play', handlePlaying);
    player.addEventListener('pause', handlePlaying);
    player.addEventListener('frameupdate', handleFrame);
    player.addEventListener('mutechange', handleMuted);
    document.addEventListener('fullscreenchange', handleFullscreen);
    return () => {
      player.removeEventListener('play', handlePlaying);
      player.removeEventListener('pause', handlePlaying);
      player.removeEventListener('frameupdate', handleFrame);
      player.removeEventListener('mutechange', handleMuted);
      document.removeEventListener('fullscreenchange', handleFullscreen);
    };
  }, []);

  // The Event Allows the Sound
  function handlePlay(e?: SyntheticEvent) {
    const player = playerRef.current!;
    if (!hasStarted) player.seekTo(0);
    setHasStarted(true);
    player.toggle(e);
  }

  function handleSeek(time: number) {
    setHasStarted(true);
    playerRef.current!.seekTo(Math.min(durationInFrames - 1, Math.round(time * fps)));
  }

  function handleMute() {
    const player = playerRef.current!;
    if (player.isMuted()) player.unmute();
    else player.mute();
  }

  function handleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else boxRef.current!.requestFullscreen().catch(() => {});
  }

  return (
    <div
      ref={boxRef}
      className={cn('relative overflow-hidden rounded-xl border bg-sidebar', isFullscreen && 'rounded-none border-0 bg-black')}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
    >
      <div
        className="size-full cursor-pointer"
        onClick={handlePlay}
      >
        <Player
          ref={playerRef}
          acknowledgeRemotionLicense
          component={VideoComposition}
          inputProps={props}
          compositionWidth={width}
          compositionHeight={height}
          fps={fps}
          durationInFrames={durationInFrames}
          initialFrame={coverFrame}
          spaceKeyToPlayOrPause={false}
          style={{ width: '100%', height: isFullscreen ? '100%' : undefined }}
        />
      </div>
      {!hasStarted && <PlayerStart />}
      <PlayerBar isVisible={isHovered || (hasStarted && !isPlaying)}>
        <PlayerButton
          label={isPlaying ? 'Pause' : 'Play'}
          onClick={handlePlay}
        >
          {isPlaying ? <PauseIcon className="fill-current" /> : <PlayIcon className="fill-current" />}
        </PlayerButton>
        <PlayerTime
          time={hasStarted ? frame / fps : 0}
          duration={durationInFrames / fps}
          onSeek={handleSeek}
        />
        <PlayerButton
          label={isMuted ? 'Unmute' : 'Mute'}
          onClick={handleMute}
        >
          {isMuted ? <VolumeXIcon /> : <Volume2Icon />}
        </PlayerButton>
        <PlayerButton
          label={isFullscreen ? 'Exit' : 'Fullscreen'}
          onClick={handleFullscreen}
        >
          {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
        </PlayerButton>
      </PlayerBar>
    </div>
  );
}
