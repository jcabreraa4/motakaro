import { defineConfig, devices } from '@playwright/test';

interface E2eOptions {
  port: number;
  path?: string; // Ready When It Opens
  agent?: { app: string; port: number }; // Started Too
}

export function createE2eConfig({ port, path = '/sign-in', agent }: E2eOptions) {
  process.loadEnvFile('.env.local');

  const server = { reuseExistingServer: true, timeout: 120_000 };
  const agentUrl = agent && `http://localhost:${agent.port}`;

  return defineConfig({
    testDir: 'e2e',
    workers: 1,
    timeout: 300_000, // Pages Compile the First Time
    expect: { timeout: 60_000 }, // Also What the Agent Thinks
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width: 1440, height: 900 },
      actionTimeout: 60_000,
      baseURL: `http://localhost:${port}`,
      trace: 'retain-on-failure',
      screenshot: 'only-on-failure'
    },
    webServer: [{ ...server, command: 'bun run dev', url: `http://localhost:${port}${path}`, env: agentUrl ? { NEXT_PUBLIC_EVE_URL: agentUrl } : {} }, ...(agent ? [{ ...server, command: 'bun run dev', cwd: `../${agent.app}`, url: `${agentUrl}/eve/v1/health` }] : [])]
  });
}
