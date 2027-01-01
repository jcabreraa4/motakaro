import { showAnalytics } from '@workspace/records/tools/show-analytics';
import { recordId } from '@workspace/records/utils/fields';

import { workspace } from '@/agent/lib/records';

export default showAnalytics(workspace, {
  organizationId: recordId('organizations').nullable().describe('Null for the prospects of Motakaro')
});
