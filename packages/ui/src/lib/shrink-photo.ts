const maxSide = 1600; // Enough to Read Documents

// Phones Take Heavy Ones
export async function shrinkPhoto(file: File) {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) return file;

  // Draw Photo
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  // Return Photo
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
  return blob ? new File([blob], 'Photo.jpg', { type: 'image/jpeg' }) : file;
}
