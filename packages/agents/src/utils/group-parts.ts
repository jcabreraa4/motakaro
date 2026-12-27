import type { EveMessagePart } from 'eve/react';

interface PartsGroup {
  steps: boolean;
  parts: EveMessagePart[];
}

// Waiting for the User to Answer
export function openRequest(part: EveMessagePart) {
  const interaction = part.type === 'interaction' ? part : part.type === 'tool' ? part.interaction : undefined;
  return interaction?.status === 'open' ? interaction : undefined;
}

// Generated Images, Videos and Audios Are Part of the Answer
export function isMedia(part: EveMessagePart) {
  if (part.type !== 'tool' || !['generate_image', 'generate_video', 'generate_audio'].includes(part.name)) return false;
  return part.state === 'completed' && 'id' in (part.output as object); // Without It When Interrupted
}

function isHidden(part: EveMessagePart) {
  if (part.type === 'text') return !part.text.trim();
  if (part.type === 'tool') return part.hidden || part.kind === 'control';
  return part.type === 'data';
}

function isStep(part: EveMessagePart) {
  return part.type !== 'text' && part.type !== 'file' && !isMedia(part) && !openRequest(part);
}

// Consecutive Steps Are Shown Together
export function groupParts(parts: readonly EveMessagePart[]) {
  const groups: PartsGroup[] = [];

  for (const part of parts) {
    if (isHidden(part) && !openRequest(part)) continue;
    const steps = isStep(part);
    const last = groups.at(-1);
    if (steps && last?.steps) last.parts.push(part);
    else groups.push({ steps, parts: [part] });
  }

  return groups;
}
