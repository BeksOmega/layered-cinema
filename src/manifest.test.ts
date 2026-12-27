// @vitest-environment node
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { describe, expect, it } from 'vitest';
import { createManifest } from '../vite.config';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');

describe('extension manifest permissions', () => {
  it('injects dev-only tabs permission and background worker during serve', () => {
    const devManifest = createManifest('serve');
    expect(devManifest).toMatchObject({
      permissions: ['tabs'],
      background: {
        service_worker: 'src/background/index.ts',
        type: 'module',
      },
      host_permissions: ['https://beksomega.github.io/layered-cinema/*'],
      content_scripts: [
        expect.objectContaining({
          matches: ['https://www.youtube.com/*'],
        }),
      ],
    });
  });

  it('appends custom preview origin while keeping production manifest scoped during build', () => {
    const previewManifest = createManifest(
      'build',
      'https://pr-30.layered-cinema-data.pages.dev/',
    );
    expect(previewManifest).toMatchObject({
      host_permissions: [
        'https://beksomega.github.io/layered-cinema/*',
        'https://pr-30.layered-cinema-data.pages.dev/*',
      ],
      content_scripts: [
        expect.objectContaining({
          matches: ['https://www.youtube.com/*'],
        }),
      ],
    });
    expect('permissions' in previewManifest).toBe(false);
    expect('background' in previewManifest).toBe(false);
  });

  it('produces a scoped production dist/manifest.json without tabs or background', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'layered-cinema-manifest-'));

    try {
      await build({
        root: rootDir,
        configFile: join(rootDir, 'vite.config.ts'),
        logLevel: 'silent',
        build: {
          outDir,
          emptyOutDir: true,
        },
      });

      const builtManifest = JSON.parse(
        readFileSync(join(outDir, 'manifest.json'), 'utf-8'),
      );

      expect(builtManifest.permissions ?? []).not.toContain('tabs');
      expect(builtManifest.background).toBeUndefined();
      expect(builtManifest.host_permissions).toEqual([
        'https://beksomega.github.io/layered-cinema/*',
      ]);
      expect(builtManifest.content_scripts).toHaveLength(1);
      expect(builtManifest.content_scripts[0].matches).toEqual([
        'https://www.youtube.com/*',
      ]);

      if (builtManifest.web_accessible_resources) {
        for (const resource of builtManifest.web_accessible_resources) {
          expect(resource.matches).toEqual(['https://www.youtube.com/*']);
        }
      }
    } finally {
      rmSync(outDir, { recursive: true, force: true });
    }
  });
});
