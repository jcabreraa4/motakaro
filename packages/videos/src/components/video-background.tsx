import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

interface VideoBackgroundProps {
  glow: string;
  shade: string;
}

// Only CSS, Shaders Are Slow
export function VideoBackground({ glow, shade }: VideoBackgroundProps) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const size = Math.max(width, height);
  const time = frame / fps;

  // Slow and Never Repeated
  const spots = [
    { color: glow, x: 15 + Math.sin(time * 0.5) * 12, y: 20 + Math.cos(time * 0.4) * 15, radius: 0.75 },
    { color: shade, x: 50 + Math.cos(time * 0.3) * 20, y: 50, radius: 0.5 },
    { color: glow, x: 90 + Math.cos(time * 0.6) * 10, y: 95 + Math.sin(time * 0.45) * 12, radius: 0.7 }
  ];

  return <AbsoluteFill style={{ backgroundImage: spots.map(({ color, x, y, radius }) => `radial-gradient(circle ${size * radius}px at ${x}% ${y}%, ${color}, transparent)`).join() }} />;
}
