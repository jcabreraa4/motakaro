import { VideoPage } from '@workspace/videos/components/video-page';
import { VideoSound } from '@workspace/videos/components/video-sound';
import { VideoText } from '@workspace/videos/components/video-text';
import type { SceneProps } from '@workspace/videos/utils/video-scene';

export function SceneHook({ scene, isFirst }: SceneProps<'hook'>) {
  return (
    <VideoPage tone={scene.tone}>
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
  return (
    <VideoPage tone={scene.tone}>
      <VideoText
        text={scene.text}
        max={120}
        effect={isFirst ? 'swell' : 'rise'}
      />
      <VideoSound sound="whoosh" />
    </VideoPage>
  );
}
