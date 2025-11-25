// assets/js/api.js - API Client for Frontend

const API_BASE_URL = 'http://localhost/pakjobs/api'; // Change to your API URL
// OR for production:
// const API_BASE_URL = 'https://yoursite.com/api';
class API {
    constructor() {
        this.baseURL = API_BASE_URL;
        this.token = this.getToken();
    }

    // Get token from localStorage
    getToken() {
        return localStorage.getItem('auth_token');
    }

    // Set token in localStorage
    setToken(token) {
        localStorage.setItem('auth_token', token);
        this.token = token;
    }

    // Remove token from localStorage
    removeToken() {
        localStorage.removeItem('auth_token');
        this.token = null;
    }

    // Get user data from localStorage
    getUser() {
        const user = localStorage.getItem('user_data');
        return user ? JSON.parse(user) : null;
    }

    // Set user data in localStorage
    setUser(userData) {
        localStorage.setItem('user_data', JSON.stringify(userData));
    }

    // Remove user data
    removeUser() {
        localStorage.removeItem('user_data');
    }

    // Check if user is authenticated
    isAuthenticated() {
        return !!this.token;
    }

    // Make HTTP request
    async request(endpoint, method = 'GET', data = null, isFormData = false) {
        const url = `${this.baseURL}${endpoint}`;
        
        const headers = {};
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        if (!isFormData && data) {
            headers['Content-Type'] = 'application/json';
        }

        const options = {
            method,
            headers
        };

        if (data) {
            options.body = isFormData ? data : JSON.stringify(data);
        }

        try {
            showLoader();
            
            const response = await fetch(url, options);
            const result = await response.json();

            hideLoader();

            if (!response.ok) {
                throw new Error(result.message || 'Request failed');
            }

            return result;
        } catch (error) {
            hideLoader();
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth endpoints
    async login(username, password) {
        const result = await this.request('/auth/login.php', 'POST', {
            username,
            password
        });

        if (result.status && result.data.token) {
            this.setToken(result.data.token);
            this.setUser(result.data.user);
        }

        return result;
    }

    async register(userData) {
        const result = await this.request('/auth/register.php', 'POST', userData);

        if (result.status && result.data.token) {
            this.setToken(result.data.token);
            this.setUser(result.data.user);
        }

        return result;
    }

    logout() {
        this.removeToken();
        this.removeUser();
        window.location.href = '/login.html';
    }

    // Jobs endpoints
    async createJob(jobData) {
        return await this.request('/jobs/create.php', 'POST', jobData);
    }

    async listJobs(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/jobs/list.php?${params}`);
    }

    async getJob(id) {
        return await this.request(`/jobs/detail.php?id=${id}`);
    }

    async updateJob(jobData) {
        return await this.request('/jobs/update.php', 'POST', jobData);
    }

    async deleteJob(id) {
        return await this.request(`/jobs/delete.php?id=${id}`, 'DELETE');
    }

    // Upload file
    async uploadFile(file, folder = 'general') {
        const formData = new FormData();
        formData.append('file', file);

        return await this.request(`/upload.php?folder=${folder}`, 'POST', formData, true);
    }

    // Blog endpoints
    async createBlogPost(postData) {
        return await this.request('/blog/create.php', 'POST', postData);
    }

    async listBlogPosts(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/blog/list.php?${params}`);
    }

    async getBlogPost(slug) {
        return await this.request(`/blog/detail.php?slug=${slug}`);
    }

    async updateBlogPost(postData) {
        return await this.request('/blog/update.php', 'POST', postData);
    }

    async deleteBlogPost(id) {
        return await this.request(`/blog/delete.php?id=${id}`, 'DELETE');
    }

    // Categories
    async getCategories() {
        return await this.request('/categories.php');
    }

    // SEO & Sitemap
    async updateSEO(seoData) {
        return await this.request('/seo.php', 'POST', seoData);
    }

    async generateSitemap() {
        return await this.request('/sitemap.php', 'POST');
    }
}

// Create global API instance
const api = new API();