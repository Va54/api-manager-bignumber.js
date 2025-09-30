import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EndpointGroup } from './EndpointGroup';
import { TokenManager } from '../../tokenManager/TokenManager';
import { RequestQueue } from './RequestQueue';

class TestTokenManager extends TokenManager {
  protected keyNamePrefix = 'test';
  public navigateToMainPage(): void {
    // Test implementation
  }
}

describe('EndpointGroup', () => {
  let endpoint: EndpointGroup;
  let tokenManager: TestTokenManager;

  beforeEach(() => {
    endpoint = new EndpointGroup();
    tokenManager = new TestTokenManager();
  });

  describe('constructor', () => {
    it('should create instance without parent', () => {
      const endpoint = new EndpointGroup();
      expect(endpoint).toBeInstanceOf(EndpointGroup);
    });

    it('should create instance with parent', () => {
      const parent = new EndpointGroup();
      const child = new EndpointGroup(parent);

      expect(child).toBeInstanceOf(EndpointGroup);
    });

    it('should initialize request queue', () => {
      const endpoint = new EndpointGroup();
      expect(endpoint.queue).toBeInstanceOf(RequestQueue);
    });
  });

  describe('rootApi', () => {
    it('should return self when no parent', () => {
      const endpoint = new EndpointGroup();
      expect(endpoint.rootApi).toBe(endpoint);
    });

    it('should return parent when parent exists', () => {
      const parent = new EndpointGroup();
      const child = new EndpointGroup(parent);

      expect(child.rootApi).toBe(parent);
    });

    it('should traverse to root through multiple levels', () => {
      const root = new EndpointGroup();
      const level2 = new EndpointGroup(root);
      const level3 = new EndpointGroup(level2);
      const level4 = new EndpointGroup(level3);

      expect(level4.rootApi).toBe(root);
      expect(level3.rootApi).toBe(root);
      expect(level2.rootApi).toBe(root);
    });
  });

  describe('queue', () => {
    it('should return own queue when no parent', () => {
      const endpoint = new EndpointGroup();
      const queue = endpoint.queue;

      expect(queue).toBeInstanceOf(RequestQueue);
    });

    it('should return parent queue when parent exists', () => {
      const parent = new EndpointGroup();
      const child = new EndpointGroup(parent);

      expect(child.queue).toBe(parent.queue);
    });

    it('should share same queue across hierarchy', () => {
      const root = new EndpointGroup();
      const child1 = new EndpointGroup(root);
      const child2 = new EndpointGroup(root);
      const grandchild = new EndpointGroup(child1);

      expect(child1.queue).toBe(root.queue);
      expect(child2.queue).toBe(root.queue);
      expect(grandchild.queue).toBe(root.queue);
    });
  });

  describe('rootTokenManager', () => {
    it('should return undefined when no token manager set', () => {
      const endpoint = new EndpointGroup();
      expect(endpoint.rootTokenManager).toBeUndefined();
    });

    it('should return own token manager when set', () => {
      const endpoint = new EndpointGroup();
      endpoint.tokenManager = tokenManager;

      expect(endpoint.rootTokenManager).toBe(tokenManager);
    });

    it('should return parent token manager when own is not set', () => {
      const parent = new EndpointGroup();
      parent.tokenManager = tokenManager;

      const child = new EndpointGroup(parent);

      expect(child.rootTokenManager).toBe(tokenManager);
    });

    it('should prefer own token manager over parent', () => {
      const parentTokenManager = new TestTokenManager();
      const childTokenManager = new TestTokenManager();

      const parent = new EndpointGroup();
      parent.tokenManager = parentTokenManager;

      const child = new EndpointGroup(parent);
      child.tokenManager = childTokenManager;

      expect(child.rootTokenManager).toBe(childTokenManager);
    });

    it('should traverse to root to find token manager', () => {
      const root = new EndpointGroup();
      root.tokenManager = tokenManager;

      const level2 = new EndpointGroup(root);
      const level3 = new EndpointGroup(level2);

      expect(level3.rootTokenManager).toBe(tokenManager);
    });
  });

  describe('logoutHandler', () => {
    it('should return async function', () => {
      const handler = endpoint.logoutHandler();
      expect(typeof handler).toBe('function');
    });

    it('should call logout on token manager when executed', async () => {
      endpoint.tokenManager = tokenManager;
      const logoutSpy = vi.spyOn(tokenManager, 'logout');

      const handler = endpoint.logoutHandler();
      await handler();

      expect(logoutSpy).toHaveBeenCalled();
    });

    it('should not throw when no token manager', async () => {
      const handler = endpoint.logoutHandler();
      await expect(handler()).resolves.toBeUndefined();
    });

    it('should use root token manager', async () => {
      const parent = new EndpointGroup();
      parent.tokenManager = tokenManager;

      const child = new EndpointGroup(parent);
      const logoutSpy = vi.spyOn(tokenManager, 'logout');

      const handler = child.logoutHandler();
      await handler();

      expect(logoutSpy).toHaveBeenCalled();
    });
  });

  describe('withAccessToken', () => {
    it('should append access token to query string', () => {
      endpoint.tokenManager = tokenManager;
      vi.spyOn(tokenManager, 'getAccessToken').mockReturnValue('test-token-123');

      const url = endpoint.withAccessToken('api/users');

      expect(url).toContain('api/users?');
      expect(url).toContain('at=test-token-123');
    });

    it('should handle null token', () => {
      endpoint.tokenManager = tokenManager;
      vi.spyOn(tokenManager, 'getAccessToken').mockReturnValue(null);

      const url = endpoint.withAccessToken('api/users');

      expect(url).toContain('api/users?');
      expect(url).toContain('at=');
    });

    it('should handle no token manager', () => {
      const url = endpoint.withAccessToken('api/users');

      expect(url).toContain('api/users?');
      expect(url).toContain('at=');
    });

    it('should work with parent token manager', () => {
      const parent = new EndpointGroup();
      parent.tokenManager = tokenManager;

      const child = new EndpointGroup(parent);
      vi.spyOn(tokenManager, 'getAccessToken').mockReturnValue('parent-token');

      const url = child.withAccessToken('api/data');

      expect(url).toContain('at=parent-token');
    });
  });

  describe('request', () => {
    it('should create request with queue', () => {
      const request = endpoint.request('api/test');

      expect(request.queue).toBe(endpoint.queue);
    });

    it('should create request with token manager', () => {
      endpoint.tokenManager = tokenManager;
      const request = endpoint.request('api/test');

      expect(request.tokenManager).toBe(tokenManager);
    });

    it('should create request without token manager when not set', () => {
      const request = endpoint.request('api/test');

      expect(request.tokenManager).toBeUndefined();
    });

    it('should use parent token manager', () => {
      const parent = new EndpointGroup();
      parent.tokenManager = tokenManager;

      const child = new EndpointGroup(parent);
      const request = child.request('api/test');

      expect(request.tokenManager).toBe(tokenManager);
    });

    it('should create request with proper URL', () => {
      const request = endpoint.request('api/users/123');

      expect(request.params.url).toBe('api/users/123');
    });
  });

  describe('unauthorizedRequest', () => {
    it('should create request without queue and authentication', () => {
      endpoint.tokenManager = tokenManager;
      const request = endpoint.unauthorizedRequest('api/public');

      expect(request.queue).toBeNull();
      expect(request.tokenManager).toBeUndefined();
    });

    it('should create basic request from parent class', () => {
      const request = endpoint.unauthorizedRequest('api/test');

      expect(request.params.url).toBe('api/test');
    });

    it('should not authenticate even with token manager set', () => {
      endpoint.tokenManager = tokenManager;
      const request = endpoint.unauthorizedRequest('api/public');

      expect(request.tokenManager).toBeUndefined();
    });
  });

  describe('inheritance from BaseEndpointGroup', () => {
    it('should have all CRUD methods', () => {
      expect(endpoint.create).toBeDefined();
      expect(endpoint.edit).toBeDefined();
      expect(endpoint.delete).toBeDefined();
      expect(endpoint.get).toBeDefined();
      expect(endpoint.list).toBeDefined();
    });

    it('should have HTTP method helpers', () => {
      expect(endpoint.post).toBeDefined();
      expect(endpoint.patch).toBeDefined();
      expect(endpoint.put).toBeDefined();
    });

    it('should have utility methods', () => {
      expect(endpoint.getFullUrl).toBeDefined();
      expect(endpoint.withQuery).toBeDefined();
      expect(endpoint.download).toBeDefined();
    });
  });

  describe('real-world usage', () => {
    it('should create authenticated API endpoint', () => {
      class UsersApi extends EndpointGroup {
        public readonly relativeUri = 'users';
      }

      const api = new EndpointGroup();
      api.tokenManager = tokenManager;

      const users = new UsersApi(api);

      expect(users.rootTokenManager).toBe(tokenManager);
      expect(users.queue).toBe(api.queue);
    });

    it('should handle nested resources with shared queue', () => {
      const api = new EndpointGroup();
      const users = new EndpointGroup(api);
      const posts = new EndpointGroup(users);

      expect(posts.queue).toBe(users.queue);
      expect(users.queue).toBe(api.queue);
    });

    it('should create request with all configurations', () => {
      endpoint.tokenManager = tokenManager;
      vi.spyOn(tokenManager, 'getAccessToken').mockReturnValue('token-123');

      const request = endpoint.request('api/users');

      expect(request.queue).toBe(endpoint.queue);
      expect(request.tokenManager).toBe(tokenManager);
    });
  });
});
