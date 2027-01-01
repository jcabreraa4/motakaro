import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

import { AgentPanel } from '@workspace/videos/components/app/agent-panel';
import { AppHeader, AppSidebar, AppToolbar, card, ui } from '@workspace/videos/components/app/app-pieces';
import { times } from '@workspace/videos/components/app/app-script';
import { Cursor } from '@workspace/videos/components/app/cursor';
import { ProspectsTable } from '@workspace/videos/components/app/prospects-table';
import { VideoSound } from '@workspace/videos/components/video-sound';
import { VideoText } from '@workspace/videos/components/video-text';
import { useContentMoves } from '@workspace/videos/components/video-transition';
import { enter, keyframes } from '@workspace/videos/utils/keyframes';
import type { SceneProps } from '@workspace/videos/utils/video-scene';

const screen = { width: 1280, height: 720 };
const panelWidth = 408;

type Moves = [number, number][];

// Zoom and the Point in the Center
const wide = {
  scale: [
    [0, 1.11],
    [22, 1.14],
    [46, 1.5],
    [54, 1.5],
    [76, 2.55],
    [194, 2.55],
    [212, 1.95]
  ] as Moves,
  x: [
    [46, 640],
    [54, 640],
    [76, 903],
    [194, 903],
    [212, 766]
  ] as Moves,
  y: [
    [0, 236],
    [22, 236],
    [46, 360],
    [54, 360],
    [76, 508],
    [122, 508],
    [138, 264],
    [194, 264],
    [212, 284]
  ] as Moves
};
const narrow = {
  scale: [
    [0, 0.77],
    [22, 0.79],
    [46, 1.5],
    [54, 1.5],
    [76, 2.5],
    [194, 2.5],
    [212, 1.6]
  ] as Moves,
  x: [
    [0, 640],
    [22, 640],
    [46, 940],
    [54, 940],
    [76, 1068],
    [194, 1068],
    [212, 560]
  ] as Moves,
  y: [
    [22, 360],
    [46, 300],
    [54, 300],
    [76, 508],
    [122, 508],
    [138, 264],
    [194, 264],
    [212, 284]
  ] as Moves
};

const cursor = [
  { at: 10, x: 700, y: 520 },
  { at: 38, x: 1240, y: 42 },
  { at: 54, x: 1240, y: 42 },
  { at: 71, x: 1130, y: 622 },
  { at: 76, x: 1130, y: 622 },
  { at: 90, x: 1160, y: 560 },
  { at: 106, x: 1160, y: 560 },
  { at: 117, x: 1240, y: 680 },
  { at: 126, x: 1240, y: 680 },
  { at: 142, x: 1150, y: 500 },
  { at: 170, x: 1150, y: 500 },
  { at: 187, x: 934, y: 417 },
  { at: 196, x: 934, y: 417 },
  { at: 214, x: 760, y: 560 }
];

// The Agent Works in the App
export function SceneApp({ scene }: SceneProps<'app'>) {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const moves = useContentMoves();
  const isWide = width > height;
  const camera = isWide ? wide : narrow;
  const scale = keyframes(frame, camera.scale);
  const isTall = height / 2.5 > screen.height; // Fits Without Moving
  const x = width / 2 - keyframes(frame, camera.x) * scale;
  const y = height / 2 - (isTall ? screen.height / 2 : keyframes(frame, camera.y)) * scale;
  const panel = panelWidth * enter(frame, times.open + 2, 14);
  const isWindow = 1 - enter(frame, 30, 16);

  return (
    <AbsoluteFill style={{ backgroundColor: '#ededed', overflow: 'hidden' }}>
      <AbsoluteFill style={moves}>
        <div style={{ position: 'absolute', width: '100%', display: 'flex', justifyContent: 'center', color: ui.ink, opacity: 1 - enter(frame, 22, 8), ...(isWide ? { top: 66 } : { bottom: height / 2 + 330 }) }}>
          <VideoText
            text={scene.text}
            max={84}
            delay={2}
          />
        </div>
        <div style={{ position: 'absolute', ...screen, transformOrigin: '0 0', transform: `translate(${x}px, ${y + (1 - enter(frame, 0, 16)) * 180}px) scale(${scale})`, opacity: enter(frame, 0, 8) }}>
          <div style={{ ...screen, display: 'flex', overflow: 'hidden', fontSize: 14, lineHeight: 1.45, color: ui.ink, backgroundColor: ui.sidebar, borderRadius: 14 * isWindow, boxShadow: '0 24px 60px rgb(0 0 0 / 0.16)' }}>
            <AppSidebar active="Prospects" />
            <div style={{ flex: 1, display: 'flex', padding: '8px 8px 8px 0', minWidth: 0 }}>
              <div style={{ ...card, flex: 1, minWidth: 0, borderRadius: 12, overflow: 'hidden' }}>
                <AppHeader
                  title="Prospects"
                  isAgentHovered={frame > 34}
                />
                <div style={{ padding: 16 }}>
                  <AppToolbar
                    action="Create Prospect"
                    hasSpace={panel < panelWidth / 2}
                  />
                  <ProspectsTable isNarrow={panel > panelWidth / 2} />
                </div>
              </div>
              <div style={{ width: panel, overflow: 'hidden', flexShrink: 0 }}>
                <div style={{ width: panelWidth, height: '100%', paddingLeft: 8 }}>
                  <AgentPanel />
                </div>
              </div>
            </div>
          </div>
          <Cursor
            path={cursor}
            clicks={[times.open, times.focus, times.send, times.approve]}
          />
        </div>
        <VideoSound sound="whoosh" />
        {[times.open, times.focus, times.send, times.approve].map((at) => (
          <VideoSound
            key={at}
            sound="click"
            at={at}
          />
        ))}
        {[0, 5, 10].map((delay) => (
          <VideoSound
            key={delay}
            sound="tap"
            at={times.moved + delay}
          />
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
