// Upload Limits

export const maxUploadSize = 2 * 1024 * 1024 * 1024;

function isHtmlFile(file: { name: string; type: string }) {
  const mime = file.type.split(';')[0]!.trim().toLowerCase();
  return mime === 'text/html' || mime === 'application/xhtml+xml' || /\.(s?html?|xhtml?|xht)$/i.test(file.name.trim());
}

// Shared by the server and the upload dialogs, so it must not import server code
export function getUploadError(file: { name: string; type: string; size: number }) {
  if (isHtmlFile(file)) return 'Html files are not allowed';
  if (!Number.isInteger(file.size) || file.size <= 0) return 'The file is empty';
  if (file.size > maxUploadSize) return `The file exceeds ${maxUploadSize / (1024 * 1024 * 1024)} GB`;
  return null;
}
