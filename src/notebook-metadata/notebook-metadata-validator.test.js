import { describe, expect, it } from 'vitest';

import { INDUSTRY_CATEGORY, TYPE_TASKS_VALUES } from '../shared/aidemos-tags.js';
import { NotebookMetadataValidationError, validateNotebookMetadata } from './notebook-metadata-validator.js';

describe('validateNotebookMetadata', () => {
  const getValidMetadata = () => ({
    title: 'Valid Title',
    path: 'notebooks/valid.ipynb',
    imageUrl: 'https://example.com/image.png',
    createdDate: '2023-01-01T00:00:00.000Z',
    modifiedDate: '2023-01-02T00:00:00.000Z',
    links: {
      github: 'https://github.com/example/repo',
      docs: 'https://docs.example.com',
      colab: 'https://colab.research.google.com/example',
      binder: 'https://mybinder.org/v2/gh/example',
    },
    tags: {
      categories: [INDUSTRY_CATEGORY.HEALTHCARE],
      tasks: [TYPE_TASKS_VALUES[0]],
      libraries: ['TensorFlow'],
      other: ['CustomTag'],
    },
  });

  it('should pass with valid metadata', () => {
    const metadata = getValidMetadata();
    expect(() => validateNotebookMetadata(metadata)).not.toThrow();
  });

  it('should pass with valid metadata having nullable fields set to null', () => {
    const metadata = getValidMetadata();
    metadata.imageUrl = null;
    metadata.links.docs = null;
    metadata.links.colab = null;
    metadata.links.binder = null;
    expect(() => validateNotebookMetadata(metadata)).not.toThrow();
  });

  it('should throw Error for empty string in title and path', () => {
    const metadata = getValidMetadata();
    metadata.title = '';
    metadata.path = '';
    expect(() => validateNotebookMetadata(metadata)).toThrow(NotebookMetadataValidationError);
    try {
      validateNotebookMetadata(metadata);
    } catch (e) {
      expect(/** @type {Error} */ (e).message).toMatch(/'title' should be not empty string/);
      expect(/** @type {Error} */ (e).message).toMatch(/'path' should be not empty string/);
    }
  });

  it('should throw Error for invalid URLs', () => {
    const metadata = getValidMetadata();
    metadata.imageUrl = 'invalid-url';
    metadata.links.github = 'invalid-github';
    metadata.links.docs = 'invalid-docs';
    try {
      validateNotebookMetadata(metadata);
    } catch (e) {
      expect(/** @type {Error} */ (e).message).toMatch(/'imageUrl' should be a valid URL or null/);
      expect(/** @type {Error} */ (e).message).toMatch(/'links.github' should be a valid URL/);
      expect(/** @type {Error} */ (e).message).toMatch(/'links.docs' should be a valid URL/);
    }
  });

  it('should throw Error for invalid Date strings', () => {
    const metadata = getValidMetadata();
    metadata.createdDate = 'invalid-date';
    metadata.modifiedDate = 'not-a-date';
    try {
      validateNotebookMetadata(metadata);
    } catch (e) {
      expect(/** @type {Error} */ (e).message).toMatch(/'createdDate' should be a valid Date string/);
      expect(/** @type {Error} */ (e).message).toMatch(/'modifiedDate' should be a valid Date string/);
    }
  });

  it('should throw Error for unknown metadata properties', () => {
    const metadata = getValidMetadata();
    // @ts-expect-error test unknown prop
    metadata.unknownProp = 'some value';
    try {
      validateNotebookMetadata(metadata);
    } catch (e) {
      expect(/** @type {Error} */ (e).message).toMatch(/Unknown metadata property "unknownProp"./);
    }
  });

  it('should throw Error for tags not being string arrays', () => {
    const metadata = getValidMetadata();
    // @ts-expect-error test invalid value
    metadata.tags.categories = 'Not an array';
    try {
      validateNotebookMetadata(metadata);
    } catch (e) {
      expect(/** @type {Error} */ (e).message).toMatch(/'tags.categories' should be a string array or empty array/);
    }
  });

  it('should throw Error for invalid categories and tasks tags', () => {
    const metadata = getValidMetadata();
    // @ts-expect-error test invalid value
    metadata.tags.categories = ['InvalidCategory'];
    // @ts-expect-error test invalid value
    metadata.tags.tasks = ['InvalidTask'];
    try {
      validateNotebookMetadata(metadata);
    } catch (e) {
      expect(/** @type {Error} */ (e).message).toMatch(/'tags.categories' should be a subset of/);
      expect(/** @type {Error} */ (e).message).toMatch(/'tags.tasks' should be a subset of/);
    }
  });

  it('should aggregate all errors into a single Error message', () => {
    const metadata = getValidMetadata();
    metadata.title = '';
    metadata.links.github = 'bad';
    try {
      validateNotebookMetadata(metadata);
      expect.fail('Should have thrown an error');
    } catch (e) {
      const msg = /** @type {Error} */ (e).message;
      expect(msg).toContain('The following notebook metadata properties are not valid:');
      expect(msg).toContain("'title' should be not empty string");
      expect(msg).toContain("'links.github' should be a valid URL");
    }
  });

  it('should throw error for non-string array elements in tags', () => {
    const metadata = getValidMetadata();
    // @ts-expect-error test invalid value
    metadata.tags.libraries = ['TensorFlow', 123];
    try {
      validateNotebookMetadata(metadata);
      expect.fail('Should have thrown an error');
    } catch (e) {
      expect(/** @type {Error} */ (e).message).toMatch(/'tags.libraries' should be a string array or empty array/);
    }
  });
});
