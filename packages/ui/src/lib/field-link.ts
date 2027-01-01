const toUrl = (text: string) => (/^https?:\/\//i.test(text) ? text : `https://${text}`);

const links: Record<string, (text: string) => string> = {
  email: (text) => `mailto:${text}`,
  phone: (text) => `tel:${text.replace(/[^\d+]/g, '')}`,
  website: toUrl,
  linkedin: toUrl,
  twitter: toUrl
};

// Others Do Not Open
export function getFieldLink(key: string, text?: string) {
  return text ? links[key]?.(text) : undefined;
}
