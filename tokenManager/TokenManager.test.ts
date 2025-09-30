import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { TokenManager } from './TokenManager';
import Cookies from 'js-cookie';

// Create a concrete implementation for testing
class TestTokenManager extends TokenManager {
    protected keyNamePrefix = 'test';
    public navigateToMainPageCalled = false;

    public navigateToMainPage(): void {
        this.navigateToMainPageCalled = true;
    }
}

// Mock Cookies
vi.mock('js-cookie', () => ({
    default: {
        get: vi.fn(),
        set: vi.fn(),
        remove: vi.fn(),
    }
}));

describe('TokenManager', () => {
    let tokenManager: TestTokenManager;
    
    // Mock localStorage
    const localStorageMock = (() => {
        let store: Record<string, string> = {};

        return {
            getItem: vi.fn((key: string) => store[key] || null),
            setItem: vi.fn((key: string, value: string) => {
                store[key] = value.toString();
            }),
            removeItem: vi.fn((key: string) => {
                delete store[key];
            }),
            clear: vi.fn(() => {
                store = {};
            }),
            get length() {
                return Object.keys(store).length;
            },
            key: vi.fn((index: number) => Object.keys(store)[index] || null)
        };
    })();

    // Mock sessionStorage
    const sessionStorageMock = (() => {
        let store: Record<string, string> = {};

        return {
            getItem: vi.fn((key: string) => store[key] || null),
            setItem: vi.fn((key: string, value: string) => {
                store[key] = value.toString();
            }),
            removeItem: vi.fn((key: string) => {
                delete store[key];
            }),
            clear: vi.fn(() => {
                store = {};
            }),
            get length() {
                return Object.keys(store).length;
            },
            key: vi.fn((index: number) => Object.keys(store)[index] || null)
        };
    })();

    beforeEach(() => {
        // Setup global mocks
        global.localStorage = localStorageMock as any;
        global.sessionStorage = sessionStorageMock as any;
        
        // Clear all mocks
        vi.clearAllMocks();
        localStorageMock.clear();
        sessionStorageMock.clear();
        
        tokenManager = new TestTokenManager();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    describe('Token Keys', () => {
        it('should generate correct access token key', () => {
            expect(tokenManager['accessTokenKey']).toBe('testAccessToken');
        });

        it('should generate correct refresh token key', () => {
            expect(tokenManager['refreshTokenKey']).toBe('testRefreshToken');
        });

        it('should generate correct next route key', () => {
            expect(tokenManager['nextRouteKey']).toBe('testNextRoute');
        });
    });

    describe('setAuthTokens and removeAuthTokens', () => {
        it('should set both access and refresh tokens', () => {
            const accessToken = 'access-token-123';
            const refreshToken = 'refresh-token-456';

            tokenManager.setAuthTokens(accessToken, refreshToken);

            expect(Cookies.set).toHaveBeenCalledWith('testAccessToken', accessToken, {
                domain: expect.any(String)
            });
            expect(localStorageMock.setItem).toHaveBeenCalledWith('testRefreshToken', refreshToken);
        });

        it('should remove both access and refresh tokens', () => {
            tokenManager.removeAuthTokens();

            expect(Cookies.remove).toHaveBeenCalledWith('testAccessToken', {
                domain: expect.any(String)
            });
            expect(localStorageMock.removeItem).toHaveBeenCalledWith('testRefreshToken');
        });
    });

    describe('checkTokenPresence', () => {
        it('should return false for undefined token', () => {
            expect(tokenManager.checkTokenPresence('undefined')).toBe(false);
        });

        it('should return false for null token', () => {
            expect(tokenManager.checkTokenPresence('null')).toBe(false);
        });

        it('should return false for empty string', () => {
            expect(tokenManager.checkTokenPresence('')).toBe(false);
        });

        it('should return the token for valid token', () => {
            const token = 'valid-token';
            expect(tokenManager.checkTokenPresence(token)).toBe(token);
        });
    });

    describe('checkIsTokenExpired', () => {
        it('should return true for empty token', () => {
            expect(tokenManager.checkIsTokenExpired('')).toBe(true);
        });

        it('should return true for expired token', () => {
            // Create an expired token (exp in the past)
            const expiredTime = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
            const expiredToken = createMockJWT({ exp: expiredTime });
            
            expect(tokenManager.checkIsTokenExpired(expiredToken)).toBe(true);
        });

        it('should return false for valid token', () => {
            // Create a valid token (exp in the future)
            const validTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
            const validToken = createMockJWT({ exp: validTime });
            
            expect(tokenManager.checkIsTokenExpired(validToken)).toBe(false);
        });

        it('should return false for token without exp claim', () => {
            const token = createMockJWT({});
            expect(tokenManager.checkIsTokenExpired(token)).toBe(false);
        });
    });

    describe('getTokenHalfwayPoint', () => {
        it('should return null for empty token', () => {
            expect(tokenManager.getTokenHalfwayPoint('')).toBe(null);
        });

        it('should calculate correct halfway point', () => {
            const now = Math.floor(Date.now() / 1000);
            const iat = now - 1000; // issued 1000 seconds ago
            const exp = now + 1000; // expires in 1000 seconds
            const token = createMockJWT({ iat, exp });

            const halfwayPoint = tokenManager.getTokenHalfwayPoint(token);
            expect(halfwayPoint).toBe(now); // Should be exactly now (halfway point)
        });

        it('should return null for token without iat or exp', () => {
            const token = createMockJWT({});
            expect(tokenManager.getTokenHalfwayPoint(token)).toBe(null);
        });
    });

    describe('checkIsTokenHalfwayPointExpired', () => {
        it('should return true for empty token', () => {
            expect(tokenManager.checkIsTokenHalfwayPointExpired('')).toBe(true);
        });

        it('should return true if halfway point has passed', () => {
            const now = Math.floor(Date.now() / 1000);
            const iat = now - 2000; // issued 2000 seconds ago
            const exp = now + 1000; // expires in 1000 seconds
            const token = createMockJWT({ iat, exp });

            // Halfway point would be at (now - 500), which has passed
            expect(tokenManager.checkIsTokenHalfwayPointExpired(token)).toBe(true);
        });

        it('should return false if halfway point has not passed', () => {
            const now = Math.floor(Date.now() / 1000);
            const iat = now - 500; // issued 500 seconds ago
            const exp = now + 1500; // expires in 1500 seconds
            const token = createMockJWT({ iat, exp });

            // Halfway point would be at (now + 500), which hasn't passed
            expect(tokenManager.checkIsTokenHalfwayPointExpired(token)).toBe(false);
        });

        it('should return true for token without exp or iat', () => {
            const token = createMockJWT({});
            expect(tokenManager.checkIsTokenHalfwayPointExpired(token)).toBe(true);
        });
    });

    describe('isUserAuthenticated', () => {
        it('should return false when no access token', () => {
            vi.mocked(Cookies.get).mockReturnValue(undefined);
            expect(tokenManager.isUserAuthenticated()).toBe(false);
        });

        it('should return false when access token is expired', () => {
            const expiredTime = Math.floor(Date.now() / 1000) - 3600;
            const expiredToken = createMockJWT({ exp: expiredTime });
            
            vi.mocked(Cookies.get).mockReturnValue(expiredToken);
            expect(tokenManager.isUserAuthenticated()).toBe(false);
        });

        it('should return true when access token is valid', () => {
            const validTime = Math.floor(Date.now() / 1000) + 3600;
            const validToken = createMockJWT({ exp: validTime });
            
            vi.mocked(Cookies.get).mockReturnValue(validToken);
            expect(tokenManager.isUserAuthenticated()).toBe(true);
        });

        it('should return false when token is "null" string', () => {
            vi.mocked(Cookies.get).mockReturnValue('null');
            expect(tokenManager.isUserAuthenticated()).toBe(false);
        });

        it('should return false when token is "undefined" string', () => {
            vi.mocked(Cookies.get).mockReturnValue('undefined');
            expect(tokenManager.isUserAuthenticated()).toBe(false);
        });
    });

    describe('getAccessToken and setAccessToken', () => {
        it('should get access token from cookies', () => {
            const token = 'test-access-token';
            vi.mocked(Cookies.get).mockReturnValue(token);

            const result = tokenManager.getAccessToken();
            expect(Cookies.get).toHaveBeenCalledWith('testAccessToken');
            expect(result).toBe(token);
        });

        it('should return null when no access token in cookies', () => {
            vi.mocked(Cookies.get).mockReturnValue(undefined);
            expect(tokenManager.getAccessToken()).toBe(null);
        });

        it('should set access token in cookies', () => {
            const token = 'new-access-token';
            tokenManager.setAccessToken(token);

            expect(Cookies.set).toHaveBeenCalledWith('testAccessToken', token, {
                domain: expect.any(String)
            });
        });
    });

    describe('getRefreshToken and setRefreshToken', () => {
        it('should get refresh token from localStorage', () => {
            const token = 'test-refresh-token';
            localStorageMock.setItem('testRefreshToken', token);

            const result = tokenManager.getRefreshToken();
            expect(result).toBe(token);
        });

        it('should set refresh token in localStorage', () => {
            const token = 'new-refresh-token';
            tokenManager.setRefreshToken(token);

            expect(localStorageMock.setItem).toHaveBeenCalledWith('testRefreshToken', token);
        });

        it('should remove refresh token from localStorage', () => {
            tokenManager.removeRefreshToken();
            expect(localStorageMock.removeItem).toHaveBeenCalledWith('testRefreshToken');
        });
    });

    describe('logout', () => {
        it('should remove auth tokens and navigate to main page', () => {
            tokenManager.logout();

            expect(Cookies.remove).toHaveBeenCalled();
            expect(localStorageMock.removeItem).toHaveBeenCalled();
            expect(tokenManager.navigateToMainPageCalled).toBe(true);
        });
    });

    describe('toLoginAsSession', () => {
        it('should switch to session storage and set tokens', () => {
            const accessToken = 'session-access-token';
            const refreshToken = 'session-refresh-token';

            tokenManager.toLoginAsSession(accessToken, refreshToken);

            expect(Cookies.set).toHaveBeenCalledWith('testAccessToken', accessToken, expect.any(Object));
            expect(sessionStorageMock.setItem).toHaveBeenCalledWith('testRefreshToken', refreshToken);
        });
    });

    describe('getCookiesSafe', () => {
        it('should return null for invalid token', () => {
            vi.mocked(Cookies.get).mockReturnValue('null');
            expect(tokenManager.getCookiesSafe('testKey')).toBe(null);
        });

        it('should return null for undefined token', () => {
            vi.mocked(Cookies.get).mockReturnValue(undefined);
            expect(tokenManager.getCookiesSafe('testKey')).toBe(null);
        });

        it('should return token for valid token', () => {
            const validToken = 'valid-token';
            vi.mocked(Cookies.get).mockReturnValue(validToken);
            expect(tokenManager.getCookiesSafe('testKey')).toBe(validToken);
        });
    });
});

// Helper function to create mock JWT tokens
function createMockJWT(payload: any): string {
    const header = { alg: 'HS256', typ: 'JWT' };
    const encodedHeader = btoa(JSON.stringify(header));
    const encodedPayload = btoa(JSON.stringify(payload));
    const signature = 'mock-signature';
    
    return `${encodedHeader}.${encodedPayload}.${signature}`;
}
