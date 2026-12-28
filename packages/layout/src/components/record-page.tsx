import type { Route } from 'next';
import { useEffect } from 'react';

import { useAuth } from '@clerk/nextjs';
import { FastLink } from '@fast-link/next';
import { type Preloaded, usePreloadedQuery } from 'convex/react';
import type { FunctionReference, FunctionReturnType } from 'convex/server';
import type { LucideIcon } from 'lucide-react';

import { InsetSection } from '@workspace/layout/components/inset-section';
import { useHeader } from '@workspace/layout/hooks/use-header';
import { Button } from '@workspace/ui/components/button';
import { EmptySection } from '@workspace/ui/components/custom/empty-section';
import { GenericLoader } from '@workspace/ui/components/custom/generic-loader';

interface RecordPageProps<Query extends FunctionReference<'query'>, Item = NonNullable<FunctionReturnType<Query>>> {
  preloaded: Preloaded<Query>;
  icon: LucideIcon;
  noun: string;
  title: string; // Plural Name of the Records
  path: string; // Page With All of Them
  getName: (record: Item) => string;
  canOpen?: (record: Item) => boolean;
  children: (record: Item) => React.ReactNode;
}

// Page of Every Record, With Its Name in the Header
export function RecordPage<Query extends FunctionReference<'query'>>(props: RecordPageProps<Query>) {
  const { isLoaded } = useAuth();
  if (!isLoaded) return <GenericLoader />;
  return <RecordLoaded {...props} />;
}

function RecordLoaded<Query extends FunctionReference<'query'>>({ preloaded, icon: Icon, noun, title, path, getName, canOpen = () => true, children }: RecordPageProps<Query>) {
  const { setBreadcrumbs } = useHeader();

  const loaded = usePreloadedQuery(preloaded);
  const record = loaded && canOpen(loaded) ? loaded : null;
  const name = record ? getName(record) || `Untitled ${noun}` : '404 Not Found';

  useEffect(() => {
    setBreadcrumbs([{ text: name }]);
    return () => setBreadcrumbs([]);
  }, [name, setBreadcrumbs]);

  if (!record) {
    return (
      <InsetSection>
        <EmptySection
          icon={Icon}
          title="404 Not Found"
          description={`The ${noun.toLowerCase()} record could not be found.`}
        >
          <FastLink href={path as Route}>
            <Button>
              <Icon />
              Check {title}
            </Button>
          </FastLink>
        </EmptySection>
      </InsetSection>
    );
  }

  return children(record);
}
