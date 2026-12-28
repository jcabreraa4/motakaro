import type { ComponentType } from 'react';

import type { EveToolPart } from 'eve/react';

// How Each App Shows Its Records
export interface AgentsRecords {
  sections: Record<string, ComponentType<{ id: string }>>;
  names: Record<string, string>; // Of the Ids Inside Other Records
  Client?: ComponentType<{ id: string }>; // Name of a Client, There Can Be Many to Load Them All
  Excerpt: ComponentType<{ id: string; from: string; to?: string }>; // Text Before the Change
}

export interface RecordRef {
  section: string;
  id: string;
}

const changeTools = ['create_record', 'update_record', 'write_text'];

// Records That the Tool Leaves in the Chat
export function recordRefs(part: EveToolPart): RecordRef[] {
  if (part.state !== 'completed') return [];

  if (part.name === 'show_records') {
    const { section, ids } = part.input as { section: string; ids: string[] };
    return ids.map((id) => ({ section, id }));
  }

  // Some Are Created Later by Another Service, so They Have No Id Yet
  if (!changeTools.includes(part.name)) return [];
  const { section, id } = part.output as Partial<RecordRef>;
  return section && id ? [{ section, id }] : [];
}
