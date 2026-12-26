import { cloneElement } from 'react';

import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@workspace/ui/components/item';
import { cn } from '@workspace/ui/lib/utils';

interface ListItemProps {
  media: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  trigger?: React.ReactElement<{ className?: string }>; // Link or Button That Opens the Record
  className?: string;
}

export function ListItem({ media, title, description, actions, trigger, className }: ListItemProps) {
  return (
    <Item
      role="listitem"
      variant="outline"
      size="sm"
      className={cn(trigger && 'hover:bg-muted/50', className)}
    >
      {cloneElement(
        trigger ?? <div />,
        { className: cn('flex min-w-0 flex-1 items-center gap-3 text-left', trigger && 'cursor-pointer') },
        media,
        <ItemContent
          key="content"
          className="min-w-0"
        >
          <ItemTitle className="w-full">
            <span className="truncate">{title}</span>
          </ItemTitle>
          {description && <ItemDescription className="line-clamp-1 break-all">{description}</ItemDescription>}
        </ItemContent>
      )}
      {actions && <ItemActions>{actions}</ItemActions>}
    </Item>
  );
}
