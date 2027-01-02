import { FileTextIcon, HeadphonesIcon, ImageIcon, XIcon } from 'lucide-react';

import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from '@workspace/ui/components/attachment';

interface AgentsFileProps {
  name?: string;
  type: string;
  url?: string;
  href?: string; // Opens It
  onRemove?: () => void;
}

export function AgentsFile({ name, type, url, href, onRemove }: AgentsFileProps) {
  const isImage = type.startsWith('image');

  return (
    <Attachment size="sm">
      <AttachmentMedia variant={isImage && url ? 'image' : 'icon'}>
        {isImage && url ? (
          <img
            src={url}
            alt={name ?? 'Image'}
            onLoad={() => URL.revokeObjectURL(url)} // Free Its Memory
          />
        ) : isImage ? (
          <ImageIcon />
        ) : type.startsWith('audio') ? (
          <HeadphonesIcon />
        ) : (
          <FileTextIcon />
        )}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{name || 'Untitled File'}</AttachmentTitle>
        <AttachmentDescription>{(name?.match(/\.(\w+)$/)?.[1] ?? type.split('/')[1])?.toUpperCase()}</AttachmentDescription>
      </AttachmentContent>
      {href && (
        <AttachmentTrigger asChild>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label="Open"
          />
        </AttachmentTrigger>
      )}
      {onRemove && (
        <AttachmentActions>
          <AttachmentAction
            aria-label="Remove"
            onClick={onRemove}
          >
            <XIcon />
          </AttachmentAction>
        </AttachmentActions>
      )}
    </Attachment>
  );
}
