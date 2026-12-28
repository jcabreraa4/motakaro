import { cn } from '@workspace/ui/lib/utils';

interface AppHeadingProps {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  children: React.ReactNode;
  className?: string;
}

export function Heading1({ as: Tag = 'h1', children, className }: AppHeadingProps) {
  return <Tag className={cn('text-3xl font-extrabold text-balance lg:text-5xl', className)}>{children}</Tag>;
}

export function Heading2({ as: Tag = 'h2', children, className }: AppHeadingProps) {
  return <Tag className={cn('text-2xl font-bold lg:text-3xl', className)}>{children}</Tag>;
}

export function Heading3({ as: Tag = 'h3', children, className }: AppHeadingProps) {
  return <Tag className={cn('text-xl font-semibold lg:text-2xl', className)}>{children}</Tag>;
}

export function Paragraph({ as: Tag = 'span', children, className }: AppHeadingProps) {
  return <Tag className={cn('text-lg font-medium', className)}>{children}</Tag>;
}
