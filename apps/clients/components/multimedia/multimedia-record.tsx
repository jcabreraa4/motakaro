import { useQuery } from 'convex/react';

import { AgentsLoader, AgentsRecord } from '@workspace/agents/components/agents-record';
import { api } from '@workspace/backend/_generated/api';
import { extractType } from '@workspace/render/utils/extract-type';
import { fileIcons } from '@workspace/render/utils/file-icons';
import { stringifySize } from '@workspace/render/utils/stringify-size';

import { MultimediaMenu } from '@/components/multimedia/multimedia-menu';
import { useOpenRecord } from '@/hooks/use-open-record';

export function MultimediaRecord({ id }: { id: string }) {
  const file = useQuery(api.multimedia.clientGet, { id });
  const openRecord = useOpenRecord();

  return (
    <AgentsLoader record={file}>
      {(file) => (
        <AgentsRecord
          icon={fileIcons[extractType(file.type)]}
          image={extractType(file.type) === 'image' ? file.url : undefined}
          title={file.name || 'Untitled File'}
          description={stringifySize(file.size)}
          isStarred={file.clientStarred}
          actions={<MultimediaMenu file={file} />}
          onOpen={() => openRecord('multimedia', file)}
        />
      )}
    </AgentsLoader>
  );
}
