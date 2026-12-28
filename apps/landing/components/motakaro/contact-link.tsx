import { FastLink } from '@fast-link/next';

import { Button } from '@workspace/ui/components/button';
import { cn } from '@workspace/ui/lib/utils';

import { Paragraph } from '@/components/layout/app-heading';

export function ContactLink({ className }: { className?: string }) {
  return (
    <Button
      asChild
      variant="motakaro"
      className={cn('text-base', className)}
    >
      <FastLink href="/contact">
        <Paragraph>Discovery Call</Paragraph>
      </FastLink>
    </Button>
  );
}
