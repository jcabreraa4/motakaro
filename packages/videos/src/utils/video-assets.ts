import type { VideoScript } from '@workspace/videos/utils/video-script';

// Works in Next and Remotion
export const musics = {
  warm: { src: new URL('../assets/warm.mp3', import.meta.url).href, volume: 1.5 },
  energetic: { src: new URL('../assets/energetic.mp3', import.meta.url).href, volume: 0.7 },
  calm: { src: new URL('../assets/calm.mp3', import.meta.url).href, volume: 0.7 }
} satisfies Record<Exclude<VideoScript['music'], 'none'>, { src: string; volume: number }>;

// Hit Is the Second of the Peak
export const sounds = {
  whoosh: { src: new URL('../assets/whoosh.mp3', import.meta.url).href, hit: 0.071, volume: 0.5 },
  thump: { src: new URL('../assets/thump.mp3', import.meta.url).href, hit: 0, volume: 0.6 },
  tap: { src: new URL('../assets/tap.mp3', import.meta.url).href, hit: 0, volume: 0.6 },
  click: { src: new URL('../assets/click.mp3', import.meta.url).href, hit: 0.92, volume: 0.8 },
  sting: { src: new URL('../assets/sting.mp3', import.meta.url).href, hit: 0, volume: 0.5 }
};

export const images = {
  logo: new URL('../../../assets/logo.webp', import.meta.url).href,
  northwind: new URL('../assets/northwind.png', import.meta.url).href,
  laura: new URL('../assets/laura.png', import.meta.url).href
};
