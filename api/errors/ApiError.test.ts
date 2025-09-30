import { describe, it, expect } from 'vitest';
import { ApiError, FinError } from './ApiError';
import type { AxiosError } from 'axios';

describe('FinError', () => {
  it('should extend Error', () => {
    const error = new FinError('Test error');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(FinError);
  });

  it('should have error message', () => {
    const error = new FinError('Custom error message');
    expect(error.message).toBe('Custom error message');
  });

  it('should be throwable', () => {
    expect(() => {
      throw new FinError('Test');
    }).toThrow('Test');
  });
});

describe('ApiError', () => {
  describe('constructor', () => {
    it('should create instance with full error data', () => {
      const errorData = {
        response: {
          data: {
            reason: 'INVALID_TOKEN',
            name: 'InvalidTokenError',
            description: 'The provided token is invalid'
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);

      expect(error).toBeInstanceOf(ApiError);
      expect(error).toBeInstanceOf(FinError);
      expect(error).toBeInstanceOf(Error);
      expect(error.reason).toBe('INVALID_TOKEN');
      expect(error.name).toBe('InvalidTokenError');
      expect(error.messaged).toBe('The provided token is invalid');
      expect(error.statusCode).toBe(401);
    });

    it('should handle error without response', () => {
      const errorData = {
        message: 'Network Error'
      };

      const error = new ApiError(errorData);

      expect(error.reason).toBeUndefined();
      expect(error.name).toBeUndefined();
      expect(error.messaged).toBeUndefined();
      expect(error.statusCode).toBeUndefined();
    });

    it('should handle error with partial response data', () => {
      const errorData = {
        response: {
          data: {
            reason: 'SERVER_ERROR'
          },
          status: 500,
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);

      expect(error.reason).toBe('SERVER_ERROR');
      expect(error.statusCode).toBe(500);
      expect(error.name).toBeUndefined();
      expect(error.messaged).toBeUndefined();
    });

    it('should handle null response data', () => {
      const errorData = {
        response: {
          data: null,
          status: 404,
          statusText: 'Not Found',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);

      expect(error.statusCode).toBe(404);
      expect(error.reason).toBeUndefined();
    });

    it('should set message from reason', () => {
      const errorData = {
        response: {
          data: {
            reason: 'CUSTOM_REASON'
          },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);

      expect(error.message).toBe('CUSTOM_REASON');
    });

    it('should handle different status codes', () => {
      const statusCodes = [400, 401, 403, 404, 500, 502, 503];

      statusCodes.forEach(status => {
        const errorData = {
          response: {
            data: { reason: `ERROR_${status}` },
            status,
            statusText: 'Error',
            headers: {},
            config: {} as any
          }
        };

        const error = new ApiError(errorData);
        expect(error.statusCode).toBe(status);
      });
    });

    it('should store raw error', () => {
      const errorData = {
        response: {
          data: { reason: 'TEST' },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        },
        config: {} as any,
        isAxiosError: true
      };

      const error = new ApiError(errorData);

      expect(error['rawError']).toBe(errorData);
    });

    it('should handle error with all fields populated', () => {
      const errorData = {
        response: {
          data: {
            reason: 'VALIDATION_ERROR',
            name: 'ValidationError',
            description: 'Field validation failed'
          },
          status: 422,
          statusText: 'Unprocessable Entity',
          headers: { 'content-type': 'application/json' },
          config: {} as any
        }
      };

      const error = new ApiError(errorData);

      expect(error.reason).toBe('VALIDATION_ERROR');
      expect(error.name).toBe('ValidationError');
      expect(error.messaged).toBe('Field validation failed');
      expect(error.statusCode).toBe(422);
      expect(error.message).toBe('VALIDATION_ERROR');
    });

    it('should handle empty error object', () => {
      const errorData = {};

      const error = new ApiError(errorData);

      expect(error.reason).toBeUndefined();
      expect(error.statusCode).toBeUndefined();
      expect(error.name).toBeUndefined();
      expect(error.messaged).toBeUndefined();
    });
  });

  describe('inheritance', () => {
    it('should extend FinError', () => {
      const error = new ApiError({});
      expect(error).toBeInstanceOf(FinError);
    });

    it('should be throwable', () => {
      const errorData = {
        response: {
          data: { reason: 'TEST_ERROR' },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        }
      };

      expect(() => {
        throw new ApiError(errorData);
      }).toThrow();
    });

    it('should be catchable as Error', () => {
      const errorData = {
        response: {
          data: { reason: 'CATCH_TEST' },
          status: 500,
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any
        }
      };

      try {
        throw new ApiError(errorData);
      } catch (e) {
        expect(e).toBeInstanceOf(Error);
        expect(e).toBeInstanceOf(FinError);
        expect(e).toBeInstanceOf(ApiError);
        expect((e as ApiError).reason).toBe('CATCH_TEST');
      }
    });
  });

  describe('readonly properties', () => {
    it('should have readonly name property', () => {
      const errorData = {
        response: {
          data: { name: 'TestError' },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);
      expect(error.name).toBe('TestError');
    });

    it('should have readonly messaged property', () => {
      const errorData = {
        response: {
          data: { description: 'Test description' },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);
      expect(error.messaged).toBe('Test description');
    });

    it('should have readonly statusCode property', () => {
      const errorData = {
        response: {
          data: {},
          status: 404,
          statusText: 'Not Found',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);
      expect(error.statusCode).toBe(404);
    });

    it('should have readonly reason property', () => {
      const errorData = {
        response: {
          data: { reason: 'NOT_FOUND' },
          status: 404,
          statusText: 'Not Found',
          headers: {},
          config: {} as any
        }
      };

      const error = new ApiError(errorData);
      expect(error.reason).toBe('NOT_FOUND');
    });
  });
});
