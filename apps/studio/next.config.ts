import type { NextConfig } from 'next';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Teams publish their components as @garage-teams/<team> packages. They are TypeScript source, so Next compiles them.
const scope = fileURLToPath(new URL('../../node_modules/@garage-teams', import.meta.url));
const teamPackages = existsSync(scope) ? readdirSync(scope).filter((n) => !n.startsWith('.')).map((n) => `@garage-teams/${n}`) : [];

const config: NextConfig = {
  // Live updates at 127.0.0.1 are blocked in development unless this says they are fine.
  allowedDevOrigins: ['127.0.0.1'],
  turbopack: { root: fileURLToPath(new URL('../..', import.meta.url)) },
  outputFileTracingRoot: fileURLToPath(new URL('../..', import.meta.url)),
  transpilePackages: teamPackages,
  poweredByHeader: false,
};
export default config;
