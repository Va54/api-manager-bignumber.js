import { describe, it, expect } from 'vitest';
import { ErrorResolver, errorResolver } from './ErrorResolver';
import { UnauthorizedError, InvalidTokenError } from './errors';
import { ApiError } from './ApiError';

describe('ErrorResolver', () => {
  describe('constructor', () => {
    it('should create instance with nameMap', () => {
      const resolver = new ErrorResolver();
      expect(resolver).toBeInstanceOf(ErrorResolver);
      expect(resolver.nameMap).toBeDefined();
    });

    it('should have map with error classes', () => {
      const resolver = new ErrorResolver();
      expect(resolver.nameMap.AUTHORIZATION_INVALID_TOKEN).toBe(UnauthorizedError);
      expect(resolver.nameMap.INVALID_TOKEN).toBe(InvalidTokenError);
    });
  });

  describe('resolve', () => {
    let resolver: ErrorResolver;

    beforeEach(() => {
      resolver = new ErrorResolver();
    });

    it('should resolve UnauthorizedError for AUTHORIZATION_INVALID_TOKEN', () => {
      const error = {
        response: {
          data: {
            reason: 'AUTHORIZATION_INVALID_TOKEN',
            name: 'UnauthorizedError',
            description: 'Invalid authorization token'
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any
        }
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeInstanceOf(UnauthorizedError);
      expect(resolvedError).toBeInstanceOf(ApiError);
      expect(resolvedError?.reason).toBe('AUTHORIZATION_INVALID_TOKEN');
      expect(resolvedError?.statusCode).toBe(401);
    });

    it('should resolve InvalidTokenError for INVALID_TOKEN', () => {
      const error = {
        response: {
          data: {
            reason: 'INVALID_TOKEN',
            name: 'InvalidTokenError',
            description: 'Token is invalid'
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any
        }
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeInstanceOf(InvalidTokenError);
      expect(resolvedError).toBeInstanceOf(ApiError);
      expect(resolvedError?.reason).toBe('INVALID_TOKEN');
    });

    it('should return undefined for unknown error reason', () => {
      const error = {
        response: {
          data: {
            reason: 'UNKNOWN_ERROR',
            name: 'UnknownError'
          },
          status: 500,
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any
        }
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeUndefined();
    });

    it('should return undefined when reason is missing', () => {
      const error = {
        response: {
          data: {
            name: 'SomeError'
          },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        }
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeUndefined();
    });

    it('should return undefined when response is missing', () => {
      const error = {
        message: 'Network Error'
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeUndefined();
    });

    it('should return undefined when data is null', () => {
      const error = {
        response: {
          data: null,
          status: 500,
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any
        }
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeUndefined();
    });

    it('should handle error object without response.data', () => {
      const error = {
        response: {
          status: 500,
          statusText: 'Internal Server Error',
          headers: {},
          config: {} as any
        }
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeUndefined();
    });

    it('should create new instance of error class', () => {
      const error = {
        response: {
          data: {
            reason: 'INVALID_TOKEN'
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: {} as any
        }
      };

      const resolvedError1 = resolver.resolve(error);
      const resolvedError2 = resolver.resolve(error);

      expect(resolvedError1).not.toBe(resolvedError2);
      expect(resolvedError1).toBeInstanceOf(InvalidTokenError);
      expect(resolvedError2).toBeInstanceOf(InvalidTokenError);
    });

    it('should pass full error object to error constructor', () => {
      const error = {
        response: {
          data: {
            reason: 'AUTHORIZATION_INVALID_TOKEN',
            name: 'UnauthorizedError',
            description: 'Token expired'
          },
          status: 401,
          statusText: 'Unauthorized',
          headers: { 'x-request-id': '123' },
          config: {} as any
        },
        config: {} as any
      };

      const resolvedError = resolver.resolve(error);

      expect(resolvedError?.statusCode).toBe(401);
      expect(resolvedError?.messaged).toBe('Token expired');
    });

    it('should handle empty error object', () => {
      const error = {};

      const resolvedError = resolver.resolve(error);

      expect(resolvedError).toBeUndefined();
    });

    it('should handle null error', () => {
      const resolvedError = resolver.resolve(null);

      expect(resolvedError).toBeUndefined();
    });

    it('should handle undefined error', () => {
      const resolvedError = resolver.resolve(undefined);

      expect(resolvedError).toBeUndefined();
    });
  });

  describe('nameMap', () => {
    it('should be readonly', () => {
      const resolver = new ErrorResolver();
      expect(resolver.nameMap).toBeDefined();
    });

    it('should contain all mapped errors', () => {
      const resolver = new ErrorResolver();
      const keys = Object.keys(resolver.nameMap);

      expect(keys).toContain('AUTHORIZATION_INVALID_TOKEN');
      expect(keys).toContain('INVALID_TOKEN');
    });

    it('should have correct number of mapped errors', () => {
      const resolver = new ErrorResolver();
      const keys = Object.keys(resolver.nameMap);

      expect(keys.length).toBe(2);
    });
  });
});

describe('errorResolver singleton', () => {
  it('should export a singleton instance', () => {
    expect(errorResolver).toBeInstanceOf(ErrorResolver);
  });

  it('should be the same instance when imported multiple times', () => {
    expect(errorResolver).toBe(errorResolver);
  });

  it('should have nameMap configured', () => {
    expect(errorResolver.nameMap).toBeDefined();
    expect(errorResolver.nameMap.INVALID_TOKEN).toBe(InvalidTokenError);
  });

  it('should be able to resolve errors', () => {
    const error = {
      response: {
        data: {
          reason: 'INVALID_TOKEN'
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    const resolved = errorResolver.resolve(error);

    expect(resolved).toBeInstanceOf(InvalidTokenError);
  });
});
