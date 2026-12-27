export const DEFAULT_DATA_BASE_URL =
  'https://beksomega.github.io/layered-cinema';

/**
 * Validates an optional VITE_DATA_BASE_URL value.
 * - Returns `null` when unset or blank (meaning: use the default production URL).
 * - Returns the normalized URL (trimmed, no trailing slashes) when valid.
 * - Throws an Error when the value is malformed or does not use http(s).
 */
export function validateDataBaseUrl(rawUrl?: string): string | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(
      `Invalid VITE_DATA_BASE_URL "${rawUrl}": must be a valid http(s) URL.`,
    );
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(
      `Invalid VITE_DATA_BASE_URL "${rawUrl}": protocol must be http: or https: (got "${parsed.protocol}").`,
    );
  }

  return trimmed.replace(/\/+$/, '');
}

/**
 * Resolves the effective data base URL for runtime fetches.
 * Validates, trims trailing slashes, and falls back to DEFAULT_DATA_BASE_URL when unset.
 */
export function resolveDataBaseUrl(rawUrl?: string): string {
  return validateDataBaseUrl(rawUrl) ?? DEFAULT_DATA_BASE_URL;
}

/**
 * Derives a Chrome MV3 host_permissions match pattern for the given URL's origin.
 * Ports are omitted because Chrome MV3 host_permissions match patterns reject ports
 * (e.g. `http://localhost/*` matches all ports on localhost).
 */
export function getHostPermissionPattern(urlString: string): string {
  const parsed = new URL(urlString);
  return `${parsed.protocol}//${parsed.hostname}/*`;
}

/**
 * Builds the Chrome extension manifest dynamically for a Vite build.
 * Never mutates `baseManifest`. When `rawDataBaseUrl` is unset/empty, returns
 * a copy with the original `host_permissions` untouched. When a custom origin
 * is configured, validates the URL and appends its match pattern if not already present.
 */
export function buildManifest<T extends { host_permissions?: string[] }>(
  baseManifest: T,
  rawDataBaseUrl?: string,
): T {
  const basePermissions = [...(baseManifest.host_permissions ?? [])];
  const validatedUrl = validateDataBaseUrl(rawDataBaseUrl);

  if (!validatedUrl || validatedUrl === DEFAULT_DATA_BASE_URL) {
    return {
      ...baseManifest,
      host_permissions: basePermissions,
    };
  }

  const originPattern = getHostPermissionPattern(validatedUrl);

  return {
    ...baseManifest,
    host_permissions: [...new Set([...basePermissions, originPattern])],
  };
}
