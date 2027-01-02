import { createE2eConfig } from '@workspace/testing/e2e/config';

export default createE2eConfig({ port: 3002, agent: { app: 'eve-admins', port: 3004 } });
