import { describe, expect, it } from 'vitest';

import { videoInput } from '@workspace/videos/utils/video-input';
import type { VideoScript } from '@workspace/videos/utils/video-script';
import { getTimeline } from '@workspace/videos/utils/video-timeline';

const script: VideoScript = {
  ratio: '9:16',
  music: 'warm',
  transition: 'slide',
  background: 'gradient',
  scenes: [
    { kind: 'hook', text: 'Not on your buyers radar?', tone: 'dark' },
    { kind: 'phrase', text: 'We build B2B revenue systems.', tone: 'light' },
    { kind: 'cycle', text: 'We run your', words: ['research', 'content', 'ads'], tone: 'color' },
    { kind: 'close', tone: 'light' }
  ]
};

describe('getTimeline', () => {
  it('has no gaps between scenes', () => {
    const { cuts, durationInFrames } = getTimeline(script);
    const ends = cuts.map(({ from, durationInFrames }) => from + durationInFrames);
    expect(cuts.map(({ from }) => from)).toEqual([0, ...ends.slice(0, -1)]);
    expect(ends.at(-1)).toBe(durationInFrames);
  });

  it.each(['warm', 'energetic', 'calm', 'none'] as const)('cuts on the beat of %s', (music) => {
    const { cuts, beat } = getTimeline({ ...script, music });
    for (const { from } of cuts) expect(Math.abs(from / beat - Math.round(from / beat)) * beat).toBeLessThanOrEqual(0.5);
  });

  it('makes the music grow in a cut', () => {
    const { cuts, musicFrom, fps } = getTimeline(script);
    expect(cuts.some(({ from }) => Math.abs(from / fps + musicFrom / fps - 16.06) < 0.05)).toBe(true);
  });
});

describe('videoInput', () => {
  it('rejects scenes longer than what was asked', () => {
    const result = videoInput.safeParse({ ...script, name: 'Intro', seconds: 6 });
    expect(result.error?.issues[0]?.message).toContain('and not 6');
  });

  it('accepts scenes of the length asked', () => {
    expect(videoInput.safeParse({ ...script, name: 'Intro', seconds: 15 }).success).toBe(true);
  });
});
