import { createContext, useContext } from 'react';

import { loadFont } from '@remotion/google-fonts/Geist';

export const { fontFamily } = loadFont('normal', { weights: ['500', '600'], subsets: ['latin', 'latin-ext'] });

export const blue = '#016ff4';
const black = '#0a0a0a';
const white = '#ffffff';

const ColorContext = createContext(blue);
export const ColorProvider = ColorContext.Provider;

// Readable on Any Color
function getInk(color: string) {
  const [red, green, blue] = [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16)) as [number, number, number];
  return red * 0.299 + green * 0.587 + blue * 0.114 > 170 ? black : white;
}

export function useTone(tone: 'light' | 'dark' | 'color') {
  const color = useContext(ColorContext);
  return {
    light: { background: white, ink: black, accent: color, accentInk: getInk(color) },
    dark: { background: black, ink: white, accent: color, accentInk: getInk(color) },
    color: { background: color, ink: getInk(color), accent: getInk(color), accentInk: color }
  }[tone];
}
