import { Img, spring, useCurrentFrame, useVideoConfig } from 'remotion';

import { VideoPage } from '@workspace/videos/components/video-page';
import { VideoSound } from '@workspace/videos/components/video-sound';
import { VideoText, useFontSize } from '@workspace/videos/components/video-text';
import { enter } from '@workspace/videos/utils/keyframes';
import type { SceneProps } from '@workspace/videos/utils/video-scene';
import { useTone } from '@workspace/videos/utils/video-tones';

export function SceneClose({ scene, brand }: SceneProps<'close'>) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { background, ink } = useTone(scene.tone);
  const fontSize = useFontSize(`${brand.name.replaceAll(' ', '-')}----`, 170);
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 150, mass: 0.8 } });
  const open = spring({ frame: frame - 9, fps, config: { damping: 22, stiffness: 120, mass: 0.9 } });

  return (
    <VideoPage
      background={background}
      ink={ink}
    >
      <div style={{ display: 'flex', alignItems: 'center', fontSize, fontWeight: 600, letterSpacing: '-0.035em' }}>
        {brand.logo && (
          <Img
            src={brand.logo}
            style={{ width: '1.1em', height: '1.1em', objectFit: 'cover', borderRadius: '99em', scale: pop, rotate: `${(1 - pop) * -90}deg` }}
          />
        )}
        <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', lineHeight: 1.3, maxWidth: `${open * (brand.name.length * 0.75 + 0.25)}em`, paddingLeft: brand.logo && '0.25em', opacity: open }}>{brand.name}</div>
      </div>
      {scene.text && (
        <div style={{ marginTop: 36, display: 'flex', justifyContent: 'center', width: '100%', opacity: enter(frame, 24, 12) }}>
          <VideoText
            text={scene.text}
            max={64}
            delay={24}
          />
        </div>
      )}
      <VideoSound sound="sting" />
    </VideoPage>
  );
}
