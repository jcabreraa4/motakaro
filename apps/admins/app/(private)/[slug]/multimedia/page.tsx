'use client';

import { useAuth } from '@clerk/nextjs';
import { useQuery } from 'convex/react';
import { ImageIcon, PlusIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { matchesWords, toWords } from '@workspace/backend/words';
import { ListSection } from '@workspace/layout/components/list-section';
import { extractType } from '@workspace/render/utils/extract-type';
import { Button } from '@workspace/ui/components/button';

import { MultimediaTable } from '@/components/multimedia/multimedia-table';
import { MultimediaUpload } from '@/components/multimedia/multimedia-upload';
import { useOrganizations } from '@/hooks/use-organizations';
import { useParams } from '@/hooks/use-params';

const types = [
  { value: 'image', label: 'Images' },
  { value: 'video', label: 'Videos' },
  { value: 'audio', label: 'Audios' },
  { value: 'pdf', label: 'Pdfs' },
  { value: 'other', label: 'Others' }
];

export default function Page() {
  const { isLoaded } = useAuth();
  const { organizationId } = useOrganizations();

  const [searchFilter, setSearchFilter] = useParams('search');
  const [typeFilter, setTypeFilter] = useParams('type');

  const multimedia = useQuery(api.multimedia.list, isLoaded ? { organizationId } : 'skip');

  const filtered = multimedia?.filter((file) => {
    const matchesSearch = matchesWords(toWords(file.name, file._id), searchFilter);
    const matchesType = typeFilter === '' || extractType(file.type) === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <ListSection
      icon={ImageIcon}
      title="Multimedia"
      noun="files"
      records={filtered}
      search={searchFilter}
      onSearch={setSearchFilter}
      filter={{ options: types, value: typeFilter, onValueChange: setTypeFilter }}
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
      {(multimedia) => <MultimediaTable multimedia={multimedia} />}
    </ListSection>
  );
}
