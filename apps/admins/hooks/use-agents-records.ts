import dynamic from 'next/dynamic';

import { useQuery } from 'convex/react';

import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import { api } from '@workspace/backend/_generated/api';
import type { AdminSection } from '@workspace/backend/utils/sections';
import { AnalyticsRecord } from '@workspace/crm/components/analytics-record';
import { CompaniesName } from '@workspace/crm/components/companies-name';
import { CompaniesRecord } from '@workspace/crm/components/companies-record';
import { PeopleName } from '@workspace/crm/components/people-name';
import { PeopleRecord } from '@workspace/crm/components/people-record';
import { DocumentsExcerpt } from '@workspace/documents/components/documents-excerpt';
import { AccountsName } from '@workspace/publishing/components/accounts-name';
import { AccountsRecord } from '@workspace/publishing/components/accounts-record';

import { AdminsRecord } from '@/components/admins/admins-record';
import { ClientsName } from '@/components/clients/clients-name';
import { ClientsRecord } from '@/components/clients/clients-record';
import { ConversationsRecord } from '@/components/conversations/conversations-record';
import { DocumentsRecord } from '@/components/documents/documents-record';
import { InvitationsRecord } from '@/components/invitations/invitations-record';
import { InvoicesRecord } from '@/components/invoices/invoices-record';
import { MeetingsRecord } from '@/components/meetings/meetings-record';
import { MultimediaName } from '@/components/multimedia/multimedia-name';
import { MultimediaRecord } from '@/components/multimedia/multimedia-record';
import { NotificationsRecord } from '@/components/notifications/notifications-record';
import { OrganizationsRecord } from '@/components/organizations/organizations-record';
import { PostsApproval } from '@/components/posts/posts-approval';
import { PostsRecord } from '@/components/posts/posts-record';
import { ResourcesRecord } from '@/components/resources/resources-record';
import { TasksRecord } from '@/components/tasks/tasks-record';
import { useOrganizations } from '@/hooks/use-organizations';

// Loaded When a Video Is Asked
const VideosApproval = dynamic(() => import('@/components/videos/videos-approval').then(({ VideosApproval }) => VideosApproval), { ssr: false });

const sections = {
  meetings: MeetingsRecord,
  tasks: TasksRecord,
  documents: DocumentsRecord,
  multimedia: MultimediaRecord,
  posts: PostsRecord,
  accounts: AccountsRecord,
  resources: ResourcesRecord,
  clients: ClientsRecord,
  organizations: OrganizationsRecord,
  people: PeopleRecord,
  companies: CompaniesRecord,
  invitations: InvitationsRecord,
  invoices: InvoicesRecord,
  conversations: ConversationsRecord,
  notifications: NotificationsRecord,
  admins: AdminsRecord
} satisfies Record<AdminSection, AgentsRecords['sections'][string]>;

export function useAgentsRecords(isLoaded: boolean): AgentsRecords {
  const { organizations } = useOrganizations();
  const admins = useQuery(api.admins.list, isLoaded ? {} : 'skip');

  const adminNames = (admins ?? []).map(({ _id, name, surname }) => [_id, `${name} ${surname}`.trim()]);
  const organizationNames = (organizations ?? []).map(({ _id, name }) => [_id, name]);
  return { sections, previews: { posts: PostsApproval }, toolPreviews: { create_video: VideosApproval }, Analytics: AnalyticsRecord, Excerpt: DocumentsExcerpt, fieldNames: { clientId: ClientsName, companies: CompaniesName, personId: PeopleName, accountIds: AccountsName, fileIds: MultimediaName }, names: Object.fromEntries([...adminNames, ...organizationNames]) };
}
