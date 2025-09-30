import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { FileResponse } from './FileResponse';
import type { AxiosResponse } from 'axios';

// Mock DOM APIs
const mockCreateElement = vi.fn();
const mockAppendChild = vi.fn();
const mockRemove = vi.fn();
const mockClick = vi.fn();
const mockSetAttribute = vi.fn();
const mockCreateObjectURL = vi.fn();
const mockRevokeObjectURL = vi.fn();

describe('FileResponse', () => {
  let mockLink: any;

  beforeEach(() => {
    // Reset mocks
    vi.clearAllMocks();

    // Setup mock link element
    mockLink = {
      href: '',
      click: mockClick,
      remove: mockRemove,
      setAttribute: mockSetAttribute,
    };

    mockCreateElement.mockReturnValue(mockLink);
    mockCreateObjectURL.mockReturnValue('blob:mock-url-123');

    // Mock document and window
    global.document = {
      createElement: mockCreateElement,
      body: {
        appendChild: mockAppendChild,
      },
    } as any;

    global.window = {
      URL: {
        createObjectURL: mockCreateObjectURL,
        revokeObjectURL: mockRevokeObjectURL,
      },
    } as any;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('constructor', () => {
    it('should extend FinResponse and handle Blob data', () => {
      const blob = new Blob(['test content'], { type: 'text/plain' });
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: { 'content-type': 'application/octet-stream' },
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);

      expect(response.data).toBe(blob);
      expect(response.status).toBe(200);
    });
  });

  describe('save', () => {
    it('should create download link and trigger download', () => {
      const blob = new Blob(['test content'], { type: 'text/plain' });
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      response.save('test-file.txt');

      expect(mockCreateObjectURL).toHaveBeenCalledWith(blob);
      expect(mockCreateElement).toHaveBeenCalledWith('a');
      expect(mockLink.href).toBe('blob:mock-url-123');
      expect(mockSetAttribute).toHaveBeenCalledWith('download', 'test-file.txt');
      expect(mockAppendChild).toHaveBeenCalledWith(mockLink);
      expect(mockClick).toHaveBeenCalled();
      expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:mock-url-123');
      expect(mockRemove).toHaveBeenCalled();
    });

    it('should handle different file names', () => {
      const blob = new Blob(['content'], { type: 'application/pdf' });
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      response.save('document.pdf');

      expect(mockSetAttribute).toHaveBeenCalledWith('download', 'document.pdf');
    });

    it('should handle file names with special characters', () => {
      const blob = new Blob(['data']);
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      response.save('file-name_with-chars (1).txt');

      expect(mockSetAttribute).toHaveBeenCalledWith('download', 'file-name_with-chars (1).txt');
    });
  });

  describe('makePDF', () => {
    it('should create PDF download', async () => {
      const blob = new Blob(['PDF content'], { type: 'application/pdf' });
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.makePDF('report.pdf');

      expect(mockCreateObjectURL).toHaveBeenCalledWith(blob);
      expect(mockSetAttribute).toHaveBeenCalledWith('download', 'report.pdf');
      expect(mockClick).toHaveBeenCalled();
      expect(mockRevokeObjectURL).toHaveBeenCalled();
    });

    it('should handle PDF with specific naming', async () => {
      const blob = new Blob(['data']);
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.makePDF('invoice-2024.pdf');

      expect(mockSetAttribute).toHaveBeenCalledWith('download', 'invoice-2024.pdf');
    });
  });

  describe('saveCSV', () => {
    it('should convert JSON to CSV and download', async () => {
      const jsonData = {
        data: [
          { id: 1, name: 'John', age: 30 },
          { id: 2, name: 'Jane', age: 25 },
        ],
      };

      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' }) as any;
      blob.text = vi.fn().mockResolvedValue(jsonString);

      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.saveCSV('users.csv');

      expect(blob.text).toHaveBeenCalled();
      expect(mockSetAttribute).toHaveBeenCalledWith('download', 'users.csv');
      expect(mockClick).toHaveBeenCalled();
    });

    it('should handle empty data array in CSV', async () => {
      const jsonData = { data: [] };
      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' }) as any;
      blob.text = vi.fn().mockResolvedValue(jsonString);

      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.saveCSV('empty.csv');

      expect(mockClick).toHaveBeenCalled();
      expect(mockSetAttribute).toHaveBeenCalledWith('download', 'empty.csv');
    });

    it('should create proper CSV format from JSON data', async () => {
      const jsonData = {
        data: [
          { name: 'Alice', email: 'alice@example.com', role: 'admin' },
          { name: 'Bob', email: 'bob@example.com', role: 'user' },
        ],
      };

      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' }) as any;
      blob.text = vi.fn().mockResolvedValue(jsonString);

      // Mock the Blob constructor to capture CSV content
      const originalBlob = global.Blob;
      const csvBlobMock = vi.fn((content: any[], options: any) => {
        if (options?.type === 'text/csv') {
          // Verify CSV format
          const csvContent = content[0];
          expect(csvContent).toContain('name,email,role');
          expect(csvContent).toContain('Alice,alice@example.com,admin');
          expect(csvContent).toContain('Bob,bob@example.com,user');
        }
        return new originalBlob(content, options);
      });
      global.Blob = csvBlobMock as any;

      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.saveCSV('export.csv');

      expect(csvBlobMock).toHaveBeenCalledWith(
        expect.any(Array),
        { type: 'text/csv' }
      );

      global.Blob = originalBlob;
    });

    it('should handle CSV with different column sets', async () => {
      const jsonData = {
        data: [
          { id: 1, firstName: 'John', lastName: 'Doe' },
          { id: 2, firstName: 'Jane', lastName: 'Smith' },
        ],
      };

      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' }) as any;
      blob.text = vi.fn().mockResolvedValue(jsonString);

      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.saveCSV('names.csv');

      expect(mockClick).toHaveBeenCalled();
    });
  });

  describe('download cleanup', () => {
    it('should cleanup resources after download', () => {
      const blob = new Blob(['test']);
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      response.save('test.txt');

      // Verify cleanup
      expect(mockRevokeObjectURL).toHaveBeenCalledWith('blob:mock-url-123');
      expect(mockRemove).toHaveBeenCalled();
    });

    it('should cleanup resources after PDF download', async () => {
      const blob = new Blob(['pdf']);
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.makePDF('doc.pdf');

      expect(mockRevokeObjectURL).toHaveBeenCalled();
      expect(mockRemove).toHaveBeenCalled();
    });

    it('should cleanup resources after CSV download', async () => {
      const jsonData = { data: [{ a: 1 }] };
      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString]) as any;
      blob.text = vi.fn().mockResolvedValue(jsonString);

      const mockPayload: AxiosResponse = {
        data: blob,
        headers: {},
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);
      await response.saveCSV('data.csv');

      expect(mockRevokeObjectURL).toHaveBeenCalled();
      expect(mockRemove).toHaveBeenCalled();
    });
  });

  describe('inheritance', () => {
    it('should inherit properties from FinResponse', () => {
      const blob = new Blob(['content']);
      const mockPayload: AxiosResponse = {
        data: blob,
        headers: { 'content-disposition': 'attachment; filename="file.txt"' },
        status: 200,
        statusText: 'OK',
        config: {} as any,
      };

      const response = new FileResponse(mockPayload);

      expect(response.headers).toHaveProperty('content-disposition');
      expect(response.status).toBe(200);
    });
  });
});
