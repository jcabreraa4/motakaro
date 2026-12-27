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

// Generated Images Are Part of the Answer
export function isImage(part: EveMessagePart) {
  return part.type === 'tool' && part.name === 'generate_image' && part.state === 'completed';
}

function isHidden(part: EveMessagePart) {
  if (part.type === 'text') return !part.text.trim();
  if (part.type === 'tool') return part.hidden || part.kind === 'control';
  return part.type === 'data';
}

function isStep(part: EveMessagePart) {
  return part.type !== 'text' && part.type !== 'file' && !isImage(part) && !openRequest(part);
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
