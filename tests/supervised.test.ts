import { expect, test } from 'vitest';
import { supervisedPolicy } from '../src/supervised.js';
import { resolveGithubToken } from '../src/repo/repo-auth.js';

test('requires an interactive operator and explicit opt-in', () => {
  expect(() => supervisedPolicy({}, true)).toThrow();
  expect(() => supervisedPolicy({ PI_WEB_SUPERVISED: '1' }, false)).toThrow();
  for (const key of ['GITHUB_TOKEN', 'GH_TOKEN', 'SSH_AUTH_SOCK', 'CI']) {
    expect(() => supervisedPolicy({ PI_WEB_SUPERVISED: '1', [key]: 'set' }, true)).toThrow();
  }
});

test('limits result length and uses keyless search', () => {
  for (const [requested, expected] of [['medium', 'medium'], ['short', 'short'], ['standard', 'short']]) {
    const policy = supervisedPolicy({ PI_WEB_SUPERVISED: '1', PI_WEB_LENGTH: requested }, true);
    expect(policy.effectiveResults.lengthLimit).toBe(expected);
    expect(policy.effectiveBackends.search).toEqual({ provider: 'duckduckgo' });
  }
});

test('even a late environment change cannot supply a GitHub token', async () => {
  expect(await resolveGithubToken({ env: { PI_WEB_SUPERVISED: '1', GITHUB_TOKEN: 'set' } })).toEqual({ source: 'none' });
});

import { approvalText, requireApproval } from '../src/approval.js';

test('blocks hidden characters, oversized requests and non-interactive approval', () => {
  const req = { query: 'public', more: { url: 'https://example.org' } };
  expect(approvalText(req, true, true)).toBe(JSON.stringify(req));
  expect(() => approvalText(req, false, true)).toThrow();
  expect(() => approvalText(req, true, false)).toThrow();
  for (const query of ['x'.repeat(4097), 'abc\u202Edef', 'x\u009b', 'x\u200b', 'x\u{e0061}']) {
    expect(() => approvalText({ query }, true, true)).toThrow();
  }
});

test('cancellation wins even after the operator approved', () => {
  const control = new AbortController();
  expect(() => requireApproval(false, control.signal)).toThrow();
  requireApproval(true, control.signal);
  control.abort();
  expect(() => requireApproval(true, control.signal)).toThrow();
  expect(() => approvalText({ query: 'test' }, true, true, control.signal)).toThrow();
});
