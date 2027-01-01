import { createContext, useContext } from 'react';

import { loadFont } from '@remotion/google-fonts/Geist';

import type { VideoScript } from '@workspace/videos/utils/video-script';

export const { fontFamily } = loadFont('normal', { weights: ['500', '600'], subsets: ['latin', 'latin-ext'] });

export const blue = '#016ff4';
const black = '#0a0a0a';
const white = '#ffffff';

export type Tone = 'light' | 'dark' | 'color';

// The Same in the Whole Video
interface Style {
  color: string;
  background: VideoScript['background'];
}

const StyleContext = createContext<Style>({ color: blue, background: 'plain' });
export const StyleProvider = StyleContext.Provider;
export const useStyle = () => useContext(StyleContext);

const mix = (color: string, other: string, amount: number) => `color-mix(in srgb, ${color}, ${other} ${amount}%)`;

// Readable on Any Color
function getInk(color: string) {
  const [red, green, blue] = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16)) as [number, number, number];
  return red * 0.299 + green * 0.587 + blue * 0.114 > 170 ? black : white;
}

export function useTone(tone: Tone) {
  const { color } = useStyle();
  return {
    light: { background: white, ink: black, glow: mix(white, color, 18), shade: white, accent: color, accentInk: getInk(color) },
    dark: { background: black, ink: white, glow: mix(black, color, 50), shade: black, accent: color, accentInk: getInk(color) },
    color: { background: color, ink: getInk(color), glow: mix(color, white, 22), shade: mix(color, black, 28), accent: getInk(color), accentInk: color }
  }[tone];
}
