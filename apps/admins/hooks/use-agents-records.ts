import { useQuery } from 'convex/react';

import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import { api } from '@workspace/backend/_generated/api';

import { AdminsRecord } from '@/components/admins/admins-record';
import { ClientsRecord } from '@/components/clients/clients-record';
import { ConversationsRecord } from '@/components/conversations/conversations-record';
import { DocumentsExcerpt } from '@/components/documents/documents-excerpt';
import { DocumentsRecord } from '@/components/documents/documents-record';
import { InvitationsRecord } from '@/components/invitations/invitations-record';
import { InvoicesRecord } from '@/components/invoices/invoices-record';
import { MeetingsRecord } from '@/components/meetings/meetings-record';
import { MultimediaRecord } from '@/components/multimedia/multimedia-record';
import { NotificationsRecord } from '@/components/notifications/notifications-record';
import { OrganizationsRecord } from '@/components/organizations/organizations-record';
import { ResourcesRecord } from '@/components/resources/resources-record';
import { TasksRecord } from '@/components/tasks/tasks-record';
import { useOrganizations } from '@/hooks/use-organizations';

const sections: AgentsRecords['sections'] = {
  meetings: MeetingsRecord,
  tasks: TasksRecord,
  documents: DocumentsRecord,
  multimedia: MultimediaRecord,
  resources: ResourcesRecord,
  clients: ClientsRecord,
  organizations: OrganizationsRecord,
  invitations: InvitationsRecord,
  invoices: InvoicesRecord,
  conversations: ConversationsRecord,
  notifications: NotificationsRecord,
  admins: AdminsRecord
};

export function useAgentsRecords(isLoaded: boolean): AgentsRecords {
  const { organizations } = useOrganizations();
  const admins = useQuery(api.admins.list, isLoaded ? {} : 'skip');
  const clients = useQuery(api.clients.list, isLoaded ? {} : 'skip');

  const people = [...(admins ?? []), ...(clients ?? [])].map(({ _id, name, surname }) => [_id, `${name} ${surname}`.trim()]);
  const companies = (organizations ?? []).map(({ _id, name }) => [_id, name]);
  return { sections, Excerpt: DocumentsExcerpt, names: Object.fromEntries([...people, ...companies]) };
}
