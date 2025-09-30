import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BaseRequestInterceptor } from './BaseRequestInterceptor';
import { errorResolver } from '../errors/ErrorResolver';
import type { AxiosError } from 'axios';

// Mock the errorResolver
vi.mock('../errors/ErrorResolver', () => ({
  errorResolver: {
    resolve: vi.fn()
  }
}));

describe('BaseRequestInterceptor', () => {
  let interceptor: BaseRequestInterceptor;

  beforeEach(() => {
    interceptor = new BaseRequestInterceptor();
    vi.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create instance', () => {
      const interceptor = new BaseRequestInterceptor();
      expect(interceptor).toBeInstanceOf(BaseRequestInterceptor);
    });

    it('should extend RequestInterceptor', () => {
      expect(interceptor.onResponseError).toBeDefined();
      expect(interceptor.onResponse).toBeDefined();
      expect(interceptor.onRequest).toBeDefined();
      expect(interceptor.onRequestError).toBeDefined();
    });
  });

  describe('onResponseError', () => {
    it('should resolve error and reject with resolved error', async () => {
      const axiosError: Partial<AxiosError> = {
        response: {
          status: 400,
          data: { reason: 'INVALID_TOKEN' },
          statusText: 'Bad Request',
          headers: {},
          config: {} as any,
        },
      };

      const resolvedError = new Error('Resolved error');
      vi.mocked(errorResolver.resolve).mockReturnValue(resolvedError);

      await expect(interceptor.onResponseError(axiosError as AxiosError)).rejects.toBe(resolvedError);
      expect(errorResolver.resolve).toHaveBeenCalledWith(axiosError);
    });

    it('should call errorResolver with the error', async () => {
      const axiosError: Partial<AxiosError> = {
        response: {
          status: 401,
          data: { reason: 'AUTHORIZATION_INVALID_TOKEN' },
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any,
        },
      };

      const resolvedError = new Error('Unauthorized');
      vi.mocked(errorResolver.resolve).mockReturnValue(resolvedError);

      try {
        await interceptor.onResponseError(axiosError as AxiosError);
      } catch (e) {
        expect(e).toBe(resolvedError);
      }

      expect(errorResolver.resolve).toHaveBeenCalledTimes(1);
      expect(errorResolver.resolve).toHaveBeenCalledWith(axiosError);
    });

    it('should handle network errors', async () => {
      const networkError: Partial<AxiosError> = {
        message: 'Network Error',
        code: 'ERR_NETWORK',
      };

      const resolvedError = new Error('Network error occurred');
      vi.mocked(errorResolver.resolve).mockReturnValue(resolvedError);

      await expect(interceptor.onResponseError(networkError as AxiosError)).rejects.toBe(resolvedError);
    });

    it('should handle timeout errors', async () => {
      const timeoutError: Partial<AxiosError> = {
        message: 'timeout of 5000ms exceeded',
        code: 'ECONNABORTED',
      };

      const resolvedError = new Error('Request timeout');
      vi.mocked(errorResolver.resolve).mockReturnValue(resolvedError);

      await expect(interceptor.onResponseError(timeoutError as AxiosError)).rejects.toBe(resolvedError);
    });

    it('should handle different error types', async () => {
      const errors = [
        { status: 400, reason: 'BAD_REQUEST' },
        { status: 401, reason: 'UNAUTHORIZED' },
        { status: 403, reason: 'FORBIDDEN' },
        { status: 404, reason: 'NOT_FOUND' },
        { status: 500, reason: 'INTERNAL_ERROR' },
      ];

      for (const { status, reason } of errors) {
        const axiosError: Partial<AxiosError> = {
          response: {
            status,
            data: { reason },
            statusText: 'Error',
            headers: {},
            config: {} as any,
          },
        };

        const resolvedError = new Error(`Error: ${reason}`);
        vi.mocked(errorResolver.resolve).mockReturnValue(resolvedError);

        await expect(interceptor.onResponseError(axiosError as AxiosError)).rejects.toBe(resolvedError);
      }

      expect(errorResolver.resolve).toHaveBeenCalledTimes(errors.length);
    });

    it('should handle error without response data', async () => {
      const axiosError: Partial<AxiosError> = {
        response: {
          status: 500,
          data: null,
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any,
        },
      };

      const resolvedError = new Error('Server error');
      vi.mocked(errorResolver.resolve).mockReturnValue(resolvedError);

      await expect(interceptor.onResponseError(axiosError as AxiosError)).rejects.toBe(resolvedError);
    });

    it('should handle undefined resolved error', async () => {
      const axiosError: Partial<AxiosError> = {
        response: {
          status: 400,
          data: {},
          statusText: 'Bad Request',
          headers: {},
          config: {} as any,
        },
      };

      vi.mocked(errorResolver.resolve).mockReturnValue(undefined as any);

      await expect(interceptor.onResponseError(axiosError as AxiosError)).rejects.toBeUndefined();
    });
  });
});
