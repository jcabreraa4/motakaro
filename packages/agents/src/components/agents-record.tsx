import { type LucideIcon, StarIcon } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { CornerIcon } from '@workspace/ui/components/custom/corner-icon';
import { ListItem } from '@workspace/ui/components/custom/list-item';
import { Item, ItemContent, ItemDescription, ItemMedia } from '@workspace/ui/components/item';
import { Skeleton } from '@workspace/ui/components/skeleton';

interface AgentsRecordProps {
  icon: LucideIcon;
  image?: string;
  title: string;
  description?: React.ReactNode;
  isStarred?: boolean;
  actions?: React.ReactNode;
  onOpen?: () => void;
}

// Record of the App Inside the Chat
export function AgentsRecord({ icon: Icon, image, title, description, isStarred, actions, onOpen }: AgentsRecordProps) {
  return (
    <ListItem
      media={
        <ItemMedia>
          <Avatar size="lg">
            {image && (
              <AvatarImage
                src={image}
                alt={title}
              />
            )}
            <AvatarFallback>
              <Icon className="size-4" />
            </AvatarFallback>
            {isStarred && (
              <CornerIcon
                icon={StarIcon}
                label="Starred"
              />
            )}
          </Avatar>
        </ItemMedia>
      }
      title={title}
      description={description}
      actions={actions}
      trigger={
        onOpen && (
          <button
            type="button"
            onClick={onOpen}
          />
        )
      }
    />
  );
}

interface AgentsLoaderProps<T> {
  record: T | null | undefined | '';
  children: (record: T) => React.ReactNode;
}

export function AgentsLoader<T>({ record, children }: AgentsLoaderProps<T>) {
  if (record) return children(record);
  if (record === undefined) return <Skeleton className="h-16" />;

  return (
    <Item
      variant="outline"
      size="sm"
    >
      <ItemContent>
        <ItemDescription>Not available anymore.</ItemDescription>
      </ItemContent>
    </Item>
  );
}
