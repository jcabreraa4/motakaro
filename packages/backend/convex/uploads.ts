// Upload Limits

export const maxUploadSize = 200 * 1024 * 1024;

export function isUploadType(type: string) {
  const mime = type.split(';')[0]!.trim().toLowerCase();
  return /^(image|video|audio)\/./.test(mime) || mime === 'application/pdf';
}

// Shared by the server and the upload dialogs, so it must not import server code
export function getUploadError(file: { type: string; size: number }) {
  if (!isUploadType(file.type)) return 'Only images, videos, audios and pdfs are allowed';
  if (!Number.isInteger(file.size) || file.size <= 0) return 'The file is empty';
  if (file.size > maxUploadSize) return `The file exceeds ${maxUploadSize / (1024 * 1024)} MB`;
  return null;
}
