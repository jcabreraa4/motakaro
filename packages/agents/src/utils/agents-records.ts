import type { ComponentType } from 'react';

import type { EveToolPart } from 'eve/react';

// Records of Each App
export interface AgentsRecords {
  sections: Record<string, ComponentType<{ id: string }>>;
  previews?: Record<string, ComponentType<{ id: string }>>; // Shown Before an Approval
  names: Record<string, string>; // Names of Other Ids
  fieldNames: Record<string, ComponentType<{ id: string }>>; // Loaded One by One
  Excerpt: ComponentType<{ id: string; from: string; to?: string }>; // Text Before the Change
}

export interface RecordRef {
  section: string;
  id: string;
}

const changeTools = ['create_record', 'update_record', 'write_text'];

// Records in the Chat
export function recordRefs(part: EveToolPart): RecordRef[] {
  if (part.state !== 'completed') return [];

  if (part.name === 'show_records') {
    const { section, ids } = part.input as { section: string; ids: string[] };
    return ids.map((id) => ({ section, id }));
  }

  // Some Have No Id Yet
  if (!changeTools.includes(part.name)) return [];
  const { section, id } = part.output as Partial<RecordRef>;
  return section && id ? [{ section, id }] : [];
}
