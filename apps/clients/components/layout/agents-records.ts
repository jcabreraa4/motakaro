import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import type { ClientSection } from '@workspace/backend/utils/sections';
import { AnalyticsRecord } from '@workspace/crm/components/analytics-record';
import { CompaniesName } from '@workspace/crm/components/companies-name';
import { CompaniesRecord } from '@workspace/crm/components/companies-record';
import { PeopleRecord } from '@workspace/crm/components/people-record';
import { DocumentsExcerpt } from '@workspace/documents/components/documents-excerpt';
import { AccountsRecord } from '@workspace/publishing/components/accounts-record';

import { DocumentsRecord } from '@/components/documents/documents-record';
import { MeetingsRecord } from '@/components/meetings/meetings-record';
import { MultimediaRecord } from '@/components/multimedia/multimedia-record';
import { NotificationsRecord } from '@/components/notifications/notifications-record';
import { PostsRecord } from '@/components/posts/posts-record';
import { TasksRecord } from '@/components/tasks/tasks-record';

export const records: AgentsRecords = {
  sections: {
    meetings: MeetingsRecord,
    tasks: TasksRecord,
    documents: DocumentsRecord,
    multimedia: MultimediaRecord,
    posts: PostsRecord,
    accounts: AccountsRecord,
    people: PeopleRecord,
    companies: CompaniesRecord,
    notifications: NotificationsRecord
  } satisfies Record<ClientSection, AgentsRecords['sections'][string]>,
  names: {},
  fieldNames: { companies: CompaniesName },
  Analytics: AnalyticsRecord,
  Excerpt: DocumentsExcerpt
};
