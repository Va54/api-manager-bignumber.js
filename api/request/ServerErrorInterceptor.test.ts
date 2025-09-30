import { describe, it, expect } from 'vitest';
import { ServerErrorInterceptor } from './ServerErrorInterceptor';
import type { AxiosError } from 'axios';

describe('ServerErrorInterceptor', () => {
  let interceptor: ServerErrorInterceptor;

  beforeEach(() => {
    interceptor = new ServerErrorInterceptor();
  });

  describe('constructor', () => {
    it('should create instance', () => {
      const interceptor = new ServerErrorInterceptor();
      expect(interceptor).toBeInstanceOf(ServerErrorInterceptor);
    });

    it('should extend RequestInterceptor', () => {
      expect(interceptor.onResponseError).toBeDefined();
      expect(interceptor.onResponse).toBeDefined();
      expect(interceptor.onRequest).toBeDefined();
      expect(interceptor.onRequestError).toBeDefined();
    });
  });

  describe('onResponseError', () => {
    it('should reject with error for 500 status', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 500,
          statusText: 'Internal Server Error',
          data: {},
          headers: {},
          config: {} as any,
        },
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should reject with error for non-500 status', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 404,
          statusText: 'Not Found',
          data: {},
          headers: {},
          config: {} as any,
        },
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should reject with error when response is undefined', async () => {
      const error: Partial<AxiosError> = {
        message: 'Network Error',
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should handle 500 status code', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 500,
          data: { message: 'Internal error' },
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any,
        },
      };

      // The interceptor checks for 500 but still rejects
      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should handle error without response', async () => {
      const error: Partial<AxiosError> = {
        message: 'Request failed',
        config: {} as any,
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should handle 502 Bad Gateway', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 502,
          statusText: 'Bad Gateway',
          data: {},
          headers: {},
          config: {} as any,
        },
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should handle 503 Service Unavailable', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 503,
          statusText: 'Service Unavailable',
          data: {},
          headers: {},
          config: {} as any,
        },
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should handle client errors (4xx)', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 400,
          statusText: 'Bad Request',
          data: {},
          headers: {},
          config: {} as any,
        },
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should handle success status codes that somehow became errors', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 200,
          statusText: 'OK',
          data: {},
          headers: {},
          config: {} as any,
        },
      };

      await expect(interceptor.onResponseError(error as AxiosError)).rejects.toBe(error);
    });

    it('should preserve error properties', async () => {
      const error: Partial<AxiosError> = {
        response: {
          status: 500,
          data: { errorCode: 'ERR_500', details: 'Database connection failed' },
          statusText: 'Internal Server Error',
          headers: { 'x-request-id': '123' },
          config: {} as any,
        },
        config: {} as any,
        message: 'Request failed with status code 500',
      };

      try {
        await interceptor.onResponseError(error as AxiosError);
      } catch (e) {
        expect(e).toBe(error);
        expect((e as AxiosError).response?.data).toEqual({
          errorCode: 'ERR_500',
          details: 'Database connection failed'
        });
      }
    });
  });
});
