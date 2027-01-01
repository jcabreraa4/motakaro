'use client';

import { format } from 'date-fns';
import { BuildingIcon, ContactRoundIcon, FileTextIcon, HeadsetIcon, ImageIcon, SendIcon } from 'lucide-react';

import { api } from '@workspace/backend/_generated/api';
import { getPersonName } from '@workspace/crm/utils/people-data';
import { SearchDialog } from '@workspace/layout/components/search-dialog';
import { SearchResults } from '@workspace/layout/components/search-results';

import { sections } from '@/components/layout/sidebar-links';

const pages = sections.flatMap(({ items }) => items.map(({ title, url, icon }) => ({ title, path: url, icon })));

export function SidebarSearch() {
  return (
    <SearchDialog pages={pages}>
      {(search, onOpen) => (
        <>
          <SearchResults
            noun="Prospect"
            title="Prospects"
            icon={ContactRoundIcon}
            query={api.people.browse}
            args={{ search }}
            path="/prospects"
            getName={getPersonName}
            getDetail={(person) => person.company}
            onOpen={onOpen}
          />
          <SearchResults
            noun="Company"
            title="Companies"
            icon={BuildingIcon}
            query={api.companies.browse}
            args={{ search }}
            path="/companies"
            getName={(company) => company.name}
            getDetail={(company) => company.website}
            onOpen={onOpen}
          />
          <SearchResults
            noun="Meeting"
            title="Meetings"
            icon={HeadsetIcon}
            query={api.meetings.clientBrowse}
            args={{ search }}
            path="/meetings"
            getName={(meeting) => meeting.name}
            getDetail={(meeting) => format(meeting.start, 'MMM dd, yyyy')}
            onOpen={onOpen}
          />
          <SearchResults
            noun="Post"
            title="Posts"
            icon={SendIcon}
            query={api.posts.clientBrowse}
            args={{ search }}
            path="/posts"
            getName={(post) => post.name}
            onOpen={onOpen}
          />
          <SearchResults
            noun="Document"
            title="Documents"
            icon={FileTextIcon}
            query={api.documents.clientBrowse}
            args={{ search }}
            path="/documents"
            getName={(document) => document.name}
            onOpen={onOpen}
          />
          <SearchResults
            noun="File"
            title="Multimedia"
            icon={ImageIcon}
            query={api.multimedia.clientBrowse}
            args={{ search }}
            path="/multimedia"
            getName={(file) => file.name}
            onOpen={onOpen}
          />
        </>
      )}
    </SearchDialog>
  );
}
