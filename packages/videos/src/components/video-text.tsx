import type { CSSProperties } from 'react';

import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

import { enter } from '@workspace/videos/utils/keyframes';

type Effect = 'pop' | 'rise' | 'swell';

interface VideoTextProps {
  text: string;
  max: number; // Largest Font Size
  effect?: Effect;
  delay?: number;
}

// Fills the Same Space in Every Ratio
export function useFontSize(text: string, max: number) {
  const { width, height } = useVideoConfig();
  const longest = Math.max(...text.split(/\s+/).map((word) => word.length));
  const bySpace = Math.sqrt((width * 0.8 * height * 0.42) / (text.length * 0.7));
  const byWord = (width * 0.84) / (longest * 0.62);
  return Math.min(max, bySpace, byWord);
}

// One Word After Another
export function VideoText({ text, max, effect = 'rise', delay = 0 }: VideoTextProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fontSize = useFontSize(text, max);
  const swell = spring({ frame, fps, config: { damping: 18, stiffness: 140, mass: 0.9 } });
  const scale = effect === 'swell' ? 0.8 + swell * 0.2 : undefined; // Readable Since the First Frame

  return (
    <div style={{ scale, fontSize, lineHeight: 1.08, fontWeight: 600, letterSpacing: '-0.035em', textAlign: 'center', textWrap: 'balance', maxWidth: '86%' }}>
      {text.split(/\s+/).map((word, index) => {
        const at = delay + index * 3;
        const pop = spring({ frame: frame - at, fps, config: { damping: 17, stiffness: 190, mass: 0.8 } });
        const rise = enter(frame, at, 16);
        const styles: Record<Effect, CSSProperties> = {
          pop: { opacity: enter(frame, at, 4), scale: 0.4 + pop * 0.6 },
          rise: { opacity: rise, translate: `0 ${(1 - rise) * 0.5}em`, filter: rise < 1 ? `blur(${(1 - rise) * 0.12}em)` : undefined },
          swell: {}
        };
        return (
          <span key={index}>
            <span style={{ display: 'inline-block', ...styles[effect] }}>{word}</span>{' '}
          </span>
        );
      })}
    </div>
  );
}
