export interface KVNamespaceLike {
  get: (key: string) => Promise<string | null>;
  put: (
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ) => Promise<void>;
}

export interface WorkerEnv {
  TURNSTILE_SECRET_KEY: string;
  GITHUB_APP_ID: string;
  GITHUB_APP_PRIVATE_KEY: string;
  GITHUB_INSTALLATION_ID: string;
  GITHUB_OWNER?: string;
  GITHUB_REPO?: string;
  GITHUB_BASE_BRANCH?: string;
  ALLOWED_ORIGIN?: string;
  RATE_LIMIT_MAX?: string;
  RATE_LIMIT_WINDOW_SECONDS?: string;
  RATE_LIMIT_KV?: KVNamespaceLike;
}

export interface SubmitRequestBody {
  slug?: unknown;
  film?: unknown;
  summary?: unknown;
  turnstileToken?: unknown;
}

export interface CreatePrResult {
  noOp?: boolean;
  prUrl?: string;
  prNumber?: number;
  branch?: string;
  path: string;
}
