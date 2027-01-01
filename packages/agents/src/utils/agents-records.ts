import type { ComponentType } from 'react';

import type { EveToolPart } from 'eve/react';

// Records of Each App
export interface AgentsRecords {
  sections: Record<string, ComponentType<{ id: string }>>;
  previews?: Record<string, ComponentType<{ id: string }>>; // Shown Before an Approval
  toolPreviews?: Record<string, ComponentType<{ input: unknown }>>; // Tools of One App
  Analytics: ComponentType<{ months: number; organizationId?: string | null }>;
  names: Record<string, string>; // Names of Other Ids
  fieldNames: Record<string, ComponentType<{ id: string }>>; // Loaded One by One
  Excerpt: ComponentType<{ id: string; from: string; to?: string }>; // Text Before the Change
}

export interface RecordRef {
  section: string;
  id: string;
}

const changeTools = ['create_record', 'update_record', 'write_text'];

const previewTools = [...changeTools, 'remove_record', 'import_records', 'send_email'];

// Shown Before an Approval
export function hasPreview(part: EveToolPart, { toolPreviews = {} }: AgentsRecords) {
  return previewTools.includes(part.name) || part.name in toolPreviews;
}

// Records in the Chat
export function recordRefs(part: EveToolPart): RecordRef[] {
  if (part.state !== 'completed') return [];

  if (part.name === 'show_records') {
    const { section, ids } = part.input as { section: string; ids: string[] };
    return ids.map((id) => ({ section, id }));
  }

  // Several or None Yet
  if (!changeTools.includes(part.name)) return [];
  const { section, id, ids = id ? [id] : [] } = part.output as Partial<RecordRef> & { ids?: string[] };
  return section ? ids.map((id) => ({ section, id })) : [];
}
