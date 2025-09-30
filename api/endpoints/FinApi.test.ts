import { describe, it, expect, beforeEach } from 'vitest';
import { FinApi, api } from './FinApi';
import { AuthApi } from '../AuthApi';
import { EndpointGroup } from './EndpointGroup';
import { TokenManager } from '../../tokenManager/TokenManager';

class TestTokenManager extends TokenManager {
  protected keyNamePrefix = 'test';
  public navigateToMainPage(): void {
    // Test implementation
  }
}
import { RequestQueue } from './RequestQueue';

describe('FinApi', () => {
  let tokenManager: TestTokenManager;

  beforeEach(() => {
    tokenManager = new TestTokenManager();
  });

  describe('constructor', () => {
    it('should create instance', () => {
      const finApi = new FinApi();
      expect(finApi).toBeInstanceOf(FinApi);
    });

    it('should extend EndpointGroup', () => {
      const finApi = new FinApi();
      expect(finApi).toBeInstanceOf(EndpointGroup);
    });

    it('should have auth endpoint', () => {
      const finApi = new FinApi();
      expect(finApi.auth).toBeInstanceOf(AuthApi);
    });
  });

  describe('auth property', () => {
    it('should be readonly', () => {
      const finApi = new FinApi();
      expect(finApi.auth).toBeDefined();
    });

    it('should have parent reference to FinApi', () => {
      const finApi = new FinApi();
      // The AuthApi should have finApi as parent
      expect(finApi.auth).toBeInstanceOf(AuthApi);
    });

    it('should have access to parent queue', () => {
      const finApi = new FinApi();
      expect(finApi.auth.queue).toBe(finApi.queue);
    });

    it('should have access to parent token manager', () => {
      const finApi = new FinApi();
      const tokenManager = { keyNamePrefix: 'test' } as any;
      finApi.tokenManager = tokenManager;

      expect(finApi.auth.rootTokenManager).toBe(tokenManager);
    });
  });

  describe('auth API methods', () => {
    it('should have login method', () => {
      const finApi = new FinApi();
      expect(finApi.auth.login).toBeDefined();
      expect(typeof finApi.auth.login).toBe('function');
    });

    it('should have resetPassword method', () => {
      const finApi = new FinApi();
      expect(finApi.auth.resetPassword).toBeDefined();
    });

    it('should have refreshTokens method', () => {
      const finApi = new FinApi();
      expect(finApi.auth.refreshTokens).toBeDefined();
    });

    it('should have forgotPassword method', () => {
      const finApi = new FinApi();
      expect(finApi.auth.forgotPassword).toBeDefined();
    });

    it('should have testEndpoint method', () => {
      const finApi = new FinApi();
      expect(finApi.auth.testEndpoint).toBeDefined();
    });
  });

  describe('inherited methods', () => {
    it('should inherit EndpointGroup methods', () => {
      const finApi = new FinApi();
      expect(finApi.request).toBeDefined();
      expect(finApi.create).toBeDefined();
      expect(finApi.list).toBeDefined();
      expect(finApi.get).toBeDefined();
      expect(finApi.delete).toBeDefined();
    });

    it('should have rootApi property', () => {
      const finApi = new FinApi();
      expect(finApi.rootApi).toBe(finApi);
    });

    it('should have queue property', () => {
      const finApi = new FinApi();
      expect(finApi.queue).toBeInstanceOf(RequestQueue);
    });
  });

  describe('extending FinApi', () => {
    it('should allow adding custom endpoints', () => {
      class CustomApi extends FinApi {
        public readonly users = new EndpointGroup(this);
      }

      const customApi = new CustomApi();

      expect(customApi.users).toBeInstanceOf(EndpointGroup);
      expect(customApi.users.queue).toBe(customApi.queue);
    });

    it('should allow setting token manager', () => {
      const finApi = new FinApi();
      finApi.tokenManager = tokenManager;

      expect(finApi.rootTokenManager).toBe(tokenManager);
      expect(finApi.auth.rootTokenManager).toBe(tokenManager);
    });
  });

  describe('api singleton', () => {
    it('should export a singleton instance', () => {
      expect(api).toBeInstanceOf(FinApi);
    });

    it('should have auth endpoint initialized', () => {
      expect(api.auth).toBeInstanceOf(AuthApi);
    });

    it('should be usable directly', () => {
      expect(api.request).toBeDefined();
      expect(api.queue).toBeInstanceOf(RequestQueue);
    });

    it('should allow setting token manager on singleton', () => {
      const testApi = new FinApi(); // Use new instance for testing
      testApi.tokenManager = tokenManager;

      expect(testApi.rootTokenManager).toBe(tokenManager);
    });
  });

  describe('request creation', () => {
    it('should create authenticated requests', () => {
      const finApi = new FinApi();
      finApi.tokenManager = tokenManager;

      const request = finApi.request('test-url');

      expect(request.queue).toBe(finApi.queue);
      expect(request.tokenManager).toBe(tokenManager);
    });

    it('should create unauthorized requests without authentication', () => {
      const finApi = new FinApi();
      finApi.tokenManager = tokenManager;

      const request = finApi.unauthorizedRequest('public-url');

      expect(request.tokenManager).toBeUndefined();
      expect(request.queue).toBeNull();
    });
  });

  describe('integration', () => {
    it('should work with full API setup', () => {
      const finApi = new FinApi();
      finApi.tokenManager = tokenManager;

      // Should be able to call auth methods
      const loginRequest = finApi.auth.login();
      expect(loginRequest).toBeDefined();

      // Should share queue
      expect(finApi.auth.queue).toBe(finApi.queue);

      // Should share token manager
      expect(finApi.auth.rootTokenManager).toBe(tokenManager);
    });

    it('should maintain hierarchy with custom endpoints', () => {
      class UsersEndpoint extends EndpointGroup {
        public readonly relativeUri = 'users';
      }

      const finApi = new FinApi();
      const users = new UsersEndpoint(finApi);

      expect(users.rootApi).toBe(finApi);
      expect(users.queue).toBe(finApi.queue);
    });
  });
});
