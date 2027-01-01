import { VideoPage } from '@workspace/videos/components/video-page';
import { VideoSound } from '@workspace/videos/components/video-sound';
import { VideoText } from '@workspace/videos/components/video-text';
import type { SceneProps } from '@workspace/videos/utils/video-scene';
import { useTone } from '@workspace/videos/utils/video-tones';

export function SceneHook({ scene, isFirst }: SceneProps<'hook'>) {
  const { background, ink } = useTone(scene.tone);

  return (
    <VideoPage
      background={background}
      ink={ink}
    >
      <VideoText
        text={scene.text}
        max={230}
        effect={isFirst ? 'swell' : 'pop'}
      />
      <VideoSound sound="whoosh" />
    </VideoPage>
  );
}

export function ScenePhrase({ scene, isFirst }: SceneProps<'phrase'>) {
  const { background, ink } = useTone(scene.tone);

  return (
    <VideoPage
      background={background}
      ink={ink}
    >
      <VideoText
        text={scene.text}
        max={120}
        effect={isFirst ? 'swell' : 'rise'}
      />
      <VideoSound sound="whoosh" />
    </VideoPage>
  );
}
