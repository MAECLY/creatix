import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  apps: [] as Array<{ name: string; options: unknown }>,
  initializeApp: vi.fn(),
  cert: vi.fn((input: unknown) => ({ kind: 'cert', input })),
  getAuth: vi.fn((app: unknown) => ({ kind: 'auth', app })),
  fromJSON: vi.fn(),
  getVercelOidcToken: vi.fn(async () => 'vercel-oidc-jwt'),
  getFirestore: vi.fn((app: unknown) => ({ kind: 'firestore', app, settings: vi.fn() })),
  firestoreCtor: vi.fn(),
}));

vi.mock('firebase-admin/app', () => ({
  getApps: () => mocks.apps,
  initializeApp: mocks.initializeApp,
  cert: mocks.cert,
}));
vi.mock('firebase-admin/auth', () => ({ getAuth: mocks.getAuth }));
vi.mock('firebase-admin/firestore', () => ({
  getFirestore: mocks.getFirestore,
  Firestore: class {
    constructor(public options: unknown) {
      mocks.firestoreCtor(options);
    }
  },
}));
vi.mock('google-auth-library', () => ({ ExternalAccountClient: { fromJSON: mocks.fromJSON } }));
vi.mock('@vercel/oidc', () => ({ getVercelOidcToken: mocks.getVercelOidcToken }));

import {
  AdminNotConfiguredError,
  createWifClient,
  credentialFromAuthClient,
  getAdminApp,
  getAdminAuth,
  isAdminConfigured,
  resolveCredentialMode,
  wifAudience,
} from '@/server/firebase/admin';

const WIF = {
  GCP_PROJECT_NUMBER: '785289769648',
  GCP_WORKLOAD_IDENTITY_POOL_ID: 'vercel',
  GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: 'vercel',
  GCP_SERVICE_ACCOUNT_EMAIL: 'creatix-vercel@youtube-analytics-profile.iam.gserviceaccount.com',
};

beforeEach(() => {
  mocks.apps.length = 0;
  mocks.initializeApp.mockReset().mockImplementation((options: unknown, name: string) => {
    const app = { name, options };
    mocks.apps.push(app);
    return app;
  });
  mocks.fromJSON.mockReset().mockImplementation((options: unknown) => ({
    options,
    credentials: {},
    getAccessToken: vi.fn(),
  }));
});

describe('resolveCredentialMode', () => {
  it('prefers the emulator over everything else', () => {
    expect(
      resolveCredentialMode({ FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', VERCEL: '1', ...WIF, FIREBASE_CLIENT_EMAIL: 'a', FIREBASE_PRIVATE_KEY: 'b' }),
    ).toBe('emulator');
  });

  it('uses WIF on Vercel when the four GCP_* vars are set', () => {
    expect(resolveCredentialMode({ VERCEL: '1', ...WIF })).toBe('wif');
    expect(resolveCredentialMode({ VERCEL_OIDC_TOKEN: 'jwt', ...WIF })).toBe('wif');
  });

  it('does not use WIF off Vercel or with incomplete config', () => {
    expect(resolveCredentialMode({ ...WIF })).toBeNull();
    expect(resolveCredentialMode({ VERCEL: '1', ...WIF, GCP_SERVICE_ACCOUNT_EMAIL: '' })).toBeNull();
  });

  it('falls back to a service account key', () => {
    expect(resolveCredentialMode({ FIREBASE_CLIENT_EMAIL: 'sa@x', FIREBASE_PRIVATE_KEY: 'key' })).toBe('service-account');
    expect(resolveCredentialMode({ VERCEL: '1', FIREBASE_CLIENT_EMAIL: 'sa@x', FIREBASE_PRIVATE_KEY: 'key' })).toBe('service-account');
  });

  it('returns null without any source', () => {
    expect(resolveCredentialMode({})).toBeNull();
    expect(isAdminConfigured({})).toBe(false);
  });
});

describe('getAdminApp', () => {
  it('initializes the emulator app with the project id only', () => {
    const env = { FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099', FIREBASE_PROJECT_ID: 'demo-creatix' };
    getAdminApp(env);
    expect(mocks.initializeApp).toHaveBeenCalledWith({ projectId: 'demo-creatix' }, 'creatix-admin');
  });

  it('initializes once and reuses the app', () => {
    const env = { FIREBASE_AUTH_EMULATOR_HOST: 'x', FIREBASE_PROJECT_ID: 'demo-creatix' };
    const first = getAdminApp(env);
    const second = getAdminApp(env);
    expect(second).toBe(first);
    expect(mocks.initializeApp).toHaveBeenCalledTimes(1);
    expect(getAdminAuth(env)).toEqual({ kind: 'auth', app: first });
  });

  it('builds a WIF credential on Vercel', async () => {
    getAdminApp({ VERCEL: '1', FIREBASE_PROJECT_ID: 'youtube-analytics-profile', ...WIF });
    const [options] = mocks.initializeApp.mock.calls[0] as [{ projectId: string; credential: { getAccessToken: unknown } }];
    expect(options.projectId).toBe('youtube-analytics-profile');
    expect(typeof options.credential.getAccessToken).toBe('function');
    expect(mocks.fromJSON).toHaveBeenCalledTimes(1);
    expect(mocks.cert).not.toHaveBeenCalled();
  });

  it('builds a cert credential from the service account env, unescaping \\n', () => {
    getAdminApp({ FIREBASE_PROJECT_ID: 'p', FIREBASE_CLIENT_EMAIL: 'sa@p.iam', FIREBASE_PRIVATE_KEY: 'line1\\nline2' });
    expect(mocks.cert).toHaveBeenCalledWith({ projectId: 'p', clientEmail: 'sa@p.iam', privateKey: 'line1\nline2' });
  });

  it('throws AdminNotConfiguredError without a source or project id', () => {
    expect(() => getAdminApp({})).toThrow(AdminNotConfiguredError);
    expect(() => getAdminApp({ FIREBASE_AUTH_EMULATOR_HOST: 'x' })).toThrow(/FIREBASE_PROJECT_ID/);
    expect(mocks.initializeApp).not.toHaveBeenCalled();
  });
});

describe('WIF client', () => {
  const config = {
    projectNumber: WIF.GCP_PROJECT_NUMBER,
    poolId: 'vercel',
    providerId: 'vercel',
    serviceAccountEmail: WIF.GCP_SERVICE_ACCOUNT_EMAIL,
  };

  it('targets the workload identity provider and impersonates the service account', async () => {
    createWifClient(config);
    const options = mocks.fromJSON.mock.calls[0][0];
    expect(options).toMatchObject({
      type: 'external_account',
      audience: '//iam.googleapis.com/projects/785289769648/locations/global/workloadIdentityPools/vercel/providers/vercel',
      subject_token_type: 'urn:ietf:params:oauth:token-type:jwt',
      token_url: 'https://sts.googleapis.com/v1/token',
      service_account_impersonation_url:
        'https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/creatix-vercel@youtube-analytics-profile.iam.gserviceaccount.com:generateAccessToken',
    });
    await expect(options.subject_token_supplier.getSubjectToken()).resolves.toBe('vercel-oidc-jwt');
    expect(mocks.getVercelOidcToken).toHaveBeenCalled();
    expect(wifAudience(config)).toBe(options.audience);
  });

  it('wraps the client as a firebase-admin credential with expires_in', async () => {
    const client = {
      credentials: { expiry_date: 1_000_000 + 3_000_000 },
      getAccessToken: vi.fn(async () => ({ token: 'ya29.token' })),
    };
    const credential = credentialFromAuthClient(client as never, () => 1_000_000);
    await expect(credential.getAccessToken()).resolves.toEqual({ access_token: 'ya29.token', expires_in: 3000 });
  });

  it('rejects when the exchange yields no token', async () => {
    const client = { credentials: {}, getAccessToken: vi.fn(async () => ({ token: null })) };
    await expect(credentialFromAuthClient(client as never).getAccessToken()).rejects.toThrow(/no access token/);
  });
});

describe('getAdminFirestore', () => {
  it('builds the Firestore client with the WIF client as authClient (getFirestore rejects custom credentials)', async () => {
    vi.resetModules();
    const admin = await import('@/server/firebase/admin');
    admin.getAdminFirestore({ VERCEL: '1', FIREBASE_PROJECT_ID: 'youtube-analytics-profile', ...WIF });
    expect(mocks.firestoreCtor).toHaveBeenCalledWith(
      expect.objectContaining({ projectId: 'youtube-analytics-profile', ignoreUndefinedProperties: true, authClient: expect.anything() }),
    );
    expect(mocks.getFirestore).not.toHaveBeenCalled();
  });

  it('uses getFirestore(app) with the emulator', async () => {
    vi.resetModules();
    mocks.firestoreCtor.mockClear();
    const admin = await import('@/server/firebase/admin');
    const db = admin.getAdminFirestore({ FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080', FIREBASE_PROJECT_ID: 'demo-creatix' });
    expect(mocks.getFirestore).toHaveBeenCalled();
    expect(mocks.firestoreCtor).not.toHaveBeenCalled();
    // Memoized.
    expect(admin.getAdminFirestore()).toBe(db);
  });
});
