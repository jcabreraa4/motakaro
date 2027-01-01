import { openPage } from '@workspace/records/tools/open-page';

import { workspace } from '@/agent/lib/records';

export default openPage(workspace, {
  sections: { overview: null, todolist: null, meetings: 'meetings', multimedia: 'multimedia', documents: 'documents', posts: 'posts', calendar: null, accounts: null, prospects: 'people', companies: 'companies', analytics: null, notifications: 'notifications' }
});
