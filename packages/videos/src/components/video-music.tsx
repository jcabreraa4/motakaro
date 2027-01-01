import { Audio } from '@remotion/media';
import { interpolate, useVideoConfig } from 'remotion';

import { musics } from '@workspace/videos/utils/video-assets';

interface VideoMusicProps {
  music: keyof typeof musics;
  from: number;
}

export function VideoMusic({ music, from }: VideoMusicProps) {
  const { fps, durationInFrames } = useVideoConfig();
  const { src, volume } = musics[music];

  return (
    <Audio
      src={src}
      trimBefore={from}
      volume={(frame) => volume * interpolate(frame, [0, 6, durationInFrames - fps * 1.5, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
    />
  );
}
