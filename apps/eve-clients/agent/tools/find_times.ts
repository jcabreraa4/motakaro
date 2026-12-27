import { api } from '@workspace/backend/_generated/api';
import { findTimes } from '@workspace/records/tools/find-times';

import { workspace } from '@/agent/lib/records';

export default findTimes(workspace, (convex, args) => convex.action(api.meetings.clientSlots, args));
