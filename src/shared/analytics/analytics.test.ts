import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { analytics } from './analytics';

describe('analytics', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('error handling', () => {
        it('should catch and log errors thrown by adobe track component click', () => {
            const errorToThrow = new Error('Adobe analytics error');
            const mockTrackComponentClick = vi.fn().mockImplementation(() => {
                throw errorToThrow;
            });

            const mockWindow = {
                wap_tms: {
                    custom: {
                        trackComponentClick: mockTrackComponentClick
                    }
                }
            } as any;

            analytics.initialize(mockWindow);

            analytics.sendSearchEvent('test-search');

            expect(mockTrackComponentClick).toHaveBeenCalled();
            expect(console.error).toHaveBeenCalledWith(errorToThrow);
        });
    });
});
