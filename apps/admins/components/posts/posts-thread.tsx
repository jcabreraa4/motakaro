import { PlusIcon, XIcon } from 'lucide-react';

import { Button } from '@workspace/ui/components/button';
import { EmptyText } from '@workspace/ui/components/custom/empty-text';
import { TitledSection } from '@workspace/ui/components/custom/titled-section';
import { ToolbarButton } from '@workspace/ui/components/custom/toolbar';

import { PostsField } from '@/components/posts/posts-field';

interface PostsThreadProps {
  thread: string[];
  onChange: (thread: string[]) => void;
  onSave: (thread: string[]) => void;
}

// Posts After the First One
export function PostsThread({ thread, onChange, onSave }: PostsThreadProps) {
  const replace = (index: number, text: string) => thread.map((item, position) => (position === index ? text : item));

  return (
    <TitledSection
      title="Thread"
      action={
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onSave([...thread, ''])}
        >
          <PlusIcon />
          Add Post
        </Button>
      }
    >
      {thread.length === 0 && <EmptyText noun="more posts" />}
      {thread.map((text, index) => (
        <PostsField
          key={index}
          label={`Post ${index + 2}`}
          value={text}
          placeholder="Write a post..."
          platform="twitter"
          onChange={(text) => onChange(replace(index, text))}
          onSave={(text) => onSave(replace(index, text))}
          action={
            <ToolbarButton
              size="icon-sm"
              icon={XIcon}
              label="Remove"
              onClick={() => onSave(thread.filter((_, position) => position !== index))}
            />
          }
        />
      ))}
    </TitledSection>
  );
}
