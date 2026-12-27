import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { FastLink } from '@fast-link/next';
import { ArrowLeftIcon, ExternalLinkIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { TiptapContent } from '@workspace/tiptap/components/tiptap-content';
import { Button } from '@workspace/ui/components/button';

import { Heading1, Paragraph } from '@/components/layout/app-heading';
import { SectionContent, SectionInner, SectionWrapper } from '@/components/layout/app-section';
import { runConvex } from '@/server/run-convex';

// Shared by the Page and Its Metadata
const readResource = cache(async (slug: string) => {
  const { convex } = await runConvex();
  return await convex.query(api.resources.read, { slug });
});

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const resource = await readResource(slug);
  if (!resource) return {};

  const { name, description, thumbnail } = resource;
  return { title: `${name} | Motakaro`, description, openGraph: { title: name, description, images: thumbnail.startsWith('http') ? thumbnail : undefined } };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const resource = await readResource(slug);
  if (!resource) notFound();

  const { name, description, link, embed, content } = resource;

  return (
    <SectionWrapper className="flex flex-1">
      <SectionInner>
        <SectionContent className="mx-auto flex w-full max-w-4xl flex-col gap-6 lg:gap-8">
          <div className="flex justify-between">
            <Button
              variant="outline"
              asChild
            >
              <FastLink href="/resources">
                <ArrowLeftIcon />
                Resources
              </FastLink>
            </Button>
            {link && (
              <Button
                variant="outline"
                asChild
              >
                <a
                  href={link}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLinkIcon />
                  Open Video
                </a>
              </Button>
            )}
          </div>
          <Heading1>{name}</Heading1>
          {description && <Paragraph>{description}</Paragraph>}
          {embed.startsWith('http') && (
            <iframe
              src={embed}
              allowFullScreen
              title={name}
              className="aspect-video w-full rounded-md border"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            />
          )}
          {content && <TiptapContent content={content} />}
        </SectionContent>
      </SectionInner>
    </SectionWrapper>
  );
}
