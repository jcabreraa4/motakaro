import Image from 'next/image';

import HeaderImage from '@workspace/assets/header.webp';
import { VideoPlayer } from '@workspace/ui/components/custom/video-player';
import { VelocityScroll } from '@workspace/ui/components/magicui/velocity-scroll';

import { Heading1, Heading2, Heading3 } from '@/components/layout/app-heading';
import { SectionContent, SectionInner, SectionWrapper } from '@/components/layout/app-section';
import { ContactLink } from '@/components/motakaro/contact-link';
import { PlaybookLink } from '@/components/motakaro/playbook-link';
import { env } from '@/env';

const video = env.NEXT_PUBLIC_VIDEO_URL;

const industries = ['DataOps', 'B2B Consulting', 'Fintech', 'Cyber Security', 'RevOps', 'MarTech', 'FinOps', 'Enterprise IT'];

export function MainHeader() {
  return (
    <SectionWrapper>
      <SectionInner>
        <SectionContent className="flex flex-col gap-5 lg:flex-row">
          <div className="flex w-full flex-col justify-center gap-6 lg:gap-8">
            <Heading1 className="uppercase">B2B Revenue Systems through Hybrid Demand</Heading1>
            <Heading3 as="p">Powered by a GTM strategy based on targeted LinkedIn ads, generating ICP buying intent signals and triggering automated outbound sequences.</Heading3>
            <div className="flex gap-6">
              <ContactLink />
              <PlaybookLink />
            </div>
          </div>
          <div className="flex aspect-video w-full items-center justify-center overflow-hidden">
            {video ? (
              <VideoPlayer
                src={video}
                poster={HeaderImage.src}
                className="aspect-video w-full rounded-lg"
                videoClassName="cursor-pointer object-cover"
              />
            ) : (
              <Image
                preload
                src={HeaderImage}
                alt="Header Image"
                className="pointer-events-none aspect-video w-full rounded-lg border object-cover select-none"
              />
            )}
          </div>
        </SectionContent>
        <VelocityScroll>
          {industries.map((industry, index) => (
            <Heading2
              as="span"
              key={index}
              className="mx-2 cursor-default uppercase transition select-none hover:text-motakaro"
            >
              {industry}
            </Heading2>
          ))}
        </VelocityScroll>
      </SectionInner>
    </SectionWrapper>
  );
}
