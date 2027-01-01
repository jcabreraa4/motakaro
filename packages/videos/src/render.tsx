import { Composition, registerRoot } from 'remotion';

import { VideoComposition } from '@workspace/videos/components/video-composition';
import type { VideoProps } from '@workspace/videos/utils/video-script';
import { compositionId, getTimeline } from '@workspace/videos/utils/video-timeline';

const defaultProps: VideoProps = { script: { ratio: '16:9', music: 'none', transition: 'cut', background: 'plain', scenes: [] }, images: {} };

function Root() {
  return (
    <Composition
      id={compositionId}
      component={VideoComposition}
      defaultProps={defaultProps}
      calculateMetadata={({ props }) => {
        const { width, height, fps, durationInFrames } = getTimeline(props.script);
        return { width, height, fps, durationInFrames: Math.max(1, durationInFrames) };
      }}
    />
  );
}

registerRoot(Root);
