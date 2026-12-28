import { Card, CardContent } from '@workspace/ui/components/card';
import { DotBackground } from '@workspace/ui/components/magicui/dot-pattern';

import { Heading2, Paragraph } from '@/components/layout/app-heading';
import { SectionContent, SectionInner, SectionWrapper } from '@/components/layout/app-section';
import { ContactLink } from '@/components/motakaro/contact-link';

export function MainClosing() {
  return (
    <SectionWrapper>
      <SectionInner>
        <SectionContent>
          <Card className="relative bg-black shadow-lg shadow-motakaro">
            <CardContent className="flex flex-col items-center gap-6 py-6 text-center lg:py-10">
              <Heading2 className="text-white">Ready to build your revenue system?</Heading2>
              <Paragraph className="max-w-2xl text-white">In 30 minutes we look at your situation, your challenges and your goals, and you get a clear plan to move forward.</Paragraph>
              <ContactLink />
            </CardContent>
            <DotBackground />
          </Card>
        </SectionContent>
      </SectionInner>
    </SectionWrapper>
  );
}
