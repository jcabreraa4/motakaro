import type { ReactNode } from 'react';

import { AbsoluteFill, Sequence } from 'remotion';

import { SceneApp } from '@workspace/videos/components/scene-app';
import { SceneClose } from '@workspace/videos/components/scene-close';
import { SceneCycle } from '@workspace/videos/components/scene-cycle';
import { SceneImage } from '@workspace/videos/components/scene-image';
import { SceneList } from '@workspace/videos/components/scene-list';
import { SceneHook, ScenePhrase } from '@workspace/videos/components/scene-text';
import { VideoMusic } from '@workspace/videos/components/video-music';
import { images as assets } from '@workspace/videos/utils/video-assets';
import type { SceneProps } from '@workspace/videos/utils/video-scene';
import type { VideoProps, VideoScene } from '@workspace/videos/utils/video-script';
import { getTimeline } from '@workspace/videos/utils/video-timeline';
import { ColorProvider, blue, fontFamily } from '@workspace/videos/utils/video-tones';

const motakaro: Shared['brand'] = { name: 'Motakaro', logo: assets.logo };

type Shared = Omit<SceneProps<VideoScene['kind']>, 'scene'>;

function renderScene(scene: VideoScene, shared: Shared): ReactNode {
  switch (scene.kind) {
    case 'hook':
      return (
        <SceneHook
          scene={scene}
          {...shared}
        />
      );
    case 'phrase':
      return (
        <ScenePhrase
          scene={scene}
          {...shared}
        />
      );
    case 'cycle':
      return (
        <SceneCycle
          scene={scene}
          {...shared}
        />
      );
    case 'list':
      return (
        <SceneList
          scene={scene}
          {...shared}
        />
      );
    case 'image':
      return (
        <SceneImage
          scene={scene}
          {...shared}
        />
      );
    case 'app':
      return (
        <SceneApp
          scene={scene}
          {...shared}
        />
      );
    case 'close':
      return (
        <SceneClose
          scene={scene}
          {...shared}
        />
      );
  }
}

// Same in the Chat and in the File
export function VideoComposition({ script, brand = motakaro, images }: VideoProps) {
  const { cuts, beat, musicFrom } = getTimeline(script);

  return (
    <ColorProvider value={script.color ?? blue}>
      <AbsoluteFill style={{ fontFamily }}>
        {cuts.map(({ scene, from, durationInFrames }, index) => (
          <Sequence
            key={index}
            from={from}
            durationInFrames={durationInFrames}
          >
            {renderScene(scene, { brand, images, beat, isFirst: index === 0 })}
          </Sequence>
        ))}
        {script.music !== 'none' && (
          <VideoMusic
            music={script.music}
            from={musicFrom}
          />
        )}
      </AbsoluteFill>
    </ColorProvider>
  );
}
