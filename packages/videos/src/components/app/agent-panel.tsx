import { ChevronDownIcon, ChevronRightIcon, CircleCheckIcon, ContactRoundIcon, LoaderCircleIcon, MicIcon, PlusIcon, SendHorizontalIcon, ShieldCheckIcon, XIcon } from 'lucide-react';
import { useCurrentFrame } from 'remotion';

import { ButtonBox, MoreIcon, StatusBadge, card, row, ui } from '@workspace/videos/components/app/app-pieces';
import { message, prospects, times } from '@workspace/videos/components/app/app-script';
import { enter, keyframes } from '@workspace/videos/utils/keyframes';

const steps = [
  { at: times.thinking, title: 'Thinking' },
  { at: times.searching, title: 'Searching prospects' },
  { at: times.updating, title: 'Updating prospects' }
];

function Line({ title, isRunning }: { title: string; isRunning?: boolean }) {
  const frame = useCurrentFrame();

  return (
    <div style={{ ...row, gap: 8, color: ui.muted }}>
      {isRunning ? (
        <LoaderCircleIcon
          size={16}
          style={{ transform: `rotate(${frame * 12}deg)` }}
        />
      ) : (
        <CircleCheckIcon size={16} />
      )}
      {title}
      {!isRunning && <ChevronRightIcon size={16} />}
    </div>
  );
}

function Input() {
  const frame = useCurrentFrame();
  const written = frame < times.send ? message.slice(0, Math.max(0, Math.round(((frame - times.typing) / (times.typed - times.typing)) * message.length))) : '';
  const isFocused = frame >= times.focus;
  const hasCaret = isFocused && frame < times.send && (frame < times.typing || frame > times.typed ? Math.floor(frame / 8) % 2 === 0 : true);
  const isReady = written.length > 0;

  return (
    <div style={{ ...card, height: 96, margin: 12, padding: 10, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: isFocused ? '0 0 0 3px #d4d4d4' : undefined }}>
      <div style={{ ...row, height: 20, color: written ? ui.ink : ui.muted }}>
        {written || (!isFocused && 'Write a message...')}
        {hasCaret && <div style={{ width: 1.5, height: 17, backgroundColor: ui.ink }} />}
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <div style={{ ...row, gap: 8, color: ui.muted }}>
          <ButtonBox>
            <PlusIcon size={14} />
          </ButtonBox>
          <ButtonBox>
            <span style={{ ...row, gap: 6, color: ui.muted }}>
              <ShieldCheckIcon size={15} />
              Ask First
              <ChevronDownIcon size={15} />
            </span>
          </ButtonBox>
        </div>
        <div style={{ ...row, gap: 8 }}>
          <ButtonBox>
            <MicIcon
              size={14}
              color={ui.muted}
            />
          </ButtonBox>
          <div style={{ opacity: isReady ? 1 : 0.5 }}>
            <ButtonBox
              isPrimary
              isPressed={Math.abs(frame - times.send) < 3}
            >
              <SendHorizontalIcon size={14} />
            </ButtonBox>
          </div>
        </div>
      </div>
    </div>
  );
}

// Same Conversation as in the App
export function AgentPanel() {
  const frame = useCurrentFrame();
  const step = steps.filter(({ at }) => frame >= at).at(-1);
  const isAsking = frame >= times.asked;
  const isApproved = frame >= times.approve + 3;
  const scroll = keyframes(frame, [
    [times.asked, 0],
    [times.asked + 14, 40]
  ]);

  return (
    <div style={{ ...card, width: 400, height: '100%', borderRadius: 12, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ ...row, height: 64, flexShrink: 0, padding: '0 16px', justifyContent: 'space-between', fontWeight: 500, borderBottom: `1px solid ${ui.border}` }}>
        Ghost Agents
        <XIcon size={20} />
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16, transform: `translateY(${-scroll}px)` }}>
          <div style={{ alignSelf: 'flex-end', maxWidth: 290, padding: '10px 12px', borderRadius: 12, lineHeight: 1.6, backgroundColor: ui.soft, opacity: enter(frame, times.send + 2), transform: `translateY(${(1 - enter(frame, times.send + 2)) * 16}px)` }}>{message}</div>
          {step && (
            <Line
              title={isAsking ? '2 Steps' : step.title}
              isRunning={!isAsking}
            />
          )}
          {isAsking && (
            <>
              <div>Update these 3 prospects?</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {prospects
                  .filter(({ isMoved }) => isMoved)
                  .map(({ name, role, company, status }, index) => {
                    const shown = enter(frame, times.asked + index * 4);
                    return (
                      <div
                        key={name}
                        style={{ ...card, ...row, gap: 12, height: 62, padding: '0 12px', opacity: shown, transform: `translateY(${(1 - shown) * 14}px)` }}
                      >
                        <div style={{ ...row, justifyContent: 'center', width: 38, height: 38, borderRadius: 99, backgroundColor: ui.soft, border: `1px solid ${ui.border}`, color: ui.muted }}>
                          <ContactRoundIcon size={16} />
                        </div>
                        <div style={{ flex: 1, lineHeight: 1.5 }}>
                          <div style={{ fontWeight: 500 }}>{name}</div>
                          <div style={{ color: ui.muted }}>{`${role} · ${company}`}</div>
                        </div>
                        <StatusBadge status={isApproved ? 'Meeting' : status} />
                        <MoreIcon />
                      </div>
                    );
                  })}
              </div>
              {isApproved ? (
                <div style={{ opacity: enter(frame, times.approve + 5) }}>Done, the 3 are in Meeting.</div>
              ) : (
                <div style={{ ...row, gap: 8, opacity: enter(frame, times.asked + 12) }}>
                  <ButtonBox
                    isPrimary
                    isPressed={Math.abs(frame - times.approve) < 3}
                  >
                    Approve
                  </ButtonBox>
                  <ButtonBox>Deny</ButtonBox>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <Input />
    </div>
  );
}
