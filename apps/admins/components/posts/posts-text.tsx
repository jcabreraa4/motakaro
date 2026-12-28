import { useState } from 'react';

import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { Textarea } from '@workspace/ui/components/textarea';
import { cn } from '@workspace/ui/lib/utils';

interface PostsTextProps {
  title: string;
  value?: string;
  placeholder: string;
  limit: number; // The Exact Rules Are Checked Before Publishing
  onUpdate: (value: string) => void;
}

// Saves on Blur
export function PostsText({ title, value = '', placeholder, limit, onUpdate }: PostsTextProps) {
  const [text, setText] = useState(value);

  const length = [...text].length; // Emojis Count as One

  return (
    <TitledSection
      title={title}
      action={
        <span className={cn('text-sm text-muted-foreground tabular-nums', length > limit && 'text-destructive')}>
          {length} / {limit}
        </span>
      }
    >
      <Textarea
        aria-label={title}
        placeholder={placeholder}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => text !== value && onUpdate(text)}
        className="min-h-32 leading-relaxed"
      />
    </TitledSection>
  );
}
