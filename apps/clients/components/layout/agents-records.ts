import type { AgentsRecords } from '@workspace/agents/utils/agents-records';
import { DocumentsExcerpt } from '@workspace/documents/components/documents-excerpt';

import { DocumentsRecord } from '@/components/documents/documents-record';
import { MeetingsRecord } from '@/components/meetings/meetings-record';
import { MultimediaRecord } from '@/components/multimedia/multimedia-record';
import { NotificationsRecord } from '@/components/notifications/notifications-record';
import { TasksRecord } from '@/components/tasks/tasks-record';

export const records: AgentsRecords = {
  sections: {
    meetings: MeetingsRecord,
    tasks: TasksRecord,
    documents: DocumentsRecord,
    multimedia: MultimediaRecord,
    notifications: NotificationsRecord
  },
  names: {},
  Excerpt: DocumentsExcerpt
};
