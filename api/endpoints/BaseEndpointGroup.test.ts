import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BaseEndpointGroup } from './BaseEndpointGroup';
import { FinRequest } from '../request/FinRequest';

describe('BaseEndpointGroup', () => {
  let endpoint: BaseEndpointGroup;

  beforeEach(() => {
    endpoint = new BaseEndpointGroup();
  });

  describe('constructor', () => {
    it('should create instance without parent', () => {
      const endpoint = new BaseEndpointGroup();
      expect(endpoint).toBeInstanceOf(BaseEndpointGroup);
    });

    it('should create instance with parent', () => {
      const parent = new BaseEndpointGroup();
      const child = new BaseEndpointGroup(parent);
      
      expect(child).toBeInstanceOf(BaseEndpointGroup);
    });

    it('should have empty relativeUri by default', () => {
      expect(endpoint.relativeUri).toBe('');
    });
  });

  describe('getFullUrl', () => {
    it('should return simple path when no parent', () => {
      const endpoint = new BaseEndpointGroup();
      const url = endpoint.getFullUrl('users', 'profile');
      
      expect(url).toBe('users/profile');
    });

    it('should combine with relativeUri when no parent', () => {
      class CustomEndpoint extends BaseEndpointGroup {
        public readonly relativeUri = 'api';
      }
      
      const endpoint = new CustomEndpoint();
      const url = endpoint.getFullUrl('users', 'list');
      
      expect(url).toBe('api/users/list');
    });

    it('should call parent getFullUrl when parent exists', () => {
      class ParentEndpoint extends BaseEndpointGroup {
        public readonly relativeUri = 'api';
      }
      
      class ChildEndpoint extends BaseEndpointGroup {
        public readonly relativeUri = 'users';
      }
      
      const parent = new ParentEndpoint();
      const child = new ChildEndpoint(parent);
      const url = child.getFullUrl('123', 'profile');
      
      expect(url).toBe('api/users/123/profile');
    });

    it('should handle nested hierarchy of 3+ levels', () => {
      class Level1 extends BaseEndpointGroup {
        public readonly relativeUri = 'api';
      }
      
      class Level2 extends BaseEndpointGroup {
        public readonly relativeUri = 'v1';
      }
      
      class Level3 extends BaseEndpointGroup {
        public readonly relativeUri = 'users';
      }
      
      const l1 = new Level1();
      const l2 = new Level2(l1);
      const l3 = new Level3(l2);
      
      expect(l3.getFullUrl('123', 'posts')).toBe('api/v1/users/123/posts');
    });

    it('should handle empty uri parts', () => {
      const url = endpoint.getFullUrl('users', '', 'profile');
      expect(url).toBe('users/profile');
    });

    it('should handle single uri part', () => {
      const url = endpoint.getFullUrl('users');
      expect(url).toBe('users');
    });

    it('should handle no uri parts', () => {
      const url = endpoint.getFullUrl();
      expect(url).toBe('');
    });
  });

  describe('withQuery', () => {
    it('should append query string to url', () => {
      const url = endpoint.withQuery('api/users', { page: 1, limit: 10 });
      expect(url).toBe('api/users?page=1&limit=10');
    });

    it('should handle single query parameter', () => {
      const url = endpoint.withQuery('api/users', { id: 123 });
      expect(url).toBe('api/users?id=123');
    });

    it('should handle empty query object', () => {
      const url = endpoint.withQuery('api/users', {});
      expect(url).toBe('api/users?');
    });

    it('should encode special characters', () => {
      const url = endpoint.withQuery('api/users', { email: 'test@example.com' });
      expect(url).toContain('test%40example.com');
    });

    it('should handle array parameters', () => {
      const url = endpoint.withQuery('api/users', { ids: [1, 2, 3] });
      expect(url).toContain('ids');
    });

    it('should handle null and undefined values', () => {
      const url = endpoint.withQuery('api/users', { name: 'John', age: null, city: undefined });
      expect(url).toContain('name=John');
    });

    it('should handle boolean values', () => {
      const url = endpoint.withQuery('api/users', { active: true, deleted: false });
      expect(url).toContain('active=true');
      expect(url).toContain('deleted=false');
    });
  });

  describe('CRUD operations', () => {
    describe('create', () => {
      it('should create POST request to base url', () => {
        const request = endpoint.create();
        
        expect(request).toBeInstanceOf(FinRequest);
        expect(request.params.method).toBe('post');
        expect(request.params.url).toBe('');
      });

      it('should use relativeUri for create', () => {
        class UsersEndpoint extends BaseEndpointGroup {
          public readonly relativeUri = 'users';
        }
        
        const users = new UsersEndpoint();
        const request = users.create();
        
        expect(request.params.url).toBe('users');
      });
    });

    describe('edit', () => {
      it('should create PATCH request with id', () => {
        const request = endpoint.edit('123');
        
        expect(request).toBeInstanceOf(FinRequest);
        expect(request.params.method).toBe('patch');
        expect(request.params.url).toBe('123');
      });

      it('should handle numeric id', () => {
        const request = endpoint.edit('456');
        expect(request.params.url).toBe('456');
      });
    });

    describe('delete', () => {
      it('should create DELETE request with id', () => {
        const request = endpoint.delete('123');
        
        expect(request).toBeInstanceOf(FinRequest);
        expect(request.params.method).toBe('delete');
        expect(request.params.url).toBe('123');
      });

      it('should handle string id', () => {
        const request = endpoint.delete('abc-def-123');
        expect(request.params.url).toBe('abc-def-123');
      });
    });

    describe('get', () => {
      it('should create GET request with id', () => {
        const request = endpoint.get('123');
        
        expect(request).toBeInstanceOf(FinRequest);
        expect(request.params.url).toBe('123');
      });

      it('should not set method (defaults to GET)', () => {
        const request = endpoint.get('123');
        expect(request.params.method).toBeUndefined();
      });
    });

    describe('list', () => {
      it('should create GET request to base url', () => {
        const request = endpoint.list();
        
        expect(request).toBeInstanceOf(FinRequest);
        expect(request.params.url).toBe('');
      });

      it('should use relativeUri for list', () => {
        class ProductsEndpoint extends BaseEndpointGroup {
          public readonly relativeUri = 'products';
        }
        
        const products = new ProductsEndpoint();
        const request = products.list();
        
        expect(request.params.url).toBe('products');
      });
    });
  });

  describe('HTTP method helpers', () => {
    describe('post', () => {
      it('should create POST request', () => {
        const request = endpoint.post('api/users');
        
        expect(request.params.method).toBe('post');
        expect(request.params.url).toBe('api/users');
      });
    });

    describe('patch', () => {
      it('should create PATCH request', () => {
        const request = endpoint.patch('api/users/123');
        
        expect(request.params.method).toBe('patch');
        expect(request.params.url).toBe('api/users/123');
      });
    });

    describe('put', () => {
      it('should create PUT request', () => {
        const request = endpoint.put('api/users/123');
        
        expect(request.params.method).toBe('put');
        expect(request.params.url).toBe('api/users/123');
      });
    });
  });

  describe('download', () => {
    it('should create download request', () => {
      const request = endpoint.download('api/users/export');
      
      expect(request).toBeInstanceOf(FinRequest);
      expect(request.params.url).toBe('api/users/export');
      expect(request.params.responseType).toBe('blob');
    });

    it('should use downloadCsv helper', () => {
      class DataEndpoint extends BaseEndpointGroup {
        public readonly relativeUri = 'data';
      }
      
      const data = new DataEndpoint();
      const request = data.downloadCsv();
      
      expect(request.params.url).toBe('data/download');
      expect(request.params.responseType).toBe('blob');
    });
  });

  describe('request', () => {
    it('should create basic request', () => {
      const request = endpoint.request('api/test');
      
      expect(request).toBeInstanceOf(FinRequest);
      expect(request.params.url).toBe('api/test');
    });

    it('should create new FinRequest instance each time', () => {
      const request1 = endpoint.request('url1');
      const request2 = endpoint.request('url2');
      
      expect(request1).not.toBe(request2);
      expect(request1.params.url).toBe('url1');
      expect(request2.params.url).toBe('url2');
    });
  });

  describe('real-world usage scenarios', () => {
    it('should handle REST API pattern', () => {
      class UsersApi extends BaseEndpointGroup {
        public readonly relativeUri = 'users';
      }
      
      const users = new UsersApi();
      
      // List users
      const listReq = users.list();
      expect(listReq.params.url).toBe('users');
      
      // Get user
      const getReq = users.get('123');
      expect(getReq.params.url).toBe('users/123');
      
      // Create user
      const createReq = users.create();
      expect(createReq.params.method).toBe('post');
      
      // Update user
      const updateReq = users.edit('123');
      expect(updateReq.params.method).toBe('patch');
      
      // Delete user
      const deleteReq = users.delete('123');
      expect(deleteReq.params.method).toBe('delete');
    });

    it('should handle nested resources', () => {
      class UsersApi extends BaseEndpointGroup {
        public readonly relativeUri = 'users';
      }
      
      class PostsApi extends BaseEndpointGroup {
        public readonly relativeUri = 'posts';
      }
      
      const users = new UsersApi();
      const posts = new PostsApi(users);
      
      const url = posts.getFullUrl('123', 'comments');
      expect(url).toBe('users/posts/123/comments');
    });

    it('should handle query parameters in list', () => {
      class ProductsApi extends BaseEndpointGroup {
        public readonly relativeUri = 'products';
        
        public search(query: string) {
          return this.list()
            .query({ q: query });
        }
      }
      
      const products = new ProductsApi();
      const request = products.search('laptop');
      
      expect(request.params.params).toEqual({ q: 'laptop' });
    });

    it('should handle file uploads', () => {
      class UploadsApi extends BaseEndpointGroup {
        public readonly relativeUri = 'uploads';
        
        public uploadFile(file: File) {
          return this.post(this.getFullUrl())
            .attachFile('file', file);
        }
      }
      
      const uploads = new UploadsApi();
      const mockFile = new File(['content'], 'test.txt');
      const request = uploads.uploadFile(mockFile);
      
      expect(request.params.url).toBe('uploads');
      expect(request.params.method).toBe('post');
    });

    it('should handle custom endpoints with query params', () => {
      class AnalyticsApi extends BaseEndpointGroup {
        public readonly relativeUri = 'analytics';
        
        public getReport(startDate: string, endDate: string) {
          const url = this.withQuery(this.getFullUrl('report'), {
            start: startDate,
            end: endDate
          });
          return this.request(url);
        }
      }
      
      const analytics = new AnalyticsApi();
      const request = analytics.getReport('2024-01-01', '2024-12-31');
      
      expect(request.params.url).toContain('analytics/report?');
      expect(request.params.url).toContain('start=2024-01-01');
      expect(request.params.url).toContain('end=2024-12-31');
    });
  });

  describe('inheritance and extension', () => {
    it('should allow extending with custom methods', () => {
      class CustomApi extends BaseEndpointGroup {
        public readonly relativeUri = 'custom';
        
        public customMethod(id: string) {
          return this.post(this.getFullUrl(id, 'action'));
        }
      }
      
      const api = new CustomApi();
      const request = api.customMethod('123');
      
      expect(request.params.url).toBe('custom/123/action');
      expect(request.params.method).toBe('post');
    });

    it('should maintain parent reference in extended classes', () => {
      class ParentApi extends BaseEndpointGroup {
        public readonly relativeUri = 'parent';
      }
      
      class ChildApi extends BaseEndpointGroup {
        public readonly relativeUri = 'child';
      }
      
      const parent = new ParentApi();
      const child = new ChildApi(parent);
      
      expect(child.getFullUrl('test')).toBe('parent/child/test');
    });
  });

  describe('edge cases', () => {
    it('should handle URL with slashes correctly', () => {
      const url = endpoint.getFullUrl('/users/', '/123/');
      expect(url).toBe('users/123/');
    });

    it('should handle empty relativeUri with parent', () => {
      class EmptyEndpoint extends BaseEndpointGroup {
        public readonly relativeUri = '';
      }
      
      const parent = new BaseEndpointGroup();
      const empty = new EmptyEndpoint(parent);
      
      const url = empty.getFullUrl('test');
      expect(url).toBe('test');
    });

    it('should handle special characters in IDs', () => {
      const request = endpoint.get('user-123_test@domain');
      expect(request.params.url).toBe('user-123_test@domain');
    });

    it('should handle numeric IDs as strings', () => {
      const request = endpoint.edit('999999');
      expect(request.params.url).toBe('999999');
    });
  });
});
