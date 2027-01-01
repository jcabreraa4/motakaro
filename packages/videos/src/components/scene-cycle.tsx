import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';

import { VideoPage } from '@workspace/videos/components/video-page';
import { VideoSound } from '@workspace/videos/components/video-sound';
import { VideoText } from '@workspace/videos/components/video-text';
import type { SceneProps } from '@workspace/videos/utils/video-scene';
import { useTone } from '@workspace/videos/utils/video-tones';

export function SceneCycle({ scene, beat }: SceneProps<'cycle'>) {
  const frame = useCurrentFrame();
  const { fps, width, durationInFrames } = useVideoConfig();
  const { background, ink, accent, accentInk } = useTone(scene.tone);
  const longest = Math.max(...scene.words.map((word) => word.length));
  const fontSize = Math.min(190, (width * 0.84) / (longest * 0.54 + 0.9)); // In One Line

  // Each Word on a Beat
  const beats = Math.max(1, Math.floor((durationInFrames / beat - 1) / scene.words.length));
  const swaps = scene.words.map((_, index) => Math.round((1 + index * beats) * beat));
  const roll = swaps.reduce((total, at) => total + spring({ frame: frame - at, fps, config: { damping: 20, stiffness: 180, mass: 0.8 } }), -1);

  return (
    <VideoPage
      background={background}
      ink={ink}
    >
      <VideoText
        text={scene.text}
        max={Math.min(120, fontSize)}
      />
      <div style={{ position: 'relative', width: '100%', height: fontSize * 1.7, fontSize, fontWeight: 600, letterSpacing: '-0.035em' }}>
        {scene.words.map((word, index) => {
          const distance = index - roll;
          return (
            <AbsoluteFill
              key={index}
              style={{ alignItems: 'center', justifyContent: 'center', opacity: Math.max(0, 1 - Math.abs(distance) * 1.4), translate: `0 ${distance * 0.9}em`, scale: 1 - Math.min(1, Math.abs(distance)) * 0.15 }}
            >
              <div style={{ padding: '0.06em 0.36em 0.1em', borderRadius: '0.28em', whiteSpace: 'nowrap', lineHeight: 1.15, backgroundColor: accent, color: accentInk }}>{word}</div>
            </AbsoluteFill>
          );
        })}
      </div>
      <VideoSound sound="thump" />
      {swaps.map((at) => (
        <VideoSound
          key={at}
          sound="tap"
          at={at}
        />
      ))}
    </VideoPage>
  );
}
