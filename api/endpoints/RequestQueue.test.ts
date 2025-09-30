import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RequestQueue } from './RequestQueue';

describe('RequestQueue', () => {
  let queue: RequestQueue;

  beforeEach(() => {
    queue = new RequestQueue();
  });

  describe('constructor', () => {
    it('should create instance with isBlocked false', () => {
      const queue = new RequestQueue();
      expect(queue).toBeInstanceOf(RequestQueue);
      expect(queue.isBlocked).toBe(false);
    });
  });

  describe('block and unblock', () => {
    it('should block the queue', () => {
      queue.block();
      expect(queue.isBlocked).toBe(true);
    });

    it('should unblock the queue', () => {
      queue.block();
      queue.unblock();
      expect(queue.isBlocked).toBe(false);
    });

    it('should toggle between blocked and unblocked states', () => {
      expect(queue.isBlocked).toBe(false);
      queue.block();
      expect(queue.isBlocked).toBe(true);
      queue.unblock();
      expect(queue.isBlocked).toBe(false);
      queue.block();
      expect(queue.isBlocked).toBe(true);
    });
  });

  describe('enqueue when not blocked', () => {
    it('should execute immediately when queue is not blocked', async () => {
      const mockExecutor = vi.fn().mockResolvedValue('result');

      const result = await queue.enqueue(mockExecutor);

      expect(mockExecutor).toHaveBeenCalled();
      expect(result).toBe('result');
    });

    it('should handle multiple requests when not blocked', async () => {
      const executor1 = vi.fn().mockResolvedValue('result1');
      const executor2 = vi.fn().mockResolvedValue('result2');
      const executor3 = vi.fn().mockResolvedValue('result3');

      const [result1, result2, result3] = await Promise.all([
        queue.enqueue(executor1),
        queue.enqueue(executor2),
        queue.enqueue(executor3),
      ]);

      expect(result1).toBe('result1');
      expect(result2).toBe('result2');
      expect(result3).toBe('result3');
      expect(executor1).toHaveBeenCalled();
      expect(executor2).toHaveBeenCalled();
      expect(executor3).toHaveBeenCalled();
    });

    it('should handle executor errors when not blocked', async () => {
      const error = new Error('Executor failed');
      const mockExecutor = vi.fn().mockRejectedValue(error);

      await expect(queue.enqueue(mockExecutor)).rejects.toBe(error);
    });
  });

  describe('enqueue when blocked', () => {
    it('should queue requests when blocked', async () => {
      queue.block();

      const executor1 = vi.fn().mockResolvedValue('result1');
      const executor2 = vi.fn().mockResolvedValue('result2');

      const promise1 = queue.enqueue(executor1);
      const promise2 = queue.enqueue(executor2);

      // Should not execute immediately
      expect(executor1).not.toHaveBeenCalled();
      expect(executor2).not.toHaveBeenCalled();

      // Unblock to execute
      queue.unblock();

      const [result1, result2] = await Promise.all([promise1, promise2]);

      expect(result1).toBe('result1');
      expect(result2).toBe('result2');
      expect(executor1).toHaveBeenCalled();
      expect(executor2).toHaveBeenCalled();
    });

    it('should execute queued requests in order when unblocked', async () => {
      const executionOrder: number[] = [];
      const executor1 = vi.fn(async () => {
        executionOrder.push(1);
        return 'result1';
      });
      const executor2 = vi.fn(async () => {
        executionOrder.push(2);
        return 'result2';
      });
      const executor3 = vi.fn(async () => {
        executionOrder.push(3);
        return 'result3';
      });

      queue.block();

      const promise1 = queue.enqueue(executor1);
      const promise2 = queue.enqueue(executor2);
      const promise3 = queue.enqueue(executor3);

      queue.unblock();

      await Promise.all([promise1, promise2, promise3]);

      expect(executionOrder).toEqual([1, 2, 3]);
    });

    it('should handle large queue', async () => {
      queue.block();

      const promises = [];
      for (let i = 0; i < 10; i++) {
        const executor = vi.fn().mockResolvedValue(`result${i}`);
        promises.push(queue.enqueue(executor));
      }

      queue.unblock();

      const results = await Promise.all(promises);

      expect(results).toHaveLength(10);
      results.forEach((result, i) => {
        expect(result).toBe(`result${i}`);
      });
    });
  });

  describe('unblock with error', () => {
    it('should reject all queued requests with error', async () => {
      queue.block();

      const executor1 = vi.fn().mockResolvedValue('result1');
      const executor2 = vi.fn().mockResolvedValue('result2');

      const promise1 = queue.enqueue(executor1);
      const promise2 = queue.enqueue(executor2);

      const error = new Error('Queue error');
      queue.unblock(error);

      await expect(promise1).rejects.toBe(error);
      await expect(promise2).rejects.toBe(error);

      // Executors should not be called
      expect(executor1).not.toHaveBeenCalled();
      expect(executor2).not.toHaveBeenCalled();
    });

    it('should reject all queued requests with specific error', async () => {
      queue.block();

      const promises = [];
      for (let i = 0; i < 5; i++) {
        promises.push(queue.enqueue(vi.fn().mockResolvedValue(`result${i}`)));
      }

      const customError = new Error('Custom queue error');
      queue.unblock(customError);

      for (const promise of promises) {
        await expect(promise).rejects.toBe(customError);
      }
    });

    it('should unblock queue even when rejecting with error', async () => {
      queue.block();
      const executor = vi.fn().mockResolvedValue('result');
      const promise = queue.enqueue(executor);

      const error = new Error('Test error');
      queue.unblock(error);

      expect(queue.isBlocked).toBe(false);
      await expect(promise).rejects.toBe(error);
    });
  });

  describe('mixed scenarios', () => {
    it('should handle requests added before and after blocking', async () => {
      const executor1 = vi.fn().mockResolvedValue('result1');
      const result1 = await queue.enqueue(executor1);
      expect(result1).toBe('result1');

      queue.block();

      const executor2 = vi.fn().mockResolvedValue('result2');
      const promise2 = queue.enqueue(executor2);

      expect(executor2).not.toHaveBeenCalled();

      queue.unblock();

      const result2 = await promise2;
      expect(result2).toBe('result2');
    });

    it('should clear queue after unblocking', async () => {
      queue.block();

      const executor1 = vi.fn().mockResolvedValue('result1');
      const executor2 = vi.fn().mockResolvedValue('result2');

      const promise1 = queue.enqueue(executor1);
      const promise2 = queue.enqueue(executor2);

      queue.unblock();

      await Promise.all([promise1, promise2]);

      // New requests should execute immediately
      const executor3 = vi.fn().mockResolvedValue('result3');
      const result3 = await queue.enqueue(executor3);

      expect(executor3).toHaveBeenCalled();
      expect(result3).toBe('result3');
    });

    it('should handle blocking multiple times', async () => {
      queue.block();
      queue.block(); // Block again while already blocked

      const executor = vi.fn().mockResolvedValue('result');
      const promise = queue.enqueue(executor);

      expect(executor).not.toHaveBeenCalled();

      queue.unblock();

      const result = await promise;
      expect(result).toBe('result');
    });

    it('should handle unblocking when not blocked', () => {
      expect(queue.isBlocked).toBe(false);
      queue.unblock(); // Should not cause issues
      expect(queue.isBlocked).toBe(false);
    });

    it('should handle async executors with delays', async () => {
      queue.block();

      const executor = vi.fn(async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return 'delayed-result';
      });

      const promise = queue.enqueue(executor);

      queue.unblock();

      const result = await promise;
      expect(result).toBe('delayed-result');
    });
  });

  describe('edge cases', () => {
    it('should handle empty queue unblock', () => {
      queue.block();
      queue.unblock();

      expect(queue.isBlocked).toBe(false);
    });

    it('should handle executor returning different types', async () => {
      const stringExecutor = vi.fn().mockResolvedValue('string');
      const numberExecutor = vi.fn().mockResolvedValue(123);
      const objectExecutor = vi.fn().mockResolvedValue({ key: 'value' });
      const arrayExecutor = vi.fn().mockResolvedValue([1, 2, 3]);

      const stringResult = await queue.enqueue(stringExecutor);
      const numberResult = await queue.enqueue(numberExecutor);
      const objectResult = await queue.enqueue(objectExecutor);
      const arrayResult = await queue.enqueue(arrayExecutor);

      expect(stringResult).toBe('string');
      expect(numberResult).toBe(123);
      expect(objectResult).toEqual({ key: 'value' });
      expect(arrayResult).toEqual([1, 2, 3]);
    });

    it('should handle executor returning undefined', async () => {
      const executor = vi.fn().mockResolvedValue(undefined);
      const result = await queue.enqueue(executor);

      expect(result).toBeUndefined();
    });

    it('should handle executor returning null', async () => {
      const executor = vi.fn().mockResolvedValue(null);
      const result = await queue.enqueue(executor);

      expect(result).toBeNull();
    });
  });

  describe('error handling in queue', () => {
    it('should handle individual executor failures when not blocked', async () => {
      const error1 = new Error('Error 1');
      const error2 = new Error('Error 2');

      const executor1 = vi.fn().mockRejectedValue(error1);
      const executor2 = vi.fn().mockRejectedValue(error2);

      await expect(queue.enqueue(executor1)).rejects.toBe(error1);
      await expect(queue.enqueue(executor2)).rejects.toBe(error2);
    });

    it('should not affect other requests when one fails', async () => {
      const error = new Error('Failed request');
      const failingExecutor = vi.fn().mockRejectedValue(error);
      const successExecutor = vi.fn().mockResolvedValue('success');

      await expect(queue.enqueue(failingExecutor)).rejects.toBe(error);
      const result = await queue.enqueue(successExecutor);

      expect(result).toBe('success');
    });
  });
});
