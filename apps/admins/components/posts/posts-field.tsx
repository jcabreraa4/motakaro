import { useState } from 'react';

import type { Account } from '@workspace/backend/schema';
import { getLength, limits, postFormat } from '@workspace/publishing/utils/post-format';
import { RichField } from '@workspace/tiptap/components/rich-field';
import { cn } from '@workspace/ui/lib/utils';

interface PostsFieldProps {
  label: string;
  value?: string;
  placeholder: string;
  platform: Account['platform']; // Whose Limit Counts
  tools?: React.ReactNode;
  action?: React.ReactNode; // After the Length
  children?: React.ReactNode; // Its Files
  onChange: (value: string) => void;
  onSave: (value: string) => void;
}

// Saves When Leaving
export function PostsField({ label, value = '', placeholder, platform, tools, action, children, onChange, onSave }: PostsFieldProps) {
  const [draft, setDraft] = useState<string>();

  const length = getLength(draft ?? value, platform);
  const limit = limits[platform];

  function handleChange(text: string) {
    setDraft(text);
    onChange(text);
  }

  function handleSave(text: string) {
    setDraft(undefined);
    onSave(text);
  }

  return (
    <RichField
      label={label}
      value={value}
      format={postFormat}
      placeholder={placeholder}
      onChange={handleChange}
      onSave={handleSave}
      tools={tools}
      action={
        <div className="flex items-center">
          <span className={cn('px-2 text-sm text-muted-foreground tabular-nums', length > limit && 'text-destructive')}>
            {length} / {limit}
          </span>
          {action}
        </div>
      }
    >
      {children}
    </RichField>
  );
}
