// S3 Client Hub - Main Application

class S3ClientHub {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.showWelcomeScreen();
    }

    setupEventListeners() {
        // Dashboard tab navigation
        document.querySelectorAll('.dashboard-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchDashboardTab(tab.dataset.tab);
            });
        });

        // Admin tab navigation
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchAdminTab(tab.dataset.tab);
            });
        });

        // Order confirmation modal close
        document.getElementById('close-order-modal').addEventListener('click', () => {
            document.getElementById('order-confirmation-modal').classList.add('hidden');
        });
    }

    showWelcomeScreen() {
        this.hideAllScreens();
        document.getElementById('welcome-screen').classList.remove('hidden');
    }

    showCustomerDashboard() {
        this.hideAllScreens();
        document.getElementById('customer-dashboard').classList.remove('hidden');
        
        // Load initial data
        customerManager.loadProducts();
        customerManager.loadServices();
        customerManager.loadOrders();
        customerManager.loadProfile();
        
        // Show products tab by default
        this.switchDashboardTab('products');
    }

    showAdminDashboard() {
        this.hideAllScreens();
        document.getElementById('admin-dashboard').classList.remove('hidden');
        
        // Load initial admin data
        adminManager.loadDashboardStats();
        adminManager.loadProducts();
        adminManager.loadServices();
        adminManager.loadOrders();
        adminManager.loadUsers();
        
        // Show overview tab by default
        this.switchAdminTab('overview');
    }

    hideAllScreens() {
        document.getElementById('welcome-screen').classList.add('hidden');
        document.getElementById('customer-dashboard').classList.add('hidden');
        document.getElementById('admin-dashboard').classList.add('hidden');
    }

    switchDashboardTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.dashboard-tab').forEach(tab => {
            tab.classList.remove('active', 'border-blue-500', 'text-blue-600');
            tab.classList.add('border-transparent');
        });

        // Activate current tab
        const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeTab) {
            activeTab.classList.add('active', 'border-blue-500', 'text-blue-600');
            activeTab.classList.remove('border-transparent');
        }

        // Hide all tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.add('hidden');
        });

        // Show selected tab content
        const tabContent = document.getElementById(`${tabName}-tab`);
        if (tabContent) {
            tabContent.classList.remove('hidden');
        }

        // Load data based on tab
        switch (tabName) {
            case 'products':
                customerManager.loadProducts();
                break;
            case 'services':
                customerManager.loadServices();
                break;
            case 'orders':
                customerManager.loadOrders();
                break;
            case 'profile':
                customerManager.loadProfile();
                break;
        }
    }

    switchAdminTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.classList.remove('active', 'border-blue-500', 'text-blue-600');
            tab.classList.add('border-transparent');
        });

        // Activate current tab
        const activeTab = document.querySelector(`[data-tab="${tabName}"]`);
        if (activeTab) {
            activeTab.classList.add('active', 'border-blue-500', 'text-blue-600');
            activeTab.classList.remove('border-transparent');
        }

        // Hide all admin tab content
        document.querySelectorAll('.admin-tab-content').forEach(content => {
            content.classList.add('hidden');
        });

        // Show selected tab content
        const tabContent = document.getElementById(`admin-${tabName}-tab`);
        if (tabContent) {
            tabContent.classList.remove('hidden');
        }

        // Load data based on tab
        switch (tabName) {
            case 'overview':
                adminManager.loadDashboardStats();
                break;
            case 'manage-products':
                adminManager.loadProducts();
                break;
            case 'manage-services':
                adminManager.loadServices();
                break;
            case 'manage-orders':
                adminManager.loadOrders();
                break;
            case 'manage-users':
                adminManager.loadUsers();
                break;
        }
    }

    showOrderConfirmation(orderNumber) {
        document.getElementById('order-id-display').textContent = orderNumber;
        document.getElementById('order-confirmation-modal').classList.remove('hidden');
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('hi-IN', {
            style: 'currency',
            currency: 'INR'
        }).format(amount);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('hi-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    generateId(prefix = 'item') {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    }

    generateOrderNumber() {
        const now = new Date();
        const year = now.getFullYear().toString().substr(-2);
        const month = (now.getMonth() + 1).toString().padStart(2, '0');
        const day = now.getDate().toString().padStart(2, '0');
        const time = now.getTime().toString().substr(-6);
        return `S3${year}${month}${day}${time}`;
    }

    showLoading() {
        document.getElementById('loading-spinner').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading-spinner').classList.add('hidden');
    }

    showNotification(message, type = 'success') {
        authManager.showNotification(message, type);
    }

    // Utility function to escape HTML
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Utility function to truncate text
    truncateText(text, maxLength = 100) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    }
}

// Utility functions for API calls
class ApiService {
    static async get(endpoint, params = {}) {
        try {
            const url = new URL(endpoint, window.location.origin);
            Object.keys(params).forEach(key => {
                if (params[key] !== null && params[key] !== undefined) {
                    url.searchParams.append(key, params[key]);
                }
            });
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API GET error:', error);
            throw error;
        }
    }

    static async post(endpoint, data) {
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API POST error:', error);
            throw error;
        }
    }

    static async put(endpoint, data) {
        try {
            const response = await fetch(endpoint, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API PUT error:', error);
            throw error;
        }
    }

    static async patch(endpoint, data) {
        try {
            const response = await fetch(endpoint, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('API PATCH error:', error);
            throw error;
        }
    }

    static async delete(endpoint) {
        try {
            const response = await fetch(endpoint, {
                method: 'DELETE'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            // DELETE may return empty response
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            }
            return { success: true };
        } catch (error) {
            console.error('API DELETE error:', error);
            throw error;
        }
    }
}

// Initialize the main application
window.app = new S3ClientHub();

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('S3 Client Hub initialized');
});