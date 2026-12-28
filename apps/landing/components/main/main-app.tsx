import Image from 'next/image';

import DesktopImage from '@workspace/assets/overview-desktop.webp';
import MobileImage from '@workspace/assets/overview-mobile.webp';
import { HyperText } from '@workspace/ui/components/magicui/hyper-text';

import { Heading2, Heading3 } from '@/components/layout/app-heading';
import { SectionContent, SectionInner, SectionWrapper } from '@/components/layout/app-section';

export function MainApp() {
  return (
    <SectionWrapper>
      <SectionInner>
        <SectionContent className="flex flex-col gap-3">
          <Heading2>
            <HyperText>Internal App</HyperText>
          </Heading2>
          <Heading3 as="p">Every client follows the work from one place, without chasing anyone.</Heading3>
        </SectionContent>
        <SectionContent>
          <Image
            src={DesktopImage}
            alt="Overview of the clients app, with its meetings and tasks"
            className="pointer-events-none hidden w-full rounded-xl border shadow-lg select-none md:block"
          />
          <Image
            src={MobileImage}
            alt="Overview of the clients app, with its meetings and tasks"
            className="pointer-events-none w-full rounded-xl border shadow-lg select-none md:hidden"
          />
        </SectionContent>
      </SectionInner>
    </SectionWrapper>
  );
}
