import { Img, spring, useCurrentFrame, useVideoConfig } from 'remotion';

import { VideoPage } from '@workspace/videos/components/video-page';
import { VideoSound } from '@workspace/videos/components/video-sound';
import { VideoText } from '@workspace/videos/components/video-text';
import type { SceneProps } from '@workspace/videos/utils/video-scene';

export function SceneImage({ scene, images }: SceneProps<'image'>) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const src = images[scene.image];
  const shown = spring({ frame, fps, config: { damping: 20, stiffness: 120, mass: 0.9 } });

  return (
    <VideoPage tone={scene.tone}>
      {src && (
        <Img
          src={src}
          style={{ maxWidth: width * 0.84, maxHeight: height * (scene.text ? 0.66 : 0.82), marginBottom: scene.text && height * 0.05, borderRadius: 28, boxShadow: '0 30px 90px rgb(0 0 0 / 0.25)', opacity: Math.min(1, shown * 1.5), translate: `0 ${(1 - shown) * 160}px`, scale: 0.9 + shown * 0.1 }}
        />
      )}
      {scene.text && (
        <VideoText
          text={scene.text}
          max={76}
          delay={6}
        />
      )}
      <VideoSound sound="whoosh" />
    </VideoPage>
  );
}
