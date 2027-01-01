import { Audio } from '@remotion/media';
import { Sequence, useVideoConfig } from 'remotion';

import { sounds } from '@workspace/videos/utils/video-assets';

interface VideoSoundProps {
  sound: keyof typeof sounds;
  at?: number;
}

// Starts Early to Land on the Frame
export function VideoSound({ sound, at = 0 }: VideoSoundProps) {
  const { fps } = useVideoConfig();
  const { src, hit, volume } = sounds[sound];
  const from = at - Math.round(hit * fps);

  return (
    <Sequence
      layout="none"
      from={Math.max(0, from)}
    >
      <Audio
        src={src}
        volume={volume}
        trimBefore={Math.max(0, -from)}
      />
    </Sequence>
  );
}
