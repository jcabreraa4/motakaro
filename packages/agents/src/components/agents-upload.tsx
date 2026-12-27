import { useMemo } from 'react';

import { AgentsFile } from '@workspace/agents/components/agents-file';

interface AgentsUploadProps {
  file: File;
  onRemove: () => void;
}

export function AgentsUpload({ file, onRemove }: AgentsUploadProps) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);

  return (
    <AgentsFile
      name={file.name}
      type={file.type}
      url={url}
      onRemove={onRemove}
    />
  );
}
