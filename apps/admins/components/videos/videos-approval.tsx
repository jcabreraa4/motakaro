import { useMemo } from 'react';

import { useQueries } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { MediaFile } from '@workspace/backend/schema';
import { VideoPreview } from '@workspace/videos/components/video-preview';
import { videoInput } from '@workspace/videos/utils/video-input';

import { useOrganizations } from '@/hooks/use-organizations';

// Plays Before Creating It
export function VideosApproval({ input }: { input: unknown }) {
  const { organizationId, ...script } = useMemo(() => videoInput.parse(input), [input]);
  const { organizations } = useOrganizations();
  const organization = organizations?.find(({ _id }) => _id === organizationId);

  // Same Object to Avoid Loading Again
  const ids = script.scenes.flatMap((scene) => (scene.kind === 'image' ? scene.image : [])).join();
  const queries = useMemo(() => Object.fromEntries(ids.split(',').flatMap((id) => (id ? [[id, { query: api.multimedia.get, args: { id } }]] : []))), [ids]);
  const files: Record<string, MediaFile | Error | null | undefined> = useQueries(queries);
  const images = Object.fromEntries(Object.entries(files).flatMap(([id, file]) => (file && !(file instanceof Error) ? [[id, file.url]] : [])));

  return (
    <VideoPreview
      script={script}
      brand={organization && { name: organization.name, logo: organization.logo }}
      images={images}
    />
  );
}
