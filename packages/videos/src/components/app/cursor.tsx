import { useCurrentFrame } from 'remotion';

import { enter, keyframes } from '@workspace/videos/utils/keyframes';
import { blue } from '@workspace/videos/utils/video-tones';

interface CursorProps {
  path: { at: number; x: number; y: number }[];
  clicks: number[];
}

// Moves in a Soft Curve
export function Cursor({ path, clicks }: CursorProps) {
  const frame = useCurrentFrame();
  const x = keyframes(
    frame,
    path.map((point) => [point.at, point.x])
  );
  const y = keyframes(
    frame + 2,
    path.map((point) => [point.at, point.y])
  );
  const press = Math.max(0, ...clicks.map((at) => 1 - Math.abs(frame - at) / 4));

  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: enter(frame, path[0]!.at, 6) }}>
      {clicks.map((at) => {
        const ripple = enter(frame, at, 14);
        return (
          <div
            key={at}
            style={{ position: 'absolute', left: -18, top: -18, width: 36, height: 36, borderRadius: 99, backgroundColor: blue, opacity: frame >= at ? 0.35 * (1 - ripple) : 0, transform: `scale(${0.3 + ripple})` }}
          />
        );
      })}
      <svg
        width={22}
        height={24}
        viewBox="0 0 22 24"
        style={{ position: 'absolute', left: -3, top: -2, transform: `scale(${1 - press * 0.15})`, transformOrigin: '3px 2px', filter: 'drop-shadow(0 2px 3px rgb(0 0 0 / 0.3))' }}
      >
        <path
          d="M3 2v17.2l4.6-4.3 2.9 6.6 3-1.3-2.9-6.5h6.2z"
          fill="#0a0a0a"
          stroke="#ffffff"
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
