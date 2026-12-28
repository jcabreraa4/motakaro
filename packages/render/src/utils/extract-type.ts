import type { Option } from '@workspace/ui/lib/find-option';

type MediaType = 'image' | 'video' | 'audio' | 'pdf' | 'other';

export const mediaTypes: Option<MediaType>[] = [
  { value: 'image', label: 'Images' },
  { value: 'video', label: 'Videos' },
  { value: 'audio', label: 'Audios' },
  { value: 'pdf', label: 'Pdfs' },
  { value: 'other', label: 'Others' }
];

export function extractType(type: string): MediaType {
  if (type.startsWith('image')) return 'image';
  if (type.startsWith('video')) return 'video';
  if (type.startsWith('audio')) return 'audio';
  if (type.startsWith('application/pdf')) return 'pdf';
  return 'other';
}
