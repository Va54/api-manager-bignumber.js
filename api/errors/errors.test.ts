import { describe, it, expect } from 'vitest';
import { UnauthorizedError, InvalidTokenError, map } from './errors';
import { ApiError } from './ApiError';

describe('UnauthorizedError', () => {
  it('should extend ApiError', () => {
    const errorData = {
      response: {
        data: {
          reason: 'UNAUTHORIZED',
          name: 'UnauthorizedError',
          description: 'Not authorized'
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    const error = new UnauthorizedError(errorData);

    expect(error).toBeInstanceOf(UnauthorizedError);
    expect(error).toBeInstanceOf(ApiError);
  });

  it('should store error properties correctly', () => {
    const errorData = {
      response: {
        data: {
          reason: 'UNAUTHORIZED_ACCESS',
          name: 'UnauthorizedError',
          description: 'User not authorized'
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    const error = new UnauthorizedError(errorData);

    expect(error.reason).toBe('UNAUTHORIZED_ACCESS');
    expect(error.name).toBe('UnauthorizedError');
    expect(error.messaged).toBe('User not authorized');
    expect(error.statusCode).toBe(401);
  });

  it('should be throwable', () => {
    const errorData = {
      response: {
        data: { reason: 'UNAUTHORIZED' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    expect(() => {
      throw new UnauthorizedError(errorData);
    }).toThrow();
  });

  it('should be catchable as ApiError', () => {
    const errorData = {
      response: {
        data: { reason: 'UNAUTHORIZED' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    try {
      throw new UnauthorizedError(errorData);
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError);
      expect(e).toBeInstanceOf(UnauthorizedError);
    }
  });

  it('should handle missing response data', () => {
    const errorData = {};
    const error = new UnauthorizedError(errorData);

    expect(error.statusCode).toBeUndefined();
    expect(error.reason).toBeUndefined();
  });
});

describe('InvalidTokenError', () => {
  it('should extend ApiError', () => {
    const errorData = {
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

    const error = new InvalidTokenError(errorData);

    expect(error).toBeInstanceOf(InvalidTokenError);
    expect(error).toBeInstanceOf(ApiError);
  });

  it('should store error properties correctly', () => {
    const errorData = {
      response: {
        data: {
          reason: 'TOKEN_EXPIRED',
          name: 'InvalidTokenError',
          description: 'The token has expired'
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    const error = new InvalidTokenError(errorData);

    expect(error.reason).toBe('TOKEN_EXPIRED');
    expect(error.name).toBe('InvalidTokenError');
    expect(error.messaged).toBe('The token has expired');
    expect(error.statusCode).toBe(401);
  });

  it('should be throwable', () => {
    const errorData = {
      response: {
        data: { reason: 'INVALID_TOKEN' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    expect(() => {
      throw new InvalidTokenError(errorData);
    }).toThrow();
  });

  it('should be catchable as ApiError', () => {
    const errorData = {
      response: {
        data: { reason: 'INVALID_TOKEN' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    try {
      throw new InvalidTokenError(errorData);
    } catch (e) {
      expect(e).toBeInstanceOf(ApiError);
      expect(e).toBeInstanceOf(InvalidTokenError);
    }
  });

  it('should handle missing response data', () => {
    const errorData = {};
    const error = new InvalidTokenError(errorData);

    expect(error.statusCode).toBeUndefined();
    expect(error.reason).toBeUndefined();
  });
});

describe('error map', () => {
  it('should export map with error classes', () => {
    expect(map).toBeDefined();
    expect(typeof map).toBe('object');
  });

  it('should map AUTHORIZATION_INVALID_TOKEN to UnauthorizedError', () => {
    expect(map.AUTHORIZATION_INVALID_TOKEN).toBe(UnauthorizedError);
  });

  it('should map INVALID_TOKEN to InvalidTokenError', () => {
    expect(map.INVALID_TOKEN).toBe(InvalidTokenError);
  });

  it('should have exactly 2 mappings', () => {
    const keys = Object.keys(map);
    expect(keys.length).toBe(2);
  });

  it('should be usable to create error instances', () => {
    const errorData = {
      response: {
        data: {
          reason: 'AUTHORIZATION_INVALID_TOKEN'
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    const ErrorClass = map.AUTHORIZATION_INVALID_TOKEN;
    const error = new ErrorClass(errorData);

    expect(error).toBeInstanceOf(UnauthorizedError);
  });

  it('should have all error classes extending ApiError', () => {
    const errorData = {
      response: {
        data: { reason: 'TEST' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    Object.values(map).forEach(ErrorClass => {
      const error = new ErrorClass(errorData);
      expect(error).toBeInstanceOf(ApiError);
    });
  });
});

describe('error class differentiation', () => {
  it('should create different instances for different error types', () => {
    const errorData = {
      response: {
        data: {
          reason: 'TEST',
          name: 'TestError'
        },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    const unauthorized = new UnauthorizedError(errorData);
    const invalidToken = new InvalidTokenError(errorData);

    expect(unauthorized).not.toBe(invalidToken);
    expect(unauthorized.constructor).not.toBe(invalidToken.constructor);
  });

  it('should allow instanceof checks to differentiate errors', () => {
    const errorData = {
      response: {
        data: { reason: 'TEST' },
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: {} as any
      }
    };

    const unauthorized = new UnauthorizedError(errorData);
    const invalidToken = new InvalidTokenError(errorData);

    expect(unauthorized).toBeInstanceOf(UnauthorizedError);
    expect(unauthorized).not.toBeInstanceOf(InvalidTokenError);

    expect(invalidToken).toBeInstanceOf(InvalidTokenError);
    expect(invalidToken).not.toBeInstanceOf(UnauthorizedError);
  });
});
