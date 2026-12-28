import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { FastLink } from '@fast-link/next';
import { ArrowLeftIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { TiptapContent } from '@workspace/tiptap/components/tiptap-content';
import { Button } from '@workspace/ui/components/button';

import { Heading2 } from '@/components/layout/app-heading';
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

  const { name, thumbnail } = resource;
  return { title: `${name} | Motakaro`, openGraph: { title: name, images: thumbnail.startsWith('http') ? thumbnail : undefined } };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  const resource = await readResource(slug);
  if (!resource) notFound();

  const { name, content } = resource;

  return (
    <SectionWrapper className="flex flex-1">
      <SectionInner>
        <SectionContent className="mx-auto flex w-full max-w-4xl flex-col gap-6 lg:gap-8">
          <Button
            variant="outline"
            className="self-start"
            asChild
          >
            <FastLink href="/resources">
              <ArrowLeftIcon />
              Resources
            </FastLink>
          </Button>
          <Heading2 as="h1">{name}</Heading2>
          {content && <TiptapContent content={content} />}
        </SectionContent>
      </SectionInner>
    </SectionWrapper>
  );
}
