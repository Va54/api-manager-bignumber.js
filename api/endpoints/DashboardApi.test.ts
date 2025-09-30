import { describe, it, expect } from 'vitest';
import { BaseApi } from './DashboardApi';
import { EndpointGroup } from './EndpointGroup';
import { AuthApi } from '../AuthApi';
import manager from '../../tokenManager/TokenManager';

describe('BaseApi', () => {
  describe('class definition', () => {
    it('should be abstract class extending EndpointGroup', () => {
      // Create concrete implementation for testing
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi).toBeInstanceOf(EndpointGroup);
    });
  });

  describe('properties', () => {
    it('should have empty relativeUri by default', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.relativeUri).toBe('');
    });

    it('should have tokenManager set to default manager', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.tokenManager).toBe(manager);
    });

    it('should have auth endpoint', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.auth).toBeInstanceOf(AuthApi);
    });
  });

  describe('tokenManager', () => {
    it('should use default manager from import', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.tokenManager).toBeDefined();
      expect(testApi.tokenManager).toBe(manager);
    });

    it('should allow overriding token manager', () => {
      class TestApi extends BaseApi {}
      class CustomTokenManager extends manager.constructor {
        protected keyNamePrefix = 'custom';
        public navigateToMainPage(): void {}
      }

      const testApi = new TestApi();
      const customManager = new CustomTokenManager() as any;
      testApi.tokenManager = customManager;

      expect(testApi.tokenManager).toBe(customManager);
    });

    it('should provide token manager to auth endpoint', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.auth.rootTokenManager).toBe(manager);
    });
  });

  describe('auth endpoint', () => {
    it('should have auth as readonly property', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.auth).toBeDefined();
    });

    it('should initialize auth with self as parent', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.auth.rootApi).toBe(testApi);
    });

    it('should share queue with auth endpoint', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      expect(testApi.auth.queue).toBe(testApi.queue);
    });
  });

  describe('extending BaseApi', () => {
    it('should allow custom implementation', () => {
      class MyAppApi extends BaseApi {
        public readonly relativeUri = 'api/v1';
      }

      const myApi = new MyAppApi();
      expect(myApi.relativeUri).toBe('api/v1');
      expect(myApi.tokenManager).toBe(manager);
      expect(myApi.auth).toBeInstanceOf(AuthApi);
    });

    it('should allow adding custom endpoints', () => {
      class UsersEndpoint extends EndpointGroup {
        public readonly relativeUri = 'users';
      }

      class MyAppApi extends BaseApi {
        public readonly users = new UsersEndpoint(this);
      }

      const myApi = new MyAppApi();

      expect(myApi.users).toBeInstanceOf(UsersEndpoint);
      expect(myApi.users.queue).toBe(myApi.queue);
      expect(myApi.users.rootTokenManager).toBe(manager);
    });

    it('should allow multiple custom endpoints', () => {
      class UsersEndpoint extends EndpointGroup {
        public readonly relativeUri = 'users';
      }

      class ProductsEndpoint extends EndpointGroup {
        public readonly relativeUri = 'products';
      }

      class MyAppApi extends BaseApi {
        public readonly users = new UsersEndpoint(this);
        public readonly products = new ProductsEndpoint(this);
      }

      const myApi = new MyAppApi();

      expect(myApi.users.queue).toBe(myApi.queue);
      expect(myApi.products.queue).toBe(myApi.queue);
      expect(myApi.users.rootTokenManager).toBe(myApi.tokenManager);
      expect(myApi.products.rootTokenManager).toBe(myApi.tokenManager);
    });
  });

  describe('inherited functionality', () => {
    it('should support all EndpointGroup methods', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();

      // Should have CRUD operations
      expect(testApi.create()).toBeDefined();
      expect(testApi.list()).toBeDefined();

      // Should have request methods
      expect(testApi.request('test')).toBeDefined();
      expect(testApi.post('test')).toBeDefined();
    });

    it('should create requests with authentication', () => {
      class TestApi extends BaseApi {}

      const testApi = new TestApi();
      const request = testApi.request('api/test');

      expect(request.tokenManager).toBe(manager);
      expect(request.queue).toBe(testApi.queue);
    });
  });

  describe('relativeUri customization', () => {
    it('should allow custom relativeUri', () => {
      class ApiV2 extends BaseApi {
        public readonly relativeUri = 'api/v2';
      }

      const apiV2 = new ApiV2();
      expect(apiV2.relativeUri).toBe('api/v2');
    });

    it('should use relativeUri in URL generation', () => {
      class ApiV2 extends BaseApi {
        public readonly relativeUri = 'api/v2';
      }

      const apiV2 = new ApiV2();
      const url = apiV2.getFullUrl('users', '123');

      expect(url).toBe('api/v2/users/123');
    });
  });
});
