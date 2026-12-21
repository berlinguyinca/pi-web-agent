// Modified by the berlinguyinca fork, 2026-12-20. AGPL-3.0-only.
import type { ExtensionAPI } from '@earendil-works/pi-coding-agent';
import { DEFAULT_BACKEND_CONFIG } from './backends/config.js';
import { DEFAULT_PRESENTATION_CONFIG } from './presentation/config.js';
import extension from './extension.js';

export function supervisedPolicy(env: NodeJS.ProcessEnv, interactive: boolean) {
  if (!interactive || env.PI_WEB_SUPERVISED !== '1' ||
      ['GITHUB_TOKEN', 'GH_TOKEN', 'SSH_AUTH_SOCK', 'GIT_ASKPASS', 'GH_ENTERPRISE_TOKEN', 'GITHUB_PAT', 'CI'].some(key => key in env)) {
    throw new Error('Web research requires an interactive supervised session without GitHub credentials.');
  }
  const lengthLimit: 'short' | 'medium' = env.PI_WEB_LENGTH === 'medium' ? 'medium' : 'short';
  return {
    effectiveBackends: DEFAULT_BACKEND_CONFIG,
    effectiveResults: { lengthLimit },
    effectiveConfig: DEFAULT_PRESENTATION_CONFIG
  };
}

export default function supervised(pi: ExtensionAPI) {
  extension(pi, supervisedPolicy(process.env, Boolean(process.stdin.isTTY && process.stdout.isTTY)));
}
