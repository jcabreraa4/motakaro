import { Easing, interpolate } from 'remotion';

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// Holds Each Value Until the Next Move
export function keyframes(frame: number, points: [number, number][]) {
  return interpolate(
    frame,
    points.map(([at]) => at),
    points.map(([, value]) => value),
    { ...clamp, easing: Easing.inOut(Easing.cubic) }
  );
}

// From 0 to 1
export function enter(frame: number, at: number, frames = 10) {
  return interpolate(frame, [at, at + frames], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
}
