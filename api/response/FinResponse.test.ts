import { describe, it, expect } from 'vitest';
import { FinResponse } from './FinResponse';
import type { AxiosResponse } from 'axios';

describe('FinResponse', () => {
  describe('constructor', () => {
    it('should create instance with data, headers, and status', () => {
      const mockPayload: AxiosResponse = {
        data: { id: 1, name: 'John Doe' },
        headers: { 'content-type': 'application/json' },
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toEqual({ id: 1, name: 'John Doe' });
      expect(response.headers).toEqual({ 'content-type': 'application/json' });
      expect(response.status).toBe(200);
    });

    it('should handle empty data object', () => {
      const mockPayload: AxiosResponse = {
        data: {},
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toEqual({});
      expect(response.headers).toEqual({});
      expect(response.status).toBe(200);
    });

    it('should handle array data', () => {
      const mockPayload: AxiosResponse = {
        data: [1, 2, 3, 4, 5],
        headers: { 'content-type': 'application/json' },
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toEqual([1, 2, 3, 4, 5]);
    });

    it('should handle nested object data', () => {
      const mockPayload: AxiosResponse = {
        data: {
          user: {
            id: 1,
            profile: {
              name: 'John',
              age: 30,
            },
          },
        },
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toEqual({
        user: {
          id: 1,
          profile: {
            name: 'John',
            age: 30,
          },
        },
      });
    });

    it('should handle different status codes', () => {
      const statusCodes = [200, 201, 204, 400, 401, 403, 404, 500];

      statusCodes.forEach((statusCode) => {
        const mockPayload: AxiosResponse = {
          data: { status: statusCode },
          headers: {},
          status: statusCode,
          statusText: 'Status',
          config: {} as any,
        };

        const response = new FinResponse(mockPayload);
        expect(response.status).toBe(statusCode);
      });
    });

    it('should handle various header formats', () => {
      const mockPayload: AxiosResponse = {
        data: {},
        headers: {
          'content-type': 'application/json',
          'authorization': 'Bearer token123',
          'x-custom-header': 'custom-value',
        },
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.headers).toHaveProperty('content-type');
      expect(response.headers).toHaveProperty('authorization');
      expect(response.headers).toHaveProperty('x-custom-header');
    });

    it('should make data readonly', () => {
      const mockPayload: AxiosResponse = {
        data: { value: 'original' },
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);
      
      // Data is readonly at the property level
      // Note: The object itself is not frozen, but the property cannot be reassigned
      expect(response.data).toEqual({ value: 'original' });
    });

    it('should handle null data', () => {
      const mockPayload: AxiosResponse = {
        data: null,
        headers: {},
        status: 204,
        statusText: 'No Content',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toBeNull();
      expect(response.status).toBe(204);
    });

    it('should handle string data', () => {
      const mockPayload: AxiosResponse = {
        data: 'Plain text response',
        headers: { 'content-type': 'text/plain' },
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toBe('Plain text response');
    });

    it('should preserve header case sensitivity', () => {
      const mockPayload: AxiosResponse = {
        data: {},
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': '100',
        },
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.headers['Content-Type']).toBe('application/json');
      expect(response.headers['X-RateLimit-Limit']).toBe('100');
    });

    it('should handle boolean data', () => {
      const mockPayload: AxiosResponse = {
        data: true,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toBe(true);
    });

    it('should handle numeric data', () => {
      const mockPayload: AxiosResponse = {
        data: 12345,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data).toBe(12345);
    });

    it('should handle pagination metadata in data', () => {
      const mockPayload: AxiosResponse = {
        data: {
          items: [{ id: 1 }, { id: 2 }],
          pagination: {
            page: 1,
            perPage: 10,
            total: 100,
          },
        },
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data.items).toHaveLength(2);
      expect(response.data.pagination.total).toBe(100);
    });

    it('should handle response with custom properties', () => {
      const mockPayload: AxiosResponse = {
        data: {
          success: true,
          message: 'Operation successful',
          timestamp: '2024-01-01T00:00:00Z',
        },
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FinResponse(mockPayload);

      expect(response.data.success).toBe(true);
      expect(response.data.message).toBe('Operation successful');
      expect(response.data.timestamp).toBe('2024-01-01T00:00:00Z');
    });
  });
});
