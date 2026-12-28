'use client';

import { useAuth } from '@clerk/nextjs';
import { ImageIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { ListSection } from '@workspace/layout/components/list-section';
import { usePages } from '@workspace/layout/hooks/use-pages';
import { useParams } from '@workspace/layout/hooks/use-params';
import { mediaTypes } from '@workspace/render/utils/extract-type';
import { Button } from '@workspace/ui/components/button';
import { findOption } from '@workspace/ui/lib/find-option';

import { MultimediaGrid } from '@/components/multimedia/multimedia-grid';
import { MultimediaUpload } from '@/components/multimedia/multimedia-upload';
import { useOrganizations } from '@/hooks/use-organizations';

export default function Page() {
  const { isLoaded } = useAuth();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [typeFilter, setTypeFilter] = useParams('type');

  const kind = findOption(mediaTypes, typeFilter);
  const { records: multimedia, pages } = usePages(api.multimedia.browse, isLoaded ? { organizationId, search: searchFilter.trim(), kind } : 'skip');

  return (
    <ListSection
      icon={ImageIcon}
      title="Multimedia"
      noun="files"
      records={multimedia}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: mediaTypes, value: typeFilter, onValueChange: setTypeFilter }}
      renderAction={(variant) => (
        <MultimediaUpload organizationId={organizationId}>
          <Button
            variant={variant}
            className="min-w-50"
          >
            <PlusIcon />
            Upload File
          </Button>
        </MultimediaUpload>
      )}
    >
      {(multimedia) => (
        <MultimediaGrid
          multimedia={multimedia}
          pages={pages}
        />
      )}
    </ListSection>
  );
}
