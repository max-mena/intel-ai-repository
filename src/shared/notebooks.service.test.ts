/* eslint-disable @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import assert from 'node:assert';
import { afterEach, beforeEach, describe, it, mock } from 'node:test';

import { IAiDemoMetadata } from './notebook-metadata';
import { notebooksService, SORT_OPTIONS } from './notebooks.service';

const mockNotebooksMap: Record<string, IAiDemoMetadata> = {
  'notebook-1': {
    title: 'Alpha Notebook',
    path: 'path/1',
    imageUrl: null,
    createdDate: '2023-01-01T00:00:00Z', // Oldest created
    modifiedDate: '2023-01-02T00:00:00Z',
    links: { github: '', docs: null, colab: null, binder: null },
    tags: { categories: ['Financial Services'], tasks: ['Text Generation'], libraries: ['React'], other: ['demo'] }
  },
  'notebook-2': {
    title: 'Zeta Notebook',
    path: 'path/2',
    imageUrl: null,
    createdDate: '2023-01-05T00:00:00Z', // Newest created
    modifiedDate: '2023-01-01T00:00:00Z', // Oldest modified
    links: { github: '', docs: null, colab: null, binder: null },
    tags: { categories: ['Healthcare'], tasks: ['Classification'], libraries: ['Vue'], other: ['test'] }
  },
  'notebook-3': {
    title: 'Beta Notebook',
    path: 'path/3',
    imageUrl: null,
    createdDate: '2023-01-03T00:00:00Z',
    modifiedDate: '2023-01-04T00:00:00Z', // Newest modified
    links: { github: '', docs: null, colab: null, binder: null },
    tags: { categories: ['Financial Services'], tasks: ['Text Generation'], libraries: ['Angular'], other: ['example'] }
  }
};

describe('NotebooksService', () => {
  beforeEach(() => {
    // Mock the private method _getNotebooksMap using node:test
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/require-await
    mock.method(notebooksService as any, '_getNotebooksMap', async () => mockNotebooksMap);
  });

  afterEach(() => {
    mock.restoreAll();
  });

  describe('getNotebooks', () => {
    it('should correctly sort by RECENTLY_ADDED', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: [], tasks: [], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.RECENTLY_ADDED,
        offset: 0,
        limit: 10,
      });

      assert.strictEqual(notebooks.length, 3);
      assert.strictEqual(notebooks[0].title, 'Zeta Notebook'); // 2023-01-05
      assert.strictEqual(notebooks[1].title, 'Beta Notebook'); // 2023-01-03
      assert.strictEqual(notebooks[2].title, 'Alpha Notebook'); // 2023-01-01
    });

    it('should correctly sort by RECENTLY_UPDATED', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: [], tasks: [], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.RECENTLY_UPDATED,
        offset: 0,
        limit: 10,
      });

      assert.strictEqual(notebooks.length, 3);
      assert.strictEqual(notebooks[0].title, 'Beta Notebook'); // 2023-01-04
      assert.strictEqual(notebooks[1].title, 'Alpha Notebook'); // 2023-01-02
      assert.strictEqual(notebooks[2].title, 'Zeta Notebook'); // 2023-01-01
    });

    it('should correctly sort by NAME_ASCENDING', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: [], tasks: [], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.NAME_ASCENDING,
        offset: 0,
        limit: 10,
      });

      assert.strictEqual(notebooks.length, 3);
      assert.strictEqual(notebooks[0].title, 'Alpha Notebook');
      assert.strictEqual(notebooks[1].title, 'Beta Notebook');
      assert.strictEqual(notebooks[2].title, 'Zeta Notebook');
    });

    it('should correctly sort by NAME_DESCENDING', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: [], tasks: [], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.NAME_DESCENDING,
        offset: 0,
        limit: 10,
      });

      assert.strictEqual(notebooks.length, 3);
      assert.strictEqual(notebooks[0].title, 'Zeta Notebook');
      assert.strictEqual(notebooks[1].title, 'Beta Notebook');
      assert.strictEqual(notebooks[2].title, 'Alpha Notebook');
    });

    it('should filter by search value correctly, ignoring case', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: [], tasks: [], libraries: [], other: [] },
        searchValue: 'beta',
        sort: SORT_OPTIONS.NAME_ASCENDING,
        offset: 0,
        limit: 10,
      });

      assert.strictEqual(notebooks.length, 1);
      assert.strictEqual(notebooks[0].title, 'Beta Notebook');
    });

    it('should filter by tags correctly (AND logic across all tags)', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: ['Financial Services'], tasks: ['Text Generation'], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.NAME_ASCENDING,
        offset: 0,
        limit: 10,
      });

      // Both Alpha and Beta have Financial Services and Text Generation
      assert.strictEqual(notebooks.length, 2);
      assert.strictEqual(notebooks[0].title, 'Alpha Notebook');
      assert.strictEqual(notebooks[1].title, 'Beta Notebook');
    });

    it('should filter out notebooks that do not have all selected tags', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: ['Financial Services'], tasks: [], libraries: ['React'], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.NAME_ASCENDING,
        offset: 0,
        limit: 10,
      });

      // Only Alpha has Financial Services AND React
      assert.strictEqual(notebooks.length, 1);
      assert.strictEqual(notebooks[0].title, 'Alpha Notebook');
    });

    it('should correctly apply pagination (offset and limit)', async () => {
      const [notebooks, filteredLength, totalLength] = await notebooksService.getNotebooks({
        tags: { categories: [], tasks: [], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.NAME_ASCENDING, // Order: Alpha, Beta, Zeta
        offset: 1,
        limit: 1,
      });

      assert.strictEqual(notebooks.length, 1);
      assert.strictEqual(notebooks[0].title, 'Beta Notebook');
      assert.strictEqual(filteredLength, 3);
      assert.strictEqual(totalLength, 3);
    });

    it('should return empty array if offset is out of bounds', async () => {
      const [notebooks] = await notebooksService.getNotebooks({
        tags: { categories: [], tasks: [], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.NAME_ASCENDING,
        offset: 10,
        limit: 10,
      });

      assert.strictEqual(notebooks.length, 0);
    });

    it('should return correct lengths for filtered and total results', async () => {
      const [, filteredLength, totalLength] = await notebooksService.getNotebooks({
        tags: { categories: ['Financial Services'], tasks: [], libraries: [], other: [] },
        searchValue: '',
        sort: SORT_OPTIONS.NAME_ASCENDING,
        offset: 0,
        limit: 10,
      });

      // Total notebooks: 3. Filtered to 2 ('Alpha Notebook', 'Beta Notebook')
      assert.strictEqual(filteredLength, 2);
      assert.strictEqual(totalLength, 3);
    });
  });
});
