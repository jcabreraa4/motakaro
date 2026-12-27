import { FastLink } from '@fast-link/next';
import type { FunctionReturnType } from 'convex/server';

import HeaderImage from '@workspace/assets/header.webp';
import type { api } from '@workspace/backend/_generated/api';

interface ResourcesCardProps {
  resource: FunctionReturnType<typeof api.resources.browse>[number];
}

export function ResourcesCard({ resource }: ResourcesCardProps) {
  const { name, slug, thumbnail } = resource;

  return (
    <FastLink
      href={`/resources/${slug}`}
      className="group flex flex-col gap-2"
    >
      <img
        src={/^(http|\/)/.test(thumbnail) ? thumbnail : HeaderImage.src}
        alt=""
        className="aspect-video w-full rounded-md border object-cover shadow-lg transition group-hover:brightness-75"
      />
      <p className="truncate text-xl font-bold group-hover:underline">{name}</p>
    </FastLink>
  );
}
