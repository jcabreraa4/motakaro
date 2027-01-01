'use client';

import { format } from 'date-fns';
import { Building2Icon, BuildingIcon, ContactRoundIcon, FileTextIcon, HeadsetIcon, ImageIcon, SendIcon, UsersIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { SearchDialog } from '@workspace/layout/components/search-dialog';
import { SearchResults } from '@workspace/layout/components/search-results';
import { CommandGroup, CommandItem } from '@workspace/ui/components/command';

import { internalSections, organizationSections } from '@/components/layout/sidebar-links';
import { useLocation } from '@/hooks/use-location';
import { useOrganizations } from '@/hooks/use-organizations';

const maxOrganizations = 5;

export function SidebarSearch() {
  const { base, isInternal } = useLocation();
  const { organizations, organizationId } = useOrganizations();

  const sections = isInternal ? internalSections : organizationSections;
  const pages = sections.flatMap(({ items }) => items.map(({ title, url, icon }) => ({ title, path: `${base}${url}`, icon })));

  return (
    <SearchDialog pages={pages}>
      {(search, onOpen) => {
        const args = { search, organizationId };
        const matches = organizations?.filter(({ name }) => name.toLowerCase().includes(search.toLowerCase())).slice(0, maxOrganizations);

        return (
          <>
            <SearchResults
              noun="Prospect"
              title="Prospects"
              icon={ContactRoundIcon}
              query={api.people.browse}
              args={args}
              path={`${base}/prospects`}
              getName={getPersonName}
              getDetail={(person) => person.company}
              onOpen={onOpen}
            />
            <SearchResults
              noun="Company"
              title="Companies"
              icon={BuildingIcon}
              query={api.companies.browse}
              args={args}
              path={`${base}/companies`}
              getName={(company) => company.name}
              getDetail={(company) => company.website}
              onOpen={onOpen}
            />
            {isInternal && (
              <SearchResults
                noun="Client"
                title="Clients"
                icon={UsersIcon}
                query={api.clients.browse}
                args={{ search }}
                path={`${base}/clients`}
                getName={getPersonName}
                getDetail={(client) => client.email}
                onOpen={onOpen}
              />
            )}
            {isInternal && !!matches?.length && (
              <CommandGroup heading="Organizations">
                {matches.map(({ _id, name }) => (
                  <CommandItem
                    key={_id}
                    value={_id}
                    onSelect={() => onOpen(`${base}/organizations/${_id}`)}
                  >
                    <Building2Icon />
                    <span className="truncate">{name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            <SearchResults
              noun="Meeting"
              title="Meetings"
              icon={HeadsetIcon}
              query={api.meetings.browse}
              args={args}
              path={`${base}/meetings`}
              getName={(meeting) => meeting.name}
              getDetail={(meeting) => format(meeting.start, 'MMM dd, yyyy')}
              onOpen={onOpen}
            />
            <SearchResults
              noun="Post"
              title="Posts"
              icon={SendIcon}
              query={api.posts.browse}
              args={args}
              path={`${base}/posts`}
              getName={(post) => post.name}
              onOpen={onOpen}
            />
            <SearchResults
              noun="Document"
              title="Documents"
              icon={FileTextIcon}
              query={api.documents.browse}
              args={args}
              path={`${base}/documents`}
              getName={(document) => document.name}
              onOpen={onOpen}
            />
            <SearchResults
              noun="File"
              title="Multimedia"
              icon={ImageIcon}
              query={api.multimedia.browse}
              args={args}
              path={`${base}/multimedia`}
              getName={(file) => file.name}
              onOpen={onOpen}
            />
          </>
        );
      }}
    </SearchDialog>
  );
}
