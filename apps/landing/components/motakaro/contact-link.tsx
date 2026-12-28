import { FastLink } from '@fast-link/next';

import { Button } from '@workspace/ui/components/button';

import { Paragraph } from '@/components/layout/app-heading';

export function ContactLink({ className }: { className?: string }) {
  return (
    <Button
      asChild
      variant="motakaro"
      className={className}
    >
      <FastLink href="/contact">
        <Paragraph>Discovery Call</Paragraph>
      </FastLink>
    </Button>
  );
}
