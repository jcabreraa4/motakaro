import { type CSSProperties, type ReactNode, createContext, useContext } from 'react';

import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from 'remotion';

import { clamp } from '@workspace/videos/utils/keyframes';
import type { VideoScript } from '@workspace/videos/utils/video-script';

type Transition = VideoScript['transition'];

const frames = 14;

// The Background Never Zooms nor Blurs
interface Moves {
  page?: CSSProperties;
  content?: CSSProperties;
}

// From 0 to 1, After the Cut
const transitions = {
  slide: {
    enter: (at) => slide(at, 1),
    leave: (at) => slide(at, 0)
  },
  zoom: {
    enter: (at) => ({
      page: { opacity: interpolate(at, [0.2, 0.55], [0, 1], clamp) },
      content: {
        opacity: interpolate(at, [0.4, 0.6], [0, 1], clamp),
        scale: interpolate(at, [0.2, 0.85, 1], [0.6, 1.02, 1], { ...clamp, easing: Easing.out(Easing.cubic) }),
        filter: `blur(${interpolate(at, [0.2, 0.7], [10, 0], clamp)}px)`
      }
    }),
    leave: (at) => ({
      content: {
        opacity: interpolate(at, [0.2, 0.45], [1, 0], clamp),
        scale: interpolate(at, [0, 0.5], [1, 2.6], { ...clamp, easing: Easing.in(Easing.cubic) }),
        filter: `blur(${interpolate(at, [0.1, 0.5], [0, 14], clamp)}px)`
      }
    })
  }
} satisfies Record<Exclude<Transition, 'cut'>, Record<'enter' | 'leave', (at: number) => Moves>>;

// Both Scenes Move Together
function slide(at: number, start: number): Moves {
  const travel = interpolate(at, [0, 1], [0, 1], { easing: Easing.bezier(0.5, 0, 0.1, 1) });
  return {
    page: { translate: `${(start - travel) * 100}%` },
    content: { filter: `blur(${Math.sin(Math.PI * travel) * 20}px)` }
  };
}

const ContentContext = createContext<CSSProperties | undefined>(undefined);
export const useContentMoves = () => useContext(ContentContext);

interface VideoTransitionProps {
  transition: Transition;
  from: number;
  durationInFrames: number;
  isFirst: boolean;
  isLast: boolean;
  children: ReactNode;
}

// Each Scene Leaves Over the Next
export function VideoTransition({ transition, from, durationInFrames, isLast, ...props }: VideoTransitionProps) {
  const extra = transition === 'cut' || isLast ? 0 : frames;

  return (
    <Sequence
      from={from}
      durationInFrames={durationInFrames + extra}
    >
      <MovingScene
        transition={transition}
        durationInFrames={durationInFrames}
        {...props}
      />
    </Sequence>
  );
}

function MovingScene({ transition, durationInFrames, isFirst, children }: Omit<VideoTransitionProps, 'from' | 'isLast'>) {
  const frame = useCurrentFrame();

  function getMoves(): Moves {
    if (transition === 'cut') return {};
    if (frame >= durationInFrames) return transitions[transition].leave((frame - durationInFrames) / frames);
    if (frame < frames && !isFirst) return transitions[transition].enter(frame / frames);
    return {};
  }

  const { page, content } = getMoves();

  return (
    <AbsoluteFill style={page}>
      <ContentContext value={content}>{children}</ContentContext>
    </AbsoluteFill>
  );
}
