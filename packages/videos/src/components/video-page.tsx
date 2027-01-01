import type { ReactNode } from 'react';

import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

interface VideoPageProps {
  background: string;
  ink: string;
  children: ReactNode;
}

// Never Completely Still
export function VideoPage({ background, ink, children }: VideoPageProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = interpolate(frame, [0, fps * 8], [1, 1.1]);

  return (
    <AbsoluteFill style={{ backgroundColor: background, color: ink }}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', scale }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}
