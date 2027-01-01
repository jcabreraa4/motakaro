import { CheckIcon } from 'lucide-react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

import { VideoPage } from '@workspace/videos/components/video-page';
import { VideoSound } from '@workspace/videos/components/video-sound';
import { VideoText } from '@workspace/videos/components/video-text';
import { enter } from '@workspace/videos/utils/keyframes';
import type { SceneProps } from '@workspace/videos/utils/video-scene';
import { useTone } from '@workspace/videos/utils/video-tones';

export function SceneList({ scene, beat }: SceneProps<'list'>) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const { background, ink, accent, accentInk } = useTone(scene.tone);
  const longest = Math.max(...scene.items.map((item) => item.length));
  const fontSize = Math.min(72, (width * 0.84) / (longest * 0.56 + 1.8));
  const times = scene.items.map((_, index) => Math.round((1 + index) * beat));

  return (
    <VideoPage
      background={background}
      ink={ink}
    >
      <VideoText
        text={scene.text}
        max={120}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7em', marginTop: '1.3em', fontSize, fontWeight: 500, letterSpacing: '-0.02em' }}>
        {scene.items.map((item, index) => {
          const at = times[index]!;
          const shown = enter(frame, at, 14);
          const pop = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 200, mass: 0.7 } });
          return (
            <div
              key={index}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5em', opacity: shown, translate: `${(1 - shown) * -0.8}em 0` }}
            >
              <div style={{ display: 'flex', padding: '0.18em', borderRadius: '99em', backgroundColor: accent, color: accentInk, scale: pop }}>
                <CheckIcon
                  size="0.7em"
                  strokeWidth={3.5}
                />
              </div>
              {item}
            </div>
          );
        })}
      </div>
      <VideoSound sound="whoosh" />
      {times.map((at) => (
        <VideoSound
          key={at}
          sound="tap"
          at={at}
        />
      ))}
    </VideoPage>
  );
}
