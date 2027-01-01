import { PlayIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Slider } from '@workspace/ui/components/slider';
import { Spinner } from '@workspace/ui/components/spinner';
import { formatTime } from '@workspace/ui/lib/format-time';
import { cn } from '@workspace/ui/lib/utils';

interface PlayerButtonProps {
  label: string;
  className?: string;
  onClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}

export function PlayerButton({ label, className, onClick, children }: PlayerButtonProps) {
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

interface PlayerTimeProps {
  time: number; // Seconds
  duration: number;
  onSeek: (time: number) => void;
}

export function PlayerTime({ time, duration, onSeek }: PlayerTimeProps) {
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
        onValueChange={([time]) => onSeek(time!)}
      />
      <span className="px-1 text-xs text-muted-foreground tabular-nums">
        {formatTime(time)}
        <span className="hidden @sm:inline"> / {formatTime(duration)}</span>
      </span>
    </>
  );
}

// Over the Video
export function PlayerStart({ isLoading }: { isLoading?: boolean }) {
  return <div className="pointer-events-none absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full border bg-background/85 shadow-sm backdrop-blur-md print:hidden">{isLoading ? <Spinner /> : <PlayIcon className="size-5 translate-x-px fill-current" />}</div>;
}

interface PlayerBarProps {
  isVisible: boolean;
  onPointerDown?: () => void;
  children: React.ReactNode;
}

export function PlayerBar({ isVisible, onPointerDown, children }: PlayerBarProps) {
  return (
    <div className="@container pointer-events-none absolute inset-x-0 bottom-0 print:hidden">
      <div
        data-slot="video-controls"
        className={cn('pointer-events-auto m-2 flex items-center gap-1 rounded-lg border bg-background/85 p-1 shadow-sm backdrop-blur-md transition-opacity @md:m-3', !isVisible && 'pointer-events-none opacity-0')}
        onPointerDown={onPointerDown}
      >
        {children}
      </div>
    </div>
  );
}
