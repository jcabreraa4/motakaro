import { createE2eConfig } from '@workspace/testing/e2e/config';

export default createE2eConfig({ port: 3001, agent: { app: 'eve-clients', port: 3003 } });
