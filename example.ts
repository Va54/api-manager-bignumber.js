/**
 * Example Usage of the API & Token Manager Boilerplate
 * 
 * This file demonstrates how to use the boilerplate in your project.
 */

import { EndpointGroup, TokenManager, api } from './index';

// 1. Create a custom Token Manager
class MyAppTokenManager extends TokenManager {
    protected keyNamePrefix = 'myapp';

    public navigateToMainPage(): void {
        // Implement your navigation logic here
        // For example, redirect to login page or home page
        console.log('Navigating to login page...');
        // window.location.href = '/login';
    }
}

const tokenManager = new MyAppTokenManager();

// 2. Create custom API endpoint groups
class UsersApi extends EndpointGroup {
    public readonly relativeUri = "users";

    // Get user profile
    public getProfile(userId: string) {
        return this.get(userId);
    }

    // Update user
    public updateUser(userId: string) {
        return this.patch(userId);
    }

    // List all users with pagination
    public listUsers(page: number = 1, perPage: number = 20) {
        return this.list()
            .page(page)
            .perPage(perPage);
    }

    // Delete user
    public deleteUser(userId: string) {
        return this.delete(userId);
    }

    // Upload user avatar
    public uploadAvatar(userId: string, file: File) {
        return this.post(this.getFullUrl(userId, 'avatar'))
            .attachFile('avatar', file);
    }
}

class ProductsApi extends EndpointGroup {
    public readonly relativeUri = "products";

    // Search products
    public search(query: string) {
        return this.list()
            .filter({ search: query });
    }

    // Create product
    public createProduct() {
        return this.create();
    }

    // Get product details
    public getProduct(productId: string) {
        return this.get(productId);
    }
}

// 3. Set up the main API with token manager
api.tokenManager = tokenManager;

// 4. Initialize your API endpoints
const usersApi = new UsersApi(api);
const productsApi = new ProductsApi(api);

// 5. Example: Login Flow
async function loginExample() {
    try {
        const response = await api.auth.login()
            .data({
                email: 'user@example.com',
                password: 'password123'
            });

        // Store tokens
        const { access_token, refresh_token } = response.data;
        tokenManager.setAuthTokens(access_token, refresh_token);

        console.log('Login successful!');
    } catch (error) {
        console.error('Login failed:', error);
    }
}

// 6. Example: Authenticated Request
async function getUserProfile() {
    try {
        const response = await usersApi.getProfile('123');
        console.log('User profile:', response.data);
    } catch (error) {
        console.error('Failed to get user profile:', error);
    }
}

// 7. Example: Create a new resource
async function createProduct() {
    try {
        const response = await productsApi.createProduct()
            .data({
                name: 'New Product',
                price: 99.99,
                description: 'A great product'
            });

        console.log('Product created:', response.data);
    } catch (error) {
        console.error('Failed to create product:', error);
    }
}

// 8. Example: Upload a file
async function uploadUserAvatar(userId: string, file: File) {
    try {
        const response = await usersApi.uploadAvatar(userId, file);
        console.log('Avatar uploaded:', response.data);
    } catch (error) {
        console.error('Failed to upload avatar:', error);
    }
}

// 9. Example: Pagination
async function listUsersWithPagination() {
    try {
        const response = await usersApi.listUsers(1, 20);
        console.log('Users:', response.data);
    } catch (error) {
        console.error('Failed to list users:', error);
    }
}

// 10. Example: Search with filters
async function searchProducts(searchQuery: string) {
    try {
        const response = await productsApi.search(searchQuery);
        console.log('Search results:', response.data);
    } catch (error) {
        console.error('Search failed:', error);
    }
}

// 11. Example: Download a file
async function downloadReport() {
    try {
        const response = await usersApi.download('report');
        // Handle file download
        console.log('Report downloaded:', response);
    } catch (error) {
        console.error('Failed to download report:', error);
    }
}

// 12. Example: Check authentication status
function checkAuth() {
    if (tokenManager.isUserAuthenticated()) {
        console.log('User is authenticated');
    } else {
        console.log('User is not authenticated');
        tokenManager.logout();
    }
}

// 13. Example: Logout
function logout() {
    tokenManager.logout();
    console.log('User logged out');
}

// Export for use in your app
export {
    tokenManager,
    usersApi,
    productsApi,
    loginExample,
    getUserProfile,
    createProduct,
    uploadUserAvatar,
    listUsersWithPagination,
    searchProducts,
    downloadReport,
    checkAuth,
    logout
};
