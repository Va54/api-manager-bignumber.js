import { describe, it, expect, beforeEach } from 'vitest';
import { RenewTokenInterceptor } from './RenewTokenInterceptor';
import { TokenManager } from '../../tokenManager/TokenManager';
import type { AxiosResponse } from 'axios';

class TestTokenManager extends TokenManager {
  protected keyNamePrefix = 'test';
  public navigateToMainPage(): void {
    // Test implementation
  }
}

describe('RenewTokenInterceptor', () => {
  let tokenManager: TestTokenManager;
  let interceptor: RenewTokenInterceptor;

  beforeEach(() => {
    tokenManager = new TestTokenManager();
    interceptor = new RenewTokenInterceptor(tokenManager);
  });

  describe('constructor', () => {
    it('should create instance with token manager', () => {
      const interceptor = new RenewTokenInterceptor(tokenManager);
      expect(interceptor).toBeInstanceOf(RenewTokenInterceptor);
      expect(interceptor.tokenManager).toBe(tokenManager);
    });

    it('should store token manager reference', () => {
      expect(interceptor.tokenManager).toBe(tokenManager);
    });

    it('should have readonly token manager property', () => {
      // The tokenManager is declared as readonly in the class
      expect(interceptor.tokenManager).toBeDefined();
      expect(interceptor.tokenManager).toBe(tokenManager);
    });
  });

  describe('onResponse', () => {
    it('should return response unchanged', () => {
      const mockResponse: Partial<AxiosResponse> = {
        data: { success: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      const result = interceptor.onResponse(mockResponse as AxiosResponse);
      expect(result).toBe(mockResponse);
    });

    it('should pass through response data', () => {
      const mockResponse: Partial<AxiosResponse> = {
        data: { id: 123, name: 'Test' },
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        config: {} as any,
      };

      const result = interceptor.onResponse(mockResponse as AxiosResponse);
      expect(result.data).toEqual({ id: 123, name: 'Test' });
      expect(result.status).toBe(200);
      expect(result.headers).toEqual({ 'content-type': 'application/json' });
    });

    it('should handle different status codes', () => {
      const statusCodes = [200, 201, 204, 304];

      statusCodes.forEach(status => {
        const mockResponse: Partial<AxiosResponse> = {
          data: {},
          status,
          statusText: 'Status',
          headers: {},
          config: {} as any,
        };

        const result = interceptor.onResponse(mockResponse as AxiosResponse);
        expect(result.status).toBe(status);
      });
    });

    it('should handle responses with arrays', () => {
      const mockResponse: Partial<AxiosResponse> = {
        data: [1, 2, 3, 4, 5],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      const result = interceptor.onResponse(mockResponse as AxiosResponse);
      expect(result.data).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle responses with null data', () => {
      const mockResponse: Partial<AxiosResponse> = {
        data: null,
        status: 204,
        statusText: 'No Content',
        headers: {},
        config: {} as any,
      };

      const result = interceptor.onResponse(mockResponse as AxiosResponse);
      expect(result.data).toBeNull();
    });

    it('should preserve response headers', () => {
      const mockResponse: Partial<AxiosResponse> = {
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {
          'authorization': 'Bearer new-token',
          'x-rate-limit': '100',
        },
        config: {} as any,
      };

      const result = interceptor.onResponse(mockResponse as AxiosResponse);
      expect(result.headers['authorization']).toBe('Bearer new-token');
      expect(result.headers['x-rate-limit']).toBe('100');
    });
  });

  describe('inheritance', () => {
    it('should extend RequestInterceptor', () => {
      expect(interceptor.onRequest).toBeDefined();
      expect(interceptor.onRequestError).toBeDefined();
      expect(interceptor.onResponseError).toBeDefined();
    });

    it('should have access to parent methods', () => {
      expect(typeof interceptor.onRequest).toBe('function');
      expect(typeof interceptor.onResponseError).toBe('function');
      expect(typeof interceptor.onRequestError).toBe('function');
    });
  });

  describe('multiple instances', () => {
    it('should maintain separate token managers for different instances', () => {
      const tokenManager1 = new TestTokenManager();
      const tokenManager2 = new TestTokenManager();

      const interceptor1 = new RenewTokenInterceptor(tokenManager1);
      const interceptor2 = new RenewTokenInterceptor(tokenManager2);

      expect(interceptor1.tokenManager).toBe(tokenManager1);
      expect(interceptor2.tokenManager).toBe(tokenManager2);
      expect(interceptor1.tokenManager).not.toBe(interceptor2.tokenManager);
    });
  });
});
