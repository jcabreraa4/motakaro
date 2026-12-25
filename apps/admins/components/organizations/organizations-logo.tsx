import { useState } from 'react';

import { useAction } from 'convex/react';
import { BuildingIcon, CameraIcon } from 'lucide-react';
import { toast } from 'sonner';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { showError } from '@workspace/sentry/utils/show-error';
import { Avatar, AvatarFallback, AvatarImage } from '@workspace/ui/components/avatar';
import { Spinner } from '@workspace/ui/components/spinner';
import { cn } from '@workspace/ui/lib/utils';

const maxSize = 5 * 1024 * 1024;

export function OrganizationsLogo({ organization }: { organization: Organization }) {
  const uploadLogo = useAction(api.organizations.upload);

  const [loading, setLoading] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // Allow Choosing the Same File Again
    if (!file) return;

    if (file.size > maxSize) {
      toast.error('The image must be smaller than 5 MB.');
      return;
    }

    setLoading(true);
    await file
      .arrayBuffer()
      .then((buffer) => uploadLogo({ clerkId: organization.clerkId, file: buffer, type: file.type }))
      .then(() => toast.success('Logo updated successfully.'))
      .catch(showError);
    setLoading(false);
  }

  return (
    <label className="group relative shrink-0 cursor-pointer overflow-hidden rounded-full focus-within:ring-3 focus-within:ring-ring/50">
      <Avatar className="size-10">
        <AvatarImage
          src={organization.logo}
          alt={organization.name}
        />
        <AvatarFallback>
          <BuildingIcon />
        </AvatarFallback>
      </Avatar>
      <span className={cn('absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100', loading && 'opacity-100')}>{loading ? <Spinner /> : <CameraIcon className="size-4" />}</span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        aria-label="Change logo"
        disabled={loading}
        onChange={handleChange}
        className="sr-only"
      />
    </label>
  );
}
