'use client';

import { useEffect, useRef, useState } from 'react';

import { MaximizeIcon, MinimizeIcon, PauseIcon, PictureInPicture2Icon, PlayIcon, Volume2Icon, VolumeXIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Slider } from '@workspace/ui/components/slider';
import { Spinner } from '@workspace/ui/components/spinner';
import { formatTime } from '@workspace/ui/lib/format-time';
import { cn } from '@workspace/ui/lib/utils';

const speeds = [1, 1.25, 1.5, 2];
const hideDelay = 2500; // Without Moving the Mouse
const skipSeconds = 5;

type VideoRef = React.RefObject<HTMLVideoElement | null>;

interface PlayerButtonProps {
  label: string;
  className?: string;
  onClick: () => void;
  children: React.ReactNode;
}

function PlayerButton({ label, className, onClick, children }: PlayerButtonProps) {
  return (
    <TextTooltip text={label}>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label={label}
        className={className}
        onClick={onClick}
      >
        {children}
      </Button>
    </TextTooltip>
  );
}

// Renders Alone While Playing
function PlayerProgress({ videoRef, isPlaying, duration }: { videoRef: VideoRef; isPlaying: boolean; duration: number }) {
  const [time, setTime] = useState(0);

  useEffect(() => {
    const video = videoRef.current!;
    const handleTime = () => setTime(video.currentTime);
    video.addEventListener('timeupdate', handleTime);
    return () => video.removeEventListener('timeupdate', handleTime);
  }, [videoRef]);

  // Smooth in Short Videos
  useEffect(() => {
    if (!isPlaying) return;
    let frame = requestAnimationFrame(function handleFrame() {
      setTime(videoRef.current!.currentTime);
      frame = requestAnimationFrame(handleFrame);
    });
    return () => cancelAnimationFrame(frame);
  }, [videoRef, isPlaying]);

  function handleSeek(time: number) {
    videoRef.current!.currentTime = time;
    setTime(time);
  }

  return (
    <>
      <Slider
        aria-label="Time"
        min={0}
        max={duration || 1}
        step={0.1}
        value={[time]}
        disabled={!duration}
        className="min-w-0 flex-1 cursor-pointer"
        onValueChange={([time]) => handleSeek(time!)}
      />
      <span className="px-1 text-xs text-muted-foreground tabular-nums">
        {formatTime(time)}
        <span className="hidden @sm:inline"> / {formatTime(duration)}</span>
      </span>
    </>
  );
}

interface VideoPlayerProps extends Pick<React.ComponentProps<'video'>, 'src' | 'poster' | 'className' | 'style' | 'onLoadedData' | 'onError'> {
  ref?: VideoRef;
  name?: string;
  videoClassName?: string;
}

// Same Look in Every Browser
export function VideoPlayer({ ref, name, className, videoClassName, style, ...props }: VideoPlayerProps) {
  const ownRef = useRef<HTMLVideoElement>(null);
  const videoRef = ref ?? ownRef;
  const playerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFloat, setCanFloat] = useState(false); // Only Some Browsers
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [duration, setDuration] = useState(0);

  const isVisible = isActive || (hasStarted && !isPlaying);

  useEffect(() => {
    // Loaded Before React
    const video = videoRef.current!;
    if (video.readyState > 0) handleLoaded(video);

    // Follow Fullscreen
    const handleFullscreen = () => setIsFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener('fullscreenchange', handleFullscreen);
    return () => {
      clearTimeout(timeoutRef.current);
      document.removeEventListener('fullscreenchange', handleFullscreen);
    };
  }, [videoRef]);

  function handleLoaded(video: HTMLVideoElement) {
    setDuration(Number.isFinite(video.duration) ? video.duration : 0);
    setCanFloat(document.pictureInPictureEnabled);
  }

  function handleShow() {
    setIsActive(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsActive(false), hideDelay);
  }

  function handleHide() {
    clearTimeout(timeoutRef.current);
    setIsActive(false);
  }

  function handlePlay() {
    const video = videoRef.current!;
    if (video.paused)
      video.play().catch(() => {}); // Its Error Has an Event
    else video.pause();
  }

  // Touch Shows the Controls First
  function handleClick(e: React.MouseEvent) {
    const isTouch = (e.nativeEvent as PointerEvent).pointerType === 'touch';
    if (!isTouch || !isPlaying) handlePlay();
    else if (isVisible) handleHide();
    else handleShow();
  }

  function handleMute() {
    const video = videoRef.current!;
    video.muted = !video.muted;
    if (!video.muted && !video.volume) video.volume = 1;
  }

  function handleVolume(volume: number) {
    const video = videoRef.current!;
    video.volume = volume;
    video.muted = volume === 0;
  }

  function handleSpeed() {
    videoRef.current!.playbackRate = speeds[(speeds.indexOf(speed) + 1) % speeds.length]!;
  }

  function handleFloat() {
    if (document.pictureInPictureElement) void document.exitPictureInPicture();
    else videoRef.current!.requestPictureInPicture().catch(() => {});
  }

  // iPhone Only Opens the Video
  function handleFullscreen() {
    const video = videoRef.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (document.fullscreenEnabled) playerRef.current!.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  }

  function handleKey(e: React.KeyboardEvent) {
    const video = videoRef.current!;
    const actions: Record<string, () => void> = {
      ' ': handlePlay,
      k: handlePlay,
      m: handleMute,
      f: handleFullscreen,
      ArrowLeft: () => (video.currentTime -= skipSeconds),
      ArrowRight: () => (video.currentTime += skipSeconds)
    };
    const action = actions[e.key];
    const isPressed = e.key === ' ' && e.target !== video; // Already Presses the Button
    if (!action || isPressed || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;

    e.preventDefault();
    handleShow();
    action();
  }

  return (
    <div
      ref={playerRef}
      data-slot="video-player"
      style={style}
      className={cn('relative flex overflow-hidden rounded-md border bg-sidebar has-[video:focus-visible]:ring-3 has-[video:focus-visible]:ring-ring/50', isPlaying && !isVisible && 'cursor-none', className, isFullscreen && 'rounded-none border-0 bg-black')}
      onKeyDown={handleKey}
      onFocus={handleShow}
      onPointerMove={(e) => e.pointerType === 'mouse' && handleShow()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && handleHide()}
    >
      <video
        playsInline
        ref={videoRef}
        tabIndex={0}
        preload="metadata"
        aria-label={name}
        {...props}
        className={cn('min-h-0 w-full object-contain outline-none', videoClassName, isFullscreen && 'max-h-none! max-w-none! object-contain!')}
        onClick={handleClick}
        onLoadedMetadata={(e) => handleLoaded(e.currentTarget)}
        onDurationChange={(e) => handleLoaded(e.currentTarget)}
        onPlay={() => {
          setHasStarted(true);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsWaiting(true)}
        onPlaying={() => setIsWaiting(false)}
        onSeeked={() => setIsWaiting(false)}
        onRateChange={(e) => setSpeed(e.currentTarget.playbackRate)}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume);
          setIsMuted(e.currentTarget.muted);
        }}
      />
      {(!hasStarted || (isWaiting && isPlaying)) && <div className="pointer-events-none absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full border bg-background/85 shadow-sm backdrop-blur-md print:hidden">{hasStarted ? <Spinner /> : <PlayIcon className="size-5 translate-x-px fill-current" />}</div>}
      <div className="@container pointer-events-none absolute inset-x-0 bottom-0 print:hidden">
        <div
          data-slot="video-controls"
          className={cn('pointer-events-auto m-2 flex items-center gap-1 rounded-lg border bg-background/85 p-1 shadow-sm backdrop-blur-md transition-opacity @md:m-3', !isVisible && 'pointer-events-none opacity-0')}
          onPointerDown={handleShow}
        >
          <PlayerButton
            label={isPlaying ? 'Pause' : 'Play'}
            onClick={handlePlay}
          >
            {isPlaying ? <PauseIcon className="fill-current" /> : <PlayIcon className="fill-current" />}
          </PlayerButton>
          <PlayerProgress
            videoRef={videoRef}
            isPlaying={isPlaying}
            duration={duration}
          />
          <PlayerButton
            label={isMuted ? 'Unmute' : 'Mute'}
            onClick={handleMute}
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
          {canFloat && (
            <PlayerButton
              label="Float"
              className="hidden @md:inline-flex"
              onClick={handleFloat}
            >
              <PictureInPicture2Icon />
            </PlayerButton>
          )}
          <PlayerButton
            label={isFullscreen ? 'Exit' : 'Fullscreen'}
            onClick={handleFullscreen}
          >
            {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
          </PlayerButton>
        </div>
      </div>
    </div>
  );
}
