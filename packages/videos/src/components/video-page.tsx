import type { ReactNode } from 'react';

import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

import { VideoBackground } from '@workspace/videos/components/video-background';
import { useContentMoves } from '@workspace/videos/components/video-transition';
import { type Tone, useStyle, useTone } from '@workspace/videos/utils/video-tones';

interface VideoPageProps {
  tone: Tone;
  children: ReactNode;
}

// Never Completely Still
export function VideoPage({ tone, children }: VideoPageProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { background, ink, glow, shade } = useTone(tone);
  const { background: kind } = useStyle();
  const moves = useContentMoves();
  const scale = interpolate(frame, [0, fps * 8], [1, 1.1]);

  return (
    <AbsoluteFill style={{ backgroundColor: background, color: ink }}>
      {kind === 'gradient' && (
        <VideoBackground
          glow={glow}
          shade={shade}
        />
      )}
      <AbsoluteFill style={moves}>
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', scale }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
