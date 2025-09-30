import { describe, it, expect, vi } from 'vitest';
import { RequestErrorHandler } from './RequestErrorHandler';
import { ApiError } from '../errors/ApiError';
import { FinRequest } from './FinRequest';
import { FinResponse } from '../response/FinResponse';
import type { AxiosError } from 'axios';

class TestError extends ApiError {}
class OtherError extends ApiError {}

describe('RequestErrorHandler', () => {
  describe('constructor', () => {
    it('should create instance with error class and handler', () => {
      const handler = vi.fn();
      const errorHandler = new RequestErrorHandler(TestError, handler);

      expect(errorHandler.errorClass).toBe(TestError);
      expect(errorHandler.handler).toBe(handler);
    });

    it('should store handler function', () => {
      const mockHandler = async () => new FinResponse({ data: {}, headers: {}, status: 200 } as any);
      const errorHandler = new RequestErrorHandler(TestError, mockHandler);

      expect(errorHandler.handler).toBe(mockHandler);
    });
  });

  describe('handle', () => {
    it('should call handler when error matches errorClass', async () => {
      const mockResponse = new FinResponse({ data: { recovered: true }, headers: {}, status: 200 } as any);
      const mockHandler = vi.fn().mockResolvedValue(mockResponse);
      const errorHandler = new RequestErrorHandler(TestError, mockHandler);

      const request = new FinRequest('test-url');
      const errorData = {
        response: { 
          data: { 
            reason: 'test',
            name: 'TestError',
            description: 'Test error description'
          },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        } 
      };
      const error = new TestError(errorData);

      const result = await errorHandler.handle(request, error as any);

      expect(mockHandler).toHaveBeenCalledWith(request, error);
      expect(result).toBe(mockResponse);
    });

    it('should reject when error does not match errorClass', async () => {
      const mockHandler = vi.fn();
      const errorHandler = new RequestErrorHandler(TestError, mockHandler);

      const request = new FinRequest('test-url');
      const error = new OtherError({ response: { data: { reason: 'other' } } });

      await expect(errorHandler.handle(request, error as any)).rejects.toBe(error);
      expect(mockHandler).not.toHaveBeenCalled();
    });

    it('should reject when error is AxiosError but not ApiError', async () => {
      const mockHandler = vi.fn();
      const errorHandler = new RequestErrorHandler(TestError, mockHandler);

      const request = new FinRequest('test-url');
      const axiosError = {
        isAxiosError: true,
        response: { status: 400 }
      } as AxiosError;

      await expect(errorHandler.handle(request, axiosError)).rejects.toBe(axiosError);
      expect(mockHandler).not.toHaveBeenCalled();
    });

    it('should handle async handler correctly', async () => {
      const mockResponse = new FinResponse({ data: { success: true }, headers: {}, status: 200 } as any);
      const asyncHandler = vi.fn(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return mockResponse;
      });

      const errorHandler = new RequestErrorHandler(TestError, asyncHandler);
      const request = new FinRequest('test-url');
      const error = new TestError({ response: { data: { reason: 'async-test' } } });

      const result = await errorHandler.handle(request, error as any);

      expect(asyncHandler).toHaveBeenCalled();
      expect(result).toBe(mockResponse);
    });

    it('should preserve request object in handler call', async () => {
      let capturedRequest: FinRequest<any> | null = null;
      const mockHandler = vi.fn(async (req) => {
        capturedRequest = req;
        return new FinResponse({ data: {}, headers: {}, status: 200 } as any);
      });

      const errorHandler = new RequestErrorHandler(TestError, mockHandler);
      const request = new FinRequest('specific-url');
      request.params.method = 'post';
      const error = new TestError({ response: { data: {} } });

      await errorHandler.handle(request, error as any);

      expect(capturedRequest).toBe(request);
      expect(capturedRequest?.params.url).toBe('specific-url');
      expect(capturedRequest?.params.method).toBe('post');
    });

    it('should handle handler that rejects', async () => {
      const handlerError = new Error('Handler failed');
      const mockHandler = vi.fn().mockRejectedValue(handlerError);

      const errorHandler = new RequestErrorHandler(TestError, mockHandler);
      const request = new FinRequest('test-url');
      const error = new TestError({ response: { data: {} } });

      await expect(errorHandler.handle(request, error as any)).rejects.toBe(handlerError);
    });

    it('should work with different error types', async () => {
      class CustomApiError extends ApiError {
        public customProp = 'custom';
      }

      const mockResponse = new FinResponse({ data: {}, headers: {}, status: 200 } as any);
      const mockHandler = vi.fn().mockResolvedValue(mockResponse);
      const errorHandler = new RequestErrorHandler(CustomApiError, mockHandler);

      const request = new FinRequest('test-url');
      const errorData = {
        response: { 
          data: {
            reason: 'CUSTOM_ERROR',
            name: 'CustomApiError',
            description: 'Custom error'
          },
          status: 400,
          statusText: 'Bad Request',
          headers: {},
          config: {} as any
        } 
      };
      const error = new CustomApiError(errorData);

      await errorHandler.handle(request, error as any);

      expect(mockHandler).toHaveBeenCalledWith(request, error);
    });

    it('should handle multiple error handlers independently', async () => {
      const response1 = new FinResponse({ data: { handler: 1 }, headers: {}, status: 200 } as any);
      const response2 = new FinResponse({ data: { handler: 2 }, headers: {}, status: 200 } as any);

      const handler1 = vi.fn().mockResolvedValue(response1);
      const handler2 = vi.fn().mockResolvedValue(response2);

      const errorHandler1 = new RequestErrorHandler(TestError, handler1);
      const errorHandler2 = new RequestErrorHandler(OtherError, handler2);

      const request = new FinRequest('test-url');
      const testError = new TestError({ response: { data: {} } });
      const otherError = new OtherError({ response: { data: {} } });

      const result1 = await errorHandler1.handle(request, testError as any);
      const result2 = await errorHandler2.handle(request, otherError as any);

      expect(result1.data).toEqual({ handler: 1 });
      expect(result2.data).toEqual({ handler: 2 });
    });
  });

  describe('type safety', () => {
    it('should maintain generic type constraints', async () => {
      class CustomResponse extends FinResponse {
        public customField = 'test';
      }

      const mockResponse = new CustomResponse({ data: {}, headers: {}, status: 200 } as any);
      const mockHandler = vi.fn().mockResolvedValue(mockResponse);
      const errorHandler = new RequestErrorHandler<TestError, CustomResponse>(TestError, mockHandler);

      const request = new FinRequest<CustomResponse>('test-url');
      const error = new TestError({ response: { data: {} } });

      const result = await errorHandler.handle(request, error as any);

      expect(result).toBe(mockResponse);
      expect(result.customField).toBe('test');
    });
  });
});
