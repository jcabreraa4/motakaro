import { FastLink } from '@fast-link/next';
import type { FunctionReturnType } from 'convex/server';
import { PlayIcon } from 'lucide-react';

import HeaderImage from '@workspace/assets/header.webp';
import type { api } from '@workspace/backend/_generated/api';

interface ResourcesCardProps {
  resource: FunctionReturnType<typeof api.resources.browse>[number];
}

export function ResourcesCard({ resource }: ResourcesCardProps) {
  const { name, slug, description, embed, thumbnail } = resource;

  return (
    <FastLink
      href={`/resources/${slug}`}
      className="group flex flex-col gap-2"
    >
      <div className="relative flex items-center justify-center">
        <img
          src={/^(http|\/)/.test(thumbnail) ? thumbnail : HeaderImage.src}
          alt={name}
          className="aspect-video w-full rounded-md border object-cover shadow-lg transition group-hover:brightness-75"
        />
        {embed && (
          <div className="absolute rounded-full bg-primary p-5 text-primary-foreground transition group-hover:scale-110">
            <PlayIcon className="fill-current" />
          </div>
        )}
      </div>
      <p className="truncate text-xl font-bold group-hover:underline">{name}</p>
      {description && <p className="line-clamp-2 text-muted-foreground">{description}</p>}
    </FastLink>
  );
}
