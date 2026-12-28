import type { EveMessagePart } from 'eve/react';

import { type RecordRef, recordRefs } from '@workspace/agents/utils/agents-records';

interface PartsGroup {
  steps: boolean;
  parts: EveMessagePart[];
  refs: RecordRef[]; // Records Shown Together
}

// Waiting for the User to Answer
export function openRequest(part: EveMessagePart) {
  const interaction = part.type === 'interaction' ? part : part.type === 'tool' ? part.interaction : undefined;
  return interaction?.status === 'open' ? interaction : undefined;
}

// Generated Images, Videos and Audios Are Part of the Answer
export function isMedia(part: EveMessagePart) {
  if (part.type !== 'tool' || !['generate_image', 'generate_video', 'generate_audio', 'generate_music'].includes(part.name)) return false;
  return part.state === 'completed' && 'id' in (part.output as object); // Without It When Interrupted
}

// Still Working, Not Waiting for the Next Step
export function isActive(part?: EveMessagePart) {
  if (part?.type === 'tool') return !['completed', 'failed', 'rejected', 'cancelled'].includes(part.state);
  return part?.type === 'reasoning' && part.state === 'streaming';
}

function isHidden(part: EveMessagePart) {
  if (part.type === 'text') return !part.text.trim();
  if (part.type === 'tool') return part.hidden || part.kind === 'control';
  return part.type === 'data';
}

// Subagents Have Their Own Steps and Results
function isStep(part: EveMessagePart) {
  if (part.type === 'tool' && part.kind === 'agent') return false;
  return part.type !== 'text' && part.type !== 'file' && !isMedia(part) && !openRequest(part);
}

// Records That Change Again Are Only Shown the Last Time
function lastRefs(parts: readonly EveMessagePart[]) {
  const shown = new Set<string>();
  const refs = parts.map((part) => (part.type === 'tool' && !openRequest(part) ? recordRefs(part) : []));
  return refs.reduceRight<RecordRef[][]>((groups, group) => {
    const added = group.filter(({ id }) => !shown.has(id));
    for (const { id } of added) shown.add(id);
    return [added, ...groups];
  }, []);
}

// Consecutive Steps and Records Are Shown Together
export function groupParts(parts: readonly EveMessagePart[]) {
  const groups: PartsGroup[] = [];
  const allRefs = lastRefs(parts);
  const request = parts.findIndex(openRequest);

  for (const [index, part] of parts.entries()) {
    if (isHidden(part) && !openRequest(part)) continue;
    if (part.type === 'reasoning' && request !== -1 && index > request) continue; // Nothing Goes Under the Buttons
    const refs = allRefs[index]!;
    const steps = isStep(part) && refs.length === 0;
    const last = groups.at(-1);
    if (steps && last?.steps) last.parts.push(part);
    else if (refs.length > 0 && last?.refs.length) last.refs.push(...refs);
    else groups.push({ steps, parts: [part], refs });
  }

  return groups;
}
