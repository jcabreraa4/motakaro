import { openPage } from '@workspace/records/tools/open-page';

import { workspace } from '@/agent/lib/records';

export default openPage(workspace, {
  sections: { overview: null, analytics: null, todolist: null, meetings: 'meetings', multimedia: 'multimedia', documents: 'documents', posts: 'posts', calendar: null, accounts: null, people: 'people', companies: 'companies', notifications: 'notifications' }
});
