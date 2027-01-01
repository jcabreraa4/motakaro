import { useState } from 'react';

import type { Account } from '@workspace/backend/schema';
import { getLength, limits, postFormat } from '@workspace/publishing/utils/post-format';
import { RichField } from '@workspace/tiptap/components/rich-field';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { cn } from '@workspace/ui/lib/utils';

interface PostsTextProps {
  title: string;
  value?: string;
  placeholder: string;
  platform: Account['platform']; // Whose Limit Counts
  tools?: React.ReactNode;
  children?: React.ReactNode; // Its Files
  onChange: (value: string) => void;
  onSave: (value: string) => void;
}

// Saves When Leaving
export function PostsText({ title, value = '', placeholder, platform, tools, children, onChange, onSave }: PostsTextProps) {
  const [text, setText] = useState(value);

  const length = getLength(text, platform);
  const limit = limits[platform];

  function handleChange(text: string) {
    setText(text);
    onChange(text);
  }

  return (
    <TitledSection title={title}>
      <RichField
        label={title}
        value={value}
        format={postFormat}
        placeholder={placeholder}
        onChange={handleChange}
        onSave={onSave}
        tools={tools}
        action={
          <span className={cn('px-2 text-sm text-muted-foreground tabular-nums', length > limit && 'text-destructive')}>
            {length} / {limit}
          </span>
        }
      >
        {children}
      </RichField>
    </TitledSection>
  );
}
