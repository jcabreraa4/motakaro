import type { VideoProps, VideoScene } from '@workspace/videos/utils/video-script';

export interface SceneProps<Kind extends VideoScene['kind']> {
  scene: Extract<VideoScene, { kind: Kind }>;
  brand: NonNullable<VideoProps['brand']>;
  images: VideoProps['images'];
  duration: number; // Frames
  beat: number; // Frames
  isFirst: boolean;
}
