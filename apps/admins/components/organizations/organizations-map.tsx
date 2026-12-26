import { useQuery } from 'convex/react';

import { api } from '@workspace/backend/_generated/api';
import type { Organization } from '@workspace/backend/schema';
import { AvatarStack } from '@workspace/ui/components/custom/avatar-stack';
import { WorldGlobe } from '@workspace/ui/components/custom/world-globe';
import { MapMarker, MarkerContent, MarkerTooltip } from '@workspace/ui/components/map';
import { Separator } from '@workspace/ui/components/separator';

const countries = new Intl.DisplayNames('en', { type: 'region' });

export function OrganizationsMap({ organization }: { organization: Organization }) {
  const clients = useQuery(api.memberships.list, { organizationId: organization._id });

  // Group Clients by City
  const located = clients?.flatMap(({ _id, name, surname, avatar, location }) => (location ? { ...location, _id, avatar, name: `${name} ${surname}`, place: `${location.city}, ${countries.of(location.country)}` } : [])) ?? [];
  const places = [...new Set(located.map(({ place }) => place))].map((place) => located.filter((client) => client.place === place));
  if (!located[0]) return null;

  return (
    <>
      <Separator />
      <WorldGlobe
        center={[located[0].longitude, 20]}
        className="h-72 shrink-0 overflow-hidden rounded-md"
      >
        {places.map((clients) => (
          <MapMarker
            key={clients[0]!.place}
            longitude={clients[0]!.longitude}
            latitude={clients[0]!.latitude}
            opacityWhenCovered="0"
          >
            <MarkerContent>
              <AvatarStack people={clients} />
            </MarkerContent>
            <MarkerTooltip>
              <p className="font-medium">{clients[0]!.place}</p>
              {clients.map((client) => (
                <p key={client._id}>{client.name}</p>
              ))}
            </MarkerTooltip>
          </MapMarker>
        ))}
      </WorldGlobe>
    </>
  );
}
