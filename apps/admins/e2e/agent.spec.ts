import { approveHiddenThread, sendFile } from '@workspace/testing/e2e/agent';

import { test } from '@/e2e/test';

test('says when a hidden thread needs an approval, and deletes only after it', approveHiddenThread);

test('keeps the files of the person on their side', sendFile);
