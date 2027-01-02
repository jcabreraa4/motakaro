'use client';

import { useEffect, useRef, useState } from 'react';

import { MaximizeIcon, MinimizeIcon, PictureInPicture2Icon } from 'lucide-react';

import { PlayerBar, PlayerButton, PlayerStart } from '@workspace/ui/components/custom/player-controls';
import { PlayerMedia } from '@workspace/ui/components/custom/player-media';
import { useMedia } from '@workspace/ui/hooks/use-media';
import { cn } from '@workspace/ui/lib/utils';

const hideDelay = 2500; // Without Moving the Mouse
const skipSeconds = 5;

type VideoRef = React.RefObject<HTMLVideoElement | null>;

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
  const [isWaiting, setIsWaiting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const media = useMedia(videoRef);
  const { isPlaying, duration, togglePlay, toggleMute } = media;
  const canFloat = duration > 0 && document.pictureInPictureEnabled; // Only Some Browsers
  const isVisible = isActive || (hasStarted && !isPlaying);

  // Follow Fullscreen
  useEffect(() => {
    const handleFullscreen = () => setIsFullscreen(document.fullscreenElement === playerRef.current);
    document.addEventListener('fullscreenchange', handleFullscreen);
    return () => {
      clearTimeout(timeoutRef.current);
      document.removeEventListener('fullscreenchange', handleFullscreen);
    };
  }, []);

  function handleShow() {
    setIsActive(true);
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setIsActive(false), hideDelay);
  }

  function handleHide() {
    clearTimeout(timeoutRef.current);
    setIsActive(false);
  }

  // Touch Shows the Controls First
  function handleClick(e: React.MouseEvent) {
    const isTouch = (e.nativeEvent as PointerEvent).pointerType === 'touch';
    if (!isTouch || !isPlaying) togglePlay();
    else if (isVisible) handleHide();
    else handleShow();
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
      ' ': togglePlay,
      k: togglePlay,
      m: toggleMute,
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
        onPlay={() => setHasStarted(true)}
        onWaiting={() => setIsWaiting(true)}
        onPlaying={() => setIsWaiting(false)}
        onSeeked={() => setIsWaiting(false)}
      />
      {(!hasStarted || (isWaiting && isPlaying)) && <PlayerStart isLoading={hasStarted} />}
      <PlayerBar
        isVisible={isVisible}
        onPointerDown={handleShow}
      >
        <PlayerMedia
          mediaRef={videoRef}
          media={media}
        />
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
      </PlayerBar>
    </div>
  );
}
