import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isFirestoreConfigured } from '@/server/firebase/env';

beforeEach(() => {
  vi.resetModules();
});

const WIF = {
  VERCEL: '1',
  GCP_PROJECT_NUMBER: '1',
  GCP_WORKLOAD_IDENTITY_POOL_ID: 'vercel',
  GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: 'vercel',
  GCP_SERVICE_ACCOUNT_EMAIL: 'sa@example.iam.gserviceaccount.com',
};

describe('isFirestoreConfigured', () => {
  it('needs a project id', () => {
    expect(isFirestoreConfigured({ FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' })).toBe(false);
  });

  it('is true for the Firestore emulator, WIF on Vercel or a service account key', () => {
    expect(isFirestoreConfigured({ FIREBASE_PROJECT_ID: 'p', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' })).toBe(true);
    expect(isFirestoreConfigured({ FIREBASE_PROJECT_ID: 'p', ...WIF })).toBe(true);
    expect(isFirestoreConfigured({ FIREBASE_PROJECT_ID: 'p', FIREBASE_CLIENT_EMAIL: 'a', FIREBASE_PRIVATE_KEY: 'b' })).toBe(true);
  });

  it('is false with only the Auth emulator or no credentials', () => {
    expect(isFirestoreConfigured({ FIREBASE_PROJECT_ID: 'p', FIREBASE_AUTH_EMULATOR_HOST: '127.0.0.1:9099' })).toBe(false);
    expect(isFirestoreConfigured({ FIREBASE_PROJECT_ID: 'p' })).toBe(false);
    // WIF variables without the Vercel runtime are not enough.
    expect(isFirestoreConfigured({ FIREBASE_PROJECT_ID: 'p', ...WIF, VERCEL: undefined })).toBe(false);
  });
});

describe('resolveDataBackend', () => {
  it('honours DATA_BACKEND, then picks Firestore when configured, else memory', async () => {
    const { resolveDataBackend } = await import('@/server/data');
    expect(resolveDataBackend({ DATA_BACKEND: 'memory', FIREBASE_PROJECT_ID: 'p', FIRESTORE_EMULATOR_HOST: 'h' })).toBe('memory');
    expect(resolveDataBackend({ DATA_BACKEND: 'firestore' })).toBe('firestore');
    expect(resolveDataBackend({ FIREBASE_PROJECT_ID: 'p', FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080' })).toBe('firestore');
    expect(resolveDataBackend({ FIREBASE_PROJECT_ID: 'p', ...WIF })).toBe('firestore');
    expect(resolveDataBackend({ FIREBASE_PROJECT_ID: 'p', FIREBASE_AUTH_EMULATOR_HOST: 'h' })).toBe('memory');
    expect(resolveDataBackend({})).toBe('memory');
    expect(resolveDataBackend({ DATA_BACKEND: 'nonsense' })).toBe('memory');
  });
});

describe('memory fallback on Vercel', () => {
  it('flags an implicit memory backend on Vercel only', async () => {
    const { isImplicitMemoryOnVercel } = await import('@/server/data');
    expect(isImplicitMemoryOnVercel('memory', { VERCEL: '1' })).toBe(true);
    expect(isImplicitMemoryOnVercel('memory', { VERCEL: '1', DATA_BACKEND: 'memory' })).toBe(false);
    expect(isImplicitMemoryOnVercel('firestore', { VERCEL: '1' })).toBe(false);
    expect(isImplicitMemoryOnVercel('memory', {})).toBe(false);
  });

  it('fails closed and logs once when Firestore is not configured on Vercel', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('DATA_BACKEND', '');
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const data = await import('@/server/data');
      await expect(data.usage.checkAndIncrement({ kind: 'global', id: 'resend' }, 90, 'email')).rejects.toBeInstanceOf(
        data.DataBackendMisconfiguredError,
      );
      await expect(data.history.list('u1')).rejects.toBeInstanceOf(data.DataBackendMisconfiguredError);
      expect(data.getDataBackend()).toBeNull();
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0][0]).toContain('Firestore is not configured on Vercel');

      // An explicit opt-in keeps the memory stores available.
      vi.stubEnv('DATA_BACKEND', 'memory');
      expect((await data.usage.checkAndIncrement({ kind: 'global', id: 'resend' }, 90, 'email')).allowed).toBe(true);
      expect(data.getDataBackend()).toBe('memory');
    } finally {
      vi.unstubAllEnvs();
      error.mockRestore();
    }
  });
});

describe('data seam delegates', () => {
  it('use the memory stores in unit tests and pick the backend lazily', async () => {
    const data = await import('@/server/data');
    expect(data.getDataBackend()).toBeNull();
    await data.usage.checkAndIncrement({ kind: 'ip', id: '1.1.1.1' }, 1);
    expect(data.getDataBackend()).toBe('memory');
    expect((await data.usage.checkAndIncrement({ kind: 'ip', id: '1.1.1.1' }, 1)).allowed).toBe(false);
  });

  it('forward every call to injected stores', async () => {
    const data = await import('@/server/data');
    const stores = data.createMemoryStores();
    const upsert = vi.spyOn(stores.history, 'upsert');
    const deleteUserData = vi.spyOn(stores.account, 'deleteUserData');
    data.__setDataStores(stores);

    await data.history.upsert('u1', { channel_id: 'A', channel_title: 'A', search_url: 'u' });
    expect(upsert).toHaveBeenCalledWith('u1', expect.objectContaining({ channel_id: 'A' }));
    expect(await data.history.list('u1')).toHaveLength(1);

    await data.accountData.deleteUserData('u1');
    expect(deleteUserData).toHaveBeenCalledWith('u1');
    expect(await data.history.list('u1')).toEqual([]);

    data.__setDataStores(null);
    expect(data.getDataBackend()).toBeNull();
  });
});
