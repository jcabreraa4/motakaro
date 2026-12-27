import { writeText } from '@workspace/records/tools/write-text';

import { workspace } from '@/agent/lib/records';

export default writeText(workspace, ['documents', 'resources']);
