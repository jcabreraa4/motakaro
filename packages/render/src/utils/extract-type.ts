type MediaType = 'image' | 'video' | 'audio' | 'pdf' | 'other';

export function extractType(type: string): MediaType {
  if (type.startsWith('image')) return 'image';
  if (type.startsWith('video')) return 'video';
  if (type.startsWith('audio')) return 'audio';
  if (type.startsWith('application/pdf')) return 'pdf';
  return 'other';
}
