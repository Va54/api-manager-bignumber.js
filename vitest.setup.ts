import { vi } from 'vitest';

// Mock browser APIs that might not be available in test environment
global.btoa = global.btoa || ((str: string) => Buffer.from(str).toString('base64'));
global.atob = global.atob || ((str: string) => Buffer.from(str, 'base64').toString());
