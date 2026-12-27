// Show Tools as Text Instead of JSON
export function toolText(value: unknown): string {
  if (typeof value !== 'object' || value === null) return String(value);

  // Pages and Files Come With Their Content
  if ('content' in value && typeof value.content === 'string') return value.content;

  return Object.entries(value)
    .map(([key, item]) => (typeof item === 'object' ? `${key}:\n${toolText(item)}` : `${key}: ${item}`))
    .join('\n');
}
