import { FastLink } from '@fast-link/next';

import { Motakaro } from '@workspace/branding/components/motakaro';
import { Button } from '@workspace/ui/components/button';

import { Paragraph } from '@/components/layout/app-heading';
import { SectionContent, SectionInner, SectionWrapper } from '@/components/layout/app-section';

export function AppFooter() {
  return (
    <SectionWrapper>
      <SectionInner className="lg:py-5">
        <SectionContent>
          <FastLink href="/">
            <Motakaro />
          </FastLink>
        </SectionContent>
        <SectionContent className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <Paragraph className="select-none">All Rights Reserved © {new Date().getFullYear()} Motakaro</Paragraph>
          <Paragraph className="hidden select-none lg:inline">|</Paragraph>
          <Button
            asChild
            variant="link"
            className="w-fit p-0"
          >
            <FastLink href="/privacy">
              <Paragraph>Privacy Policy</Paragraph>
            </FastLink>
          </Button>
        </SectionContent>
      </SectionInner>
    </SectionWrapper>
  );
}
