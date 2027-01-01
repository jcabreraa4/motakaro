import type { EveMessagePart } from 'eve/react';

import { type RecordRef, recordRefs } from '@workspace/agents/utils/agents-records';

interface PartsGroup {
  hasSteps: boolean;
  parts: EveMessagePart[];
  refs: RecordRef[]; // Records Shown Together
}

// Waiting for an Answer
export function openRequest(part: EveMessagePart) {
  const interaction = part.type === 'interaction' ? part : part.type === 'tool' ? part.interaction : undefined;
  return interaction?.status === 'open' ? interaction : undefined;
}

// Media Is an Answer
export function isMedia(part: EveMessagePart) {
  if (part.type !== 'tool' || !['generate_image', 'generate_video', 'create_video', 'generate_audio', 'generate_music'].includes(part.name)) return false;
  return part.state === 'completed' && 'id' in (part.output as object); // Missing When Interrupted
}

// Shown as a Card
export function isAnalytics(part: EveMessagePart) {
  return part.type === 'tool' && part.name === 'show_analytics' && part.state === 'completed';
}

// Still Working
export function isActive(part: EveMessagePart) {
  if (part.type === 'tool') return !['completed', 'failed', 'rejected', 'cancelled'].includes(part.state);
  return part.type === 'reasoning' && part.state === 'streaming';
}

function isHidden(part: EveMessagePart) {
  if (part.type === 'text') return !part.text.trim();
  if (part.type === 'tool') return part.hidden || part.kind === 'control';
  return part.type === 'data';
}

// Subagents Go Apart
function isStep(part: EveMessagePart) {
  if (part.type === 'tool' && part.kind === 'agent') return false;
  return part.type !== 'text' && part.type !== 'file' && !isMedia(part) && !isAnalytics(part) && !openRequest(part);
}

// Only the Last Change
function lastRefs(parts: readonly EveMessagePart[]) {
  const shown = new Set<string>();
  const refs = parts.map((part) => (part.type === 'tool' && !openRequest(part) ? recordRefs(part) : []));
  return refs.reduceRight<RecordRef[][]>((groups, group) => {
    const added = group.filter(({ id }) => !shown.has(id));
    for (const { id } of added) shown.add(id);
    return [added, ...groups];
  }, []);
}

// Join Consecutive Ones
export function groupParts(parts: readonly EveMessagePart[]) {
  const groups: PartsGroup[] = [];
  const allRefs = lastRefs(parts);
  const request = parts.findIndex(openRequest);

  for (const [index, part] of parts.entries()) {
    if (isHidden(part) && !openRequest(part)) continue;
    if (part.type === 'reasoning' && request !== -1 && index > request) continue; // Never Under Buttons
    const refs = allRefs[index]!;
    const hasSteps = isStep(part) && refs.length === 0;
    const last = groups.at(-1);
    if (hasSteps && last?.hasSteps) last.parts.push(part);
    else if (refs.length > 0 && last?.refs.length) last.refs.push(...refs);
    else groups.push({ hasSteps, parts: [part], refs });
  }

  return groups;
}
