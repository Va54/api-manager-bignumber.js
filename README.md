# API & Token Manager Boilerplate

A robust, type-safe TypeScript boilerplate for API management and token authentication. This package provides a complete solution for handling HTTP requests, token management, and error handling in modern web applications.

## Features

- 🔐 **Token Management** - Secure JWT token handling with automatic refresh
- 🌐 **Type-Safe API Requests** - Fully typed HTTP client with TypeScript
- 🔄 **Request Queuing** - Smart request queue management
- ⚡ **Request Interceptors** - Customizable request/response interceptors
- 🛡️ **Error Handling** - Comprehensive error resolution system
- 📦 **Modular Architecture** - Easy to extend and customize

## Installation

```bash
npm install
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Install TypeScript (if not already in devDependencies):
```bash
npm install -D typescript
```

3. Build the project:
```bash
npm run build
```

## Configuration

Edit `config.ts` to set your API base URL and cookie domain:

```typescript
class Config {
    public COOKIE_DOMAIN = "yourdomain.com";
    public API_BASE_URL = "https://api.yourdomain.com";
}

export const config = new Config();
```

## Usage

### Token Manager

Create a custom token manager by extending the `TokenManager` class:

```typescript
import { TokenManager } from './tokenManager/TokenManager';

export class MyTokenManager extends TokenManager {
    protected keyNamePrefix = 'myapp'; // Prefix for localStorage/cookies keys

    public navigateToMainPage(): void {
        // Implement navigation logic (e.g., redirect to login page)
        window.location.href = '/login';
    }
}

const tokenManager = new MyTokenManager();
export default tokenManager;
```

### API Endpoints

Create custom API endpoint groups:

```typescript
import { EndpointGroup } from './api/endpoints/EndpointGroup';

export class UserApi extends EndpointGroup {
    public readonly relativeUri = "users";

    public getProfile() {
        return this.get("profile");
    }

    public updateProfile() {
        return this.patch("profile")
            .data({ name: "John Doe" });
    }

    public uploadAvatar(file: File) {
        return this.post(this.getFullUrl("avatar"))
            .attachFile("avatar", file);
    }
}
```

### Making Requests

```typescript
import { FinApi } from './api/endpoints/FinApi';
import tokenManager from './tokenManager/TokenManager';

const api = new FinApi();
api.tokenManager = tokenManager;

// Authenticated request
const response = await api.auth.login()
    .data({ email: "user@example.com", password: "password" });

// Authenticated GET request
const userApi = new UserApi(api);
const profile = await userApi.getProfile();

// POST request with data
await userApi.updateProfile()
    .data({ name: "Jane Doe" });

// Download file
await userApi.download("export")
    .then(response => {
        // Handle file download
    });
```

### Request Features

The `FinRequest` class provides a fluent API:

```typescript
api.request("/endpoint")
    .method("post")
    .data({ key: "value" })
    .query({ page: 1, limit: 10 })
    .withCredentials(true)
    .authenticate(tokenManager)
    .then(response => {
        console.log(response.data);
    });
```

### Error Handling

Define custom error handlers:

```typescript
import { UnauthorizedError } from './api/errors/errors';

api.request("/protected")
    .on(UnauthorizedError, async (request, error) => {
        // Handle unauthorized error (e.g., refresh token)
        const newTokens = await api.auth.refreshTokens();
        tokenManager.setAuthTokens(newTokens.data.access_token, newTokens.data.refresh_token);
        return request.copy(); // Retry request
    });
```

### Custom Interceptors

Create custom request interceptors:

```typescript
import { RequestInterceptor } from './api/request/RequestInterceptor';
import type { AxiosResponse } from 'axios';

export class LoggingInterceptor extends RequestInterceptor {
    public onResponse(response: AxiosResponse) {
        console.log('Response:', response);
        return response;
    }
}

// Use the interceptor
api.request("/endpoint")
    .interceptor(LoggingInterceptor);
```

## API Reference

### TokenManager Methods

- `setAuthTokens(accessToken, refreshToken)` - Store authentication tokens
- `removeAuthTokens()` - Clear authentication tokens
- `isUserAuthenticated()` - Check if user is authenticated
- `getAccessToken()` - Get current access token
- `getRefreshToken()` - Get current refresh token
- `checkIsTokenExpired(token)` - Check if token is expired
- `logout()` - Log out user and clear tokens

### FinRequest Methods

- `method(method)` - Set HTTP method
- `data(data)` - Set request body
- `query(params)` - Set query parameters
- `filter(params)` - Alias for query
- `form(formData)` - Set form data
- `attachFile(name, file)` - Attach file to request
- `authenticate(tokenManager)` - Add authentication
- `withCredentials(value)` - Set credentials flag
- `asDownload()` - Download file response
- `on(ErrorClass, handler)` - Add error handler
- `interceptor(InterceptorClass)` - Add interceptor

## Project Structure

```
mySetup/
├── api/
│   ├── endpoints/
│   │   ├── BaseEndpointGroup.ts
│   │   ├── EndpointGroup.ts
│   │   ├── FinApi.ts
│   │   └── RequestQueue.ts
│   ├── errors/
│   │   ├── ApiError.ts
│   │   ├── ErrorResolver.ts
│   │   └── errors.ts
│   ├── request/
│   │   ├── BaseRequestInterceptor.ts
│   │   ├── FinRequest.ts
│   │   ├── RenewTokenInterceptor.ts
│   │   ├── RequestErrorHandler.ts
│   │   └── RequestInterceptor.ts
│   ├── response/
│   │   ├── FileResponse.ts
│   │   └── FinResponse.ts
│   └── AuthApi.ts
├── tokenManager/
│   └── TokenManager.ts
├── config.ts
├── types.ts
├── index.ts
└── README.md
```

## Scripts

### Build
- `npm run build` - Build TypeScript to JavaScript
- `npm run build:watch` - Build in watch mode
- `npm run type-check` - Type check without emitting files

### Test
- `npm test` - Run tests in watch mode
- `npm run test:run` - Run all tests once (343 tests)
- `npm run test:token` - Run TokenManager tests (36 tests)
- `npm run test:url` - Run URL utilities tests (30 tests)
- `npm run test:response` - Run Response tests (28 tests)
- `npm run test:endpoints` - Run Endpoints tests (147 tests)
- `npm run test:request` - Run Request tests (44 tests)
- `npm run test:errors` - Run Errors tests (58 tests)
- `npm run test:ui` - Open Vitest UI
- `npm run test:coverage` - Run tests with coverage report

## License

Private - for internal use only

## Contributing

This is a team boilerplate. Feel free to extend and customize for your project needs.
