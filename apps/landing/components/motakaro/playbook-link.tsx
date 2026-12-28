import { FastLink } from '@fast-link/next';

import { Button } from '@workspace/ui/components/button';

import { Paragraph } from '@/components/layout/app-heading';

export function PlaybookLink({ className }: { className?: string }) {
  return (
    <Button
      asChild
      variant="blackout"
      className={className}
    >
      <FastLink href="/playbook">
        <Paragraph>Our Playbook</Paragraph>
      </FastLink>
    </Button>
  );
}
