import { describe, expect, it } from 'vitest';
import {
  buildManifest,
  DEFAULT_DATA_BASE_URL,
  getHostPermissionPattern,
  resolveDataBaseUrl,
  validateDataBaseUrl,
} from './dataConfig';

describe('resolveDataBaseUrl', () => {
  it('falls back to production URL when unset or empty', () => {
    expect(resolveDataBaseUrl(undefined)).toBe(DEFAULT_DATA_BASE_URL);
    expect(resolveDataBaseUrl('')).toBe(DEFAULT_DATA_BASE_URL);
    expect(resolveDataBaseUrl('   ')).toBe(DEFAULT_DATA_BASE_URL);
  });

  it('trims whitespace and trailing slashes', () => {
    expect(
      resolveDataBaseUrl('  https://pr-22.layered-cinema-data.pages.dev///  '),
    ).toBe('https://pr-22.layered-cinema-data.pages.dev');
  });

  it('preserves path segments without trailing slash', () => {
    expect(resolveDataBaseUrl('https://example.com/custom/data/')).toBe(
      'https://example.com/custom/data',
    );
  });
});

describe('validateDataBaseUrl', () => {
  it('returns null when unset or blank', () => {
    expect(validateDataBaseUrl(undefined)).toBeNull();
    expect(validateDataBaseUrl('')).toBeNull();
    expect(validateDataBaseUrl('   ')).toBeNull();
  });

  it('validates and normalizes http and https URLs', () => {
    expect(
      validateDataBaseUrl('https://pr-22.layered-cinema-data.pages.dev/'),
    ).toBe('https://pr-22.layered-cinema-data.pages.dev');
    expect(validateDataBaseUrl('http://localhost:8080/data/')).toBe(
      'http://localhost:8080/data',
    );
  });

  it('throws on malformed URLs', () => {
    expect(() => validateDataBaseUrl('not-a-url')).toThrow(
      /Invalid VITE_DATA_BASE_URL/,
    );
    expect(() => validateDataBaseUrl('://missing-scheme')).toThrow(
      /Invalid VITE_DATA_BASE_URL/,
    );
  });

  it('throws on unsupported protocols', () => {
    expect(() => validateDataBaseUrl('ftp://example.com/data')).toThrow(
      /protocol must be http: or https:/,
    );
    expect(() => validateDataBaseUrl('javascript:alert(1)')).toThrow(
      /protocol must be http: or https:/,
    );
  });
});

describe('getHostPermissionPattern', () => {
  it('returns scheme + hostname + wildcard path', () => {
    expect(
      getHostPermissionPattern(
        'https://pr-22.layered-cinema-data.pages.dev/sub/path',
      ),
    ).toBe('https://pr-22.layered-cinema-data.pages.dev/*');
  });

  it('omits port numbers for Chrome MV3 match pattern compatibility', () => {
    expect(getHostPermissionPattern('http://localhost:8080/data')).toBe(
      'http://localhost/*',
    );
  });
});

describe('buildManifest', () => {
  const baseManifest = {
    manifest_version: 3,
    name: 'Layered Cinema',
    host_permissions: ['https://beksomega.github.io/*'],
  };

  it('keeps only production host_permissions when VITE_DATA_BASE_URL is unset', () => {
    const result = buildManifest(baseManifest, undefined);
    expect(result.host_permissions).toEqual(['https://beksomega.github.io/*']);
    expect(result).not.toBe(baseManifest);
  });

  it('adds custom preview origin to host_permissions without mutating base manifest', () => {
    const result = buildManifest(
      baseManifest,
      'https://pr-22.layered-cinema-data.pages.dev/',
    );
    expect(result.host_permissions).toEqual([
      'https://beksomega.github.io/*',
      'https://pr-22.layered-cinema-data.pages.dev/*',
    ]);
    expect(baseManifest.host_permissions).toEqual([
      'https://beksomega.github.io/*',
    ]);
  });

  it('does not duplicate host_permissions when production origin is explicitly passed', () => {
    const result = buildManifest(
      baseManifest,
      'https://beksomega.github.io/layered-cinema',
    );
    expect(result.host_permissions).toEqual(['https://beksomega.github.io/*']);
  });

  it('throws when VITE_DATA_BASE_URL is malformed', () => {
    expect(() => buildManifest(baseManifest, 'not-a-valid-url')).toThrow(
      /Invalid VITE_DATA_BASE_URL/,
    );
  });

  it('preserves path-scoped production host_permissions without widening to origin wildcard', () => {
    const scopedManifest = {
      manifest_version: 3,
      name: 'Layered Cinema',
      host_permissions: ['https://beksomega.github.io/layered-cinema/*'],
    };

    expect(buildManifest(scopedManifest, undefined).host_permissions).toEqual([
      'https://beksomega.github.io/layered-cinema/*',
    ]);
    expect(
      buildManifest(
        scopedManifest,
        'https://beksomega.github.io/layered-cinema/',
      ).host_permissions,
    ).toEqual(['https://beksomega.github.io/layered-cinema/*']);
    expect(
      buildManifest(
        scopedManifest,
        'https://pr-22.layered-cinema-data.pages.dev/',
      ).host_permissions,
    ).toEqual([
      'https://beksomega.github.io/layered-cinema/*',
      'https://pr-22.layered-cinema-data.pages.dev/*',
    ]);
  });
});
