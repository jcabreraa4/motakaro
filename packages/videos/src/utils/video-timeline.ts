import type { VideoScene, VideoScript } from '@workspace/videos/utils/video-script';

export const compositionId = 'video';

const fps = 30;

const sizes = {
  '16:9': { width: 1920, height: 1080 },
  '1:1': { width: 1080, height: 1080 },
  '4:5': { width: 1080, height: 1350 },
  '9:16': { width: 1080, height: 1920 }
} satisfies Record<VideoScript['ratio'], { width: number; height: number }>;

// Measured in Each File
const beats = {
  warm: { bpm: 120, start: 0.06, grows: 16.06 },
  energetic: { bpm: 106, start: 0.3 },
  calm: { bpm: 90, start: 0 },
  none: { bpm: 120, start: 0 }
} satisfies Record<VideoScript['music'], { bpm: number; start: number; grows?: number }>;

const countWords = (text = '') => text.split(/\s+/).filter(Boolean).length;

// Enough to Read It
function getSeconds(scene: VideoScene) {
  switch (scene.kind) {
    case 'hook':
      return Math.max(2, 1 + countWords(scene.text) * 0.35);
    case 'phrase':
      return Math.max(2.5, 1.2 + countWords(scene.text) * 0.3);
    case 'cycle':
      return 1 + scene.words.length;
    case 'list':
      return 2 + scene.items.length * 0.75;
    case 'image':
      return Math.max(3, 1.5 + countWords(scene.text) * 0.35);
    case 'app':
      return 8;
    case 'close':
      return 3.5;
  }
}

// Cuts Land on the Beat
export function getTimeline({ ratio, music, scenes }: VideoScript) {
  const { bpm, start, grows } = { grows: undefined, ...beats[music] };
  const beat = 60 / bpm;

  let end = 0;
  const cuts = scenes.map((scene) => {
    const from = end;
    end += Math.ceil(getSeconds(scene) / beat - 0.01) * beat;
    return { scene, from: Math.round(from * fps), durationInFrames: Math.round(end * fps) - Math.round(from * fps) };
  });

  // The Music Grows in a Cut
  const grown = cuts.map(({ from }) => from / fps).filter((from) => from >= 4 && from <= 12);
  const musicFrom = grows && grown.length ? grows - Math.min(...grown) : start;

  return { ...sizes[ratio], fps, cuts, beat: beat * fps, durationInFrames: Math.round(end * fps), musicFrom: Math.round(musicFrom * fps) };
}
