import { type ChangeEvent } from 'react';

import { shrinkPhoto } from '@workspace/ui/lib/shrink-photo';

interface PhotoInputProps {
  ref: React.Ref<HTMLInputElement>;
  onPhoto: (photo: File) => void;
}

// Opens the Camera
export function PhotoInput({ ref, onPhoto }: PhotoInputProps) {
  async function handlePhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // Allows Another One
    if (file) onPhoto(await shrinkPhoto(file));
  }

  return (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture="environment"
      onChange={handlePhoto}
      className="hidden"
    />
  );
}
