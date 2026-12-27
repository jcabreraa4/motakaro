import { useState } from 'react';

import { CheckIcon, FileIcon, FileTextIcon, GlobeIcon, HeadphonesIcon, ImageIcon, LockIcon, VideoIcon, XIcon } from 'lucide-react';

import { extractType } from '@workspace/render/utils/extract-type';
import { stringifySize } from '@workspace/render/utils/stringify-size';
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from '@workspace/ui/components/attachment';
import { TextTooltip } from '@workspace/ui/components/custom/text-tooltip';
import { Spinner } from '@workspace/ui/components/spinner';

export interface UploadItem {
  url: string; // Preview, Also Identifies the File
  file: File;
  isPublic: boolean;
  state: 'ready' | 'uploading' | 'done' | 'error';
  loaded: number;
  error?: string;
}

const icons = { image: ImageIcon, video: VideoIcon, audio: HeadphonesIcon, pdf: FileTextIcon, other: FileIcon };

interface RenderUploadProps {
  item: UploadItem;
  disabled?: boolean;
  onRemove: () => void;
  onToggle?: () => void; // Only With Several Files
}

export function RenderUpload({ item, disabled, onRemove, onToggle }: RenderUploadProps) {
  const { url, file, isPublic, state, loaded, error } = item;

  const [failed, setFailed] = useState(false);

  const type = extractType(file.type);
  const Icon = icons[type];
  const showImage = type === 'image' && !failed;

  return (
    <Attachment
      state={state === 'ready' ? 'done' : state}
      className="w-full"
    >
      <AttachmentMedia variant={showImage ? 'image' : 'icon'}>
        {showImage ? (
          <img
            src={url}
            alt={file.name}
            onError={() => setFailed(true)}
          />
        ) : (
          <Icon />
        )}
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>{file.name}</AttachmentTitle>
        <TextTooltip text={error}>
          <AttachmentDescription>{state === 'uploading' ? `Uploading · ${Math.min(Math.floor((loaded / file.size) * 100), 100)}%` : state === 'done' ? 'Uploaded' : (error ?? `${stringifySize(file.size)} · ${isPublic ? 'Public' : 'Private'}`)}</AttachmentDescription>
        </TextTooltip>
      </AttachmentContent>
      <AttachmentActions className="gap-1 pr-2">
        {state === 'uploading' ? (
          <Spinner />
        ) : state === 'done' ? (
          <CheckIcon className="size-4" />
        ) : (
          <>
            {onToggle && (
              <TextTooltip text={isPublic ? 'Make Private' : 'Make Public'}>
                <AttachmentAction
                  variant={isPublic ? 'secondary' : 'ghost'}
                  disabled={disabled}
                  aria-label={`Make ${file.name} ${isPublic ? 'private' : 'public'}`}
                  onClick={onToggle}
                >
                  {isPublic ? <GlobeIcon /> : <LockIcon />}
                </AttachmentAction>
              </TextTooltip>
            )}
            <TextTooltip text="Remove">
              <AttachmentAction
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                onClick={onRemove}
              >
                <XIcon />
              </AttachmentAction>
            </TextTooltip>
          </>
        )}
      </AttachmentActions>
    </Attachment>
  );
}
