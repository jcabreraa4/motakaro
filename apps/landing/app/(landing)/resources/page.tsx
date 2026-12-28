'use client';

import { useQuery } from 'convex/react';
import { NewspaperIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { Skeleton } from '@workspace/ui/components/skeleton';

import { Heading2 } from '@/components/layout/app-heading';
import { SectionContent, SectionInner, SectionWrapper } from '@/components/layout/app-section';
import { ResourcesCard } from '@/components/resources/resources-card';

function ResourcesTable({ children }: { children: React.ReactNode }) {
  return <div className="grid flex-1 grid-flow-row grid-cols-1 gap-10 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">{children}</div>;
}

export default function Page() {
  const resources = useQuery(api.resources.list);

  return (
    <SectionWrapper className="flex flex-1">
      <SectionInner className="flex flex-1">
        <SectionContent>
          <Heading2 as="h1">Resources</Heading2>
        </SectionContent>
        <SectionContent className="flex flex-1">
          {resources?.length === 0 ? (
            <EmptySection
              icon={NewspaperIcon}
              title="No Resources Yet"
              description="New resources will be published here soon."
            />
          ) : (
            <ResourcesTable>
              {resources
                ? resources.map((resource) => (
                    <ResourcesCard
                      key={resource._id}
                      resource={resource}
                    />
                  ))
                : Array.from({ length: 2 }).map((_, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-2"
                    >
                      <Skeleton className="aspect-video w-full border dark:border-none" />
                      <Skeleton className="h-9 w-full border dark:border-none" />
                    </div>
                  ))}
            </ResourcesTable>
          )}
        </SectionContent>
      </SectionInner>
    </SectionWrapper>
  );
}
