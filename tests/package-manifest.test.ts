import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const packageJsonPath = path.join(process.cwd(), 'package.json');
const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8')) as Record<string, any>;

describe('package manifest', () => {
  it('prevents accidental publication under the upstream npm scope', () => {
    expect(packageJson.private).toBe(true);
    expect(packageJson.name).toBe('@demigodmode/pi-web-agent');
    expect(packageJson.keywords).toContain('pi-package');
    expect(packageJson.publishConfig).toBeUndefined();
  });

  it('points pi to the packaged runtime entrypoint', () => {
    expect(packageJson.pi).toEqual({
      extensions: ['./dist/supervised.js']
    });
  });

  it('declares typebox as a host-provided peer dependency', () => {
    expect(packageJson.peerDependencies?.['typebox']).toBe('*');
    expect(packageJson.dependencies?.['typebox']).toBeUndefined();
    expect(packageJson.dependencies?.['@sinclair/typebox']).toBeUndefined();
    expect(packageJson.peerDependencies?.['@sinclair/typebox']).toBeUndefined();
  });

  it('uses Playwright with managed browser support instead of playwright-core', () => {
    expect(packageJson.dependencies).toHaveProperty('playwright');
    expect(packageJson.dependencies?.['playwright-core']).toBeUndefined();
  });

  it('declares the migrated pi package scope only', () => {
    expect(packageJson.peerDependencies).toMatchObject({
      '@earendil-works/pi-coding-agent': '*',
      '@earendil-works/pi-tui': '*'
    });
    expect(packageJson.peerDependencies?.['@mariozechner/pi-coding-agent']).toBeUndefined();
    expect(packageJson.peerDependencies?.['@mariozechner/pi-tui']).toBeUndefined();
    expect(packageJson.peerDependenciesMeta).toBeUndefined();
  });

  it('declares a clean package surface', () => {
    expect(packageJson.main).toBe('./dist/supervised.js');
    expect(packageJson.types).toBe('./dist/supervised.d.ts');
    expect(packageJson.exports).toEqual({
      '.': {
        types: './dist/supervised.d.ts',
        import: './dist/supervised.js'
      }
    });
    expect(packageJson.files).toEqual([
      'dist',
      'scripts/patch-jiti-compat.mjs',
      'README.md',
      'CHANGELOG.md'
    ]);
  });
});
