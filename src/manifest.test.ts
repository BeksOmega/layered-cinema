// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createManifest } from '../vite.config';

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

  it('omits the tabs permission and background worker during build', () => {
    const prodManifest = createManifest('build');
    expect(prodManifest).not.toHaveProperty('permissions');
    expect(prodManifest).not.toHaveProperty('background');
    expect(prodManifest).toMatchObject({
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
    expect(previewManifest).not.toHaveProperty('permissions');
    expect(previewManifest).not.toHaveProperty('background');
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
  });
});
