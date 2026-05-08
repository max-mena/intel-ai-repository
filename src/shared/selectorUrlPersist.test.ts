import { describe, expect,it } from 'vitest';

import { getUrlParamsWithSearch } from './selectorUrlPersist';

describe('getUrlParamsWithSearch', () => {
  it('should return URLSearchParams with search set to the provided value', () => {
    const params = getUrlParamsWithSearch('test search');
    expect(params.get('search')).toBe('test search');
  });

  it('should return an empty URLSearchParams when an empty string is provided', () => {
    const params = getUrlParamsWithSearch('');
    expect(params.has('search')).toBe(false);
    expect(params.toString()).toBe('');
  });

  it('should handle special characters in the search value', () => {
    const params = getUrlParamsWithSearch('test&search?value=1');
    expect(params.get('search')).toBe('test&search?value=1');
  });
});
