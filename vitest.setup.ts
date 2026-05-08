import { vi } from 'vitest';

vi.mock('./src/shared/notebooks.service', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./src/shared/notebooks.service')>();
  return {
    ...actual,
    notebooksService: {
      getOtherTags: vi.fn().mockResolvedValue(['mock-tag']),
    },
  };
});

vi.stubEnv('BASE_URL', '/');
