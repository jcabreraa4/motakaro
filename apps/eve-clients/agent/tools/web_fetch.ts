import { fetchPage } from '@workspace/records/tools/web-fetch';

import { env } from '@/env';

export default fetchPage(env.FIRECRAWL_API_KEY);
