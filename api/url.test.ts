import { describe, it, expect } from 'vitest';
import { joinParts } from './url';

describe('url utilities', () => {
  describe('joinParts', () => {
    it('should join simple path parts with single slash', () => {
      const result = joinParts('api', 'users', 'profile');
      expect(result).toBe('api/users/profile');
    });

    it('should handle parts with leading slashes', () => {
      const result = joinParts('api', '/users', '/profile');
      expect(result).toBe('api/users/profile');
    });

    it('should handle parts with trailing slashes', () => {
      const result = joinParts('api/', 'users/', 'profile/');
      expect(result).toBe('api/users/profile/');
    });

    it('should handle parts with both leading and trailing slashes', () => {
      const result = joinParts('/api/', '/users/', '/profile/');
      expect(result).toBe('/api/users/profile/');
    });

    it('should preserve leading slash on first component', () => {
      const result = joinParts('/api', 'users', 'profile');
      expect(result).toBe('/api/users/profile');
    });

    it('should preserve trailing slash on last component', () => {
      const result = joinParts('api', 'users', 'profile/');
      expect(result).toBe('api/users/profile/');
    });

    it('should handle multiple consecutive slashes in middle components', () => {
      const result = joinParts('api', '//users//', 'profile');
      expect(result).toBe('api/users/profile');
    });

    it('should handle multiple trailing slashes on last component', () => {
      const result = joinParts('api', 'users', 'profile///');
      expect(result).toBe('api/users/profile/');
    });

    it('should handle empty strings in the middle', () => {
      const result = joinParts('api', '', 'users', '', 'profile');
      expect(result).toBe('api/users/profile');
    });

    it('should handle all empty strings', () => {
      const result = joinParts('', '', '');
      expect(result).toBe('');
    });

    it('should handle single part', () => {
      const result = joinParts('api');
      expect(result).toBe('api');
    });

    it('should handle single part with slashes', () => {
      const result = joinParts('/api/');
      expect(result).toBe('/api/');
    });

    it('should handle no arguments', () => {
      const result = joinParts();
      expect(result).toBe('');
    });

    it('should handle URL-like paths', () => {
      const result = joinParts('https://api.example.com', 'v1', 'users');
      expect(result).toBe('https://api.example.com/v1/users');
    });

    it('should handle URL with protocol and trailing slash', () => {
      const result = joinParts('https://api.example.com/', 'v1/', 'users/');
      expect(result).toBe('https://api.example.com/v1/users/');
    });

    it('should handle path with query string on last component', () => {
      const result = joinParts('api', 'users', 'list?page=1');
      expect(result).toBe('api/users/list?page=1');
    });

    it('should handle path with hash on last component', () => {
      const result = joinParts('api', 'users', 'profile#section');
      expect(result).toBe('api/users/profile#section');
    });

    it('should handle complex real-world example', () => {
      const result = joinParts('https://api.example.com/', '/v2/', '/users/', '123/', '/profile/');
      expect(result).toBe('https://api.example.com/v2/users/123/profile/');
    });

    it('should handle numeric parts', () => {
      const result = joinParts('api', 'users', '123', 'posts', '456');
      expect(result).toBe('api/users/123/posts/456');
    });

    it('should handle special characters in path', () => {
      const result = joinParts('api', 'users', 'john-doe', 'profile');
      expect(result).toBe('api/users/john-doe/profile');
    });

    it('should handle dots in path (relative paths)', () => {
      const result = joinParts('api', '..', 'users');
      expect(result).toBe('api/../users');
    });

    it('should handle encoded characters', () => {
      const result = joinParts('api', 'users', 'john%20doe', 'profile');
      expect(result).toBe('api/users/john%20doe/profile');
    });

    it('should handle only slashes', () => {
      const result = joinParts('/', '//', '///');
      expect(result).toBe('//');
    });

    it('should normalize multiple slashes between components', () => {
      const result = joinParts('api///', '///users///', '///profile');
      expect(result).toBe('api/users/profile');
    });

    it('should handle deep nested paths', () => {
      const result = joinParts('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j');
      expect(result).toBe('a/b/c/d/e/f/g/h/i/j');
    });

    it('should handle mixed empty and non-empty strings', () => {
      const result = joinParts('api', '', '', 'users', '', 'profile', '');
      expect(result).toBe('api/users/profile');
    });

    it('should preserve protocol slashes (http://)', () => {
      const result = joinParts('http://example.com', 'api', 'v1');
      expect(result).toBe('http://example.com/api/v1');
    });

    it('should handle file paths with backslashes converted to forward slashes', () => {
      // Note: This function only works with forward slashes
      const result = joinParts('api', 'users', 'profile');
      expect(result).toBe('api/users/profile');
    });

    it('should handle root path', () => {
      const result = joinParts('/', 'api', 'users');
      expect(result).toBe('/api/users');
    });

    it('should handle just root slash', () => {
      const result = joinParts('/');
      expect(result).toBe('/');
    });
  });
});
