// S3 Client Hub - Admin Panel Management

class AdminManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Add product/service buttons
        document.getElementById('add-product-btn').addEventListener('click', () => {
            this.showAddProductModal();
        });

        document.getElementById('add-service-btn').addEventListener('click', () => {
            this.showAddServiceModal();
        });
    }

    async loadDashboardStats() {
        try {
            app.showLoading();

            const [usersData, productsData, servicesData, ordersData] = await Promise.all([
                ApiService.get('tables/users'),
                ApiService.get('tables/products'),
                ApiService.get('tables/services'),
                ApiService.get('tables/orders')
            ]);

            // Update stats display
            document.getElementById('total-users').textContent = usersData.total || 0;
            document.getElementById('total-products').textContent = productsData.total || 0;
            document.getElementById('total-services').textContent = servicesData.total || 0;
            document.getElementById('total-orders').textContent = ordersData.total || 0;

        } catch (error) {
            console.error('Error loading dashboard stats:', error);
            app.showNotification('डैशबोर्ड डेटा लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async loadProducts() {
        try {
            app.showLoading();

            const response = await ApiService.get('tables/products');
            const products = response.data || [];

            const productsListContainer = document.getElementById('admin-products-list');
            
            if (products.length === 0) {
                productsListContainer.innerHTML = `
                    <div class="p-8 text-center">
                        <i class="fas fa-box text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">कोई प्रोडक्ट नहीं मिला</p>
                        <button onclick="adminManager.showAddProductModal()" class="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                            <i class="fas fa-plus mr-2"></i>पहला प्रोडक्ट जोड़ें
                        </button>
                    </div>
                `;
                return;
            }

            const tableHTML = `
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${products.map(product => `
                            <tr>
                                <td>
                                    <img src="${product.image_url || 'https://via.placeholder.com/50x50?text=No+Image'}" 
                                         alt="${app.escapeHtml(product.name)}" 
                                         class="w-12 h-12 object-cover rounded">
                                </td>
                                <td>
                                    <div class="font-medium">${app.escapeHtml(product.name)}</div>
                                    <div class="text-sm text-gray-600">${app.truncateText(product.description || '', 50)}</div>
                                </td>
                                <td>${app.escapeHtml(product.category || 'N/A')}</td>
                                <td>${app.formatCurrency(product.price || 0)}</td>
                                <td>
                                    <span class="px-2 py-1 rounded text-sm ${product.stock_quantity > 10 ? 'bg-green-100 text-green-800' : product.stock_quantity > 0 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}">
                                        ${product.stock_quantity || 0}
                                    </span>
                                </td>
                                <td>
                                    <span class="px-2 py-1 rounded text-sm ${product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                                        ${product.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    <div class="flex space-x-2">
                                        <button onclick="adminManager.editProduct('${product.id}')" 
                                                class="text-blue-600 hover:text-blue-800">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button onclick="adminManager.deleteProduct('${product.id}')" 
                                                class="text-red-600 hover:text-red-800">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;

            productsListContainer.innerHTML = tableHTML;

        } catch (error) {
            console.error('Error loading products:', error);
            app.showNotification('प्रोडक्ट्स लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async loadServices() {
        try {
            app.showLoading();

            const response = await ApiService.get('tables/services');
            const services = response.data || [];

            const servicesListContainer = document.getElementById('admin-services-list');
            
            if (services.length === 0) {
                servicesListContainer.innerHTML = `
                    <div class="p-8 text-center">
                        <i class="fas fa-cogs text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">कोई सर्विस नहीं मिली</p>
                        <button onclick="adminManager.showAddServiceModal()" class="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                            <i class="fas fa-plus mr-2"></i>पहली सर्विस जोड़ें
                        </button>
                    </div>
                `;
                return;
            }

            const tableHTML = `
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Duration</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${services.map(service => `
                            <tr>
                                <td>
                                    <img src="${service.image_url || 'https://via.placeholder.com/50x50?text=No+Image'}" 
                                         alt="${app.escapeHtml(service.name)}" 
                                         class="w-12 h-12 object-cover rounded">
                                </td>
                                <td>
                                    <div class="font-medium">${app.escapeHtml(service.name)}</div>
                                    <div class="text-sm text-gray-600">${app.truncateText(service.description || '', 50)}</div>
                                </td>
                                <td>${app.escapeHtml(service.duration || 'N/A')}</td>
                                <td>${app.formatCurrency(service.price || 0)}</td>
                                <td>
                                    <span class="px-2 py-1 rounded text-sm ${service.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                                        ${service.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    <div class="flex space-x-2">
                                        <button onclick="adminManager.editService('${service.id}')" 
                                                class="text-blue-600 hover:text-blue-800">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button onclick="adminManager.deleteService('${service.id}')" 
                                                class="text-red-600 hover:text-red-800">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;

            servicesListContainer.innerHTML = tableHTML;

        } catch (error) {
            console.error('Error loading services:', error);
            app.showNotification('सर्विसेस लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async loadOrders() {
        try {
            app.showLoading();

            const [ordersResponse, usersResponse] = await Promise.all([
                ApiService.get('tables/orders'),
                ApiService.get('tables/users')
            ]);

            const orders = ordersResponse.data || [];
            const users = usersResponse.data || [];

            const ordersListContainer = document.getElementById('admin-orders-list');
            
            if (orders.length === 0) {
                ordersListContainer.innerHTML = `
                    <div class="p-8 text-center">
                        <i class="fas fa-shopping-cart text-4xl text-gray-400 mb-4"></i>
                        <p class="text-gray-600">कोई ऑर्डर नहीं मिला</p>
                    </div>
                `;
                return;
            }

            const tableHTML = `
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Amount</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${orders.map(order => {
                            const customer = users.find(u => u.id === order.user_id);
                            return `
                                <tr>
                                    <td>
                                        <div class="font-medium">${app.escapeHtml(order.order_number || order.id)}</div>
                                    </td>
                                    <td>
                                        <div class="font-medium">${app.escapeHtml(customer?.name || 'Unknown')}</div>
                                        <div class="text-sm text-gray-600">${app.escapeHtml(customer?.email || '')}</div>
                                    </td>
                                    <td>${app.formatCurrency(order.total_amount || 0)}</td>
                                    <td>
                                        <select onchange="adminManager.updateOrderStatus('${order.id}', this.value)" 
                                                class="px-2 py-1 rounded text-sm border status-badge status-${order.status}">
                                            <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>Order Received</option>
                                            <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>In Process</option>
                                            <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>Shipped</option>
                                            <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>Delivered</option>
                                            <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                                        </select>
                                    </td>
                                    <td>${app.formatDate(order.created_at)}</td>
                                    <td>
                                        <div class="flex space-x-2">
                                            <button onclick="adminManager.viewOrderDetails('${order.id}')" 
                                                    class="text-blue-600 hover:text-blue-800" title="View Details">
                                                <i class="fas fa-eye"></i>
                                            </button>
                                            <button onclick="adminManager.deleteOrder('${order.id}')" 
                                                    class="text-red-600 hover:text-red-800" title="Delete">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            `;

            ordersListContainer.innerHTML = tableHTML;

        } catch (error) {
            console.error('Error loading orders:', error);
            app.showNotification('ऑर्डर्स लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async loadUsers() {
        try {
            app.showLoading();

            const response = await ApiService.get('tables/users');
            const users = response.data || [];

            const usersListContainer = document.getElementById('admin-users-list');
            
            const tableHTML = `
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Company</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Last Login</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(user => `
                            <tr>
                                <td>
                                    <div class="font-medium">${app.escapeHtml(user.name)}</div>
                                </td>
                                <td>${app.escapeHtml(user.email)}</td>
                                <td>${app.escapeHtml(user.phone || 'N/A')}</td>
                                <td>${app.escapeHtml(user.company || 'N/A')}</td>
                                <td>
                                    <span class="px-2 py-1 rounded text-sm ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">
                                        ${user.role}
                                    </span>
                                </td>
                                <td>
                                    <span class="px-2 py-1 rounded text-sm ${user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                                        ${user.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>${user.last_login ? app.formatDate(user.last_login) : 'Never'}</td>
                                <td>
                                    <div class="flex space-x-2">
                                        <button onclick="adminManager.toggleUserStatus('${user.id}', ${!user.is_active})" 
                                                class="text-blue-600 hover:text-blue-800" 
                                                title="${user.is_active ? 'Deactivate' : 'Activate'}">
                                            <i class="fas fa-${user.is_active ? 'ban' : 'check'}"></i>
                                        </button>
                                        ${user.role !== 'admin' ? `
                                            <button onclick="adminManager.deleteUser('${user.id}')" 
                                                    class="text-red-600 hover:text-red-800" title="Delete">
                                                <i class="fas fa-trash"></i>
                                            </button>
                                        ` : ''}
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;

            usersListContainer.innerHTML = tableHTML;

        } catch (error) {
            console.error('Error loading users:', error);
            app.showNotification('यूज़र्स लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    // Product Management
    showAddProductModal() {
        this.showProductModal();
    }

    showProductModal(product = null) {
        const isEdit = !!product;
        const modalHTML = `
            <div id="product-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-screen overflow-y-auto">
                    <div class="flex justify-between items-center mb-4">
                        <h2 class="text-xl font-bold text-gray-800">${isEdit ? 'Edit Product' : 'Add New Product'}</h2>
                        <button onclick="this.closest('#product-modal').remove()" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="product-form" class="space-y-4">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">Product Name</label>
                                <input type="text" id="product-name" class="form-input" required value="${product?.name || ''}">
                            </div>
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">Category</label>
                                <input type="text" id="product-category" class="form-input" required value="${product?.category || ''}">
                            </div>
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-bold mb-2">Description</label>
                            <textarea id="product-description" class="form-input" rows="3" required>${product?.description || ''}</textarea>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">Price (₹)</label>
                                <input type="number" id="product-price" class="form-input" min="0" step="0.01" required value="${product?.price || ''}">
                            </div>
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">Stock Quantity</label>
                                <input type="number" id="product-stock" class="form-input" min="0" required value="${product?.stock_quantity || ''}">
                            </div>
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-bold mb-2">Image URL</label>
                            <input type="url" id="product-image" class="form-input" placeholder="https://example.com/image.jpg" value="${product?.image_url || ''}">
                        </div>
                        <div class="flex items-center space-x-4">
                            <label class="flex items-center">
                                <input type="checkbox" id="product-active" ${product?.is_active !== false ? 'checked' : ''}>
                                <span class="ml-2 text-sm text-gray-700">Active</span>
                            </label>
                            <label class="flex items-center">
                                <input type="checkbox" id="product-featured" ${product?.featured ? 'checked' : ''}>
                                <span class="ml-2 text-sm text-gray-700">Featured</span>
                            </label>
                        </div>
                        <div class="flex justify-end space-x-4 pt-4">
                            <button type="button" onclick="this.closest('#product-modal').remove()" 
                                    class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                                Cancel
                            </button>
                            <button type="submit" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                                ${isEdit ? 'Update' : 'Add'} Product
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Setup form submission
        document.getElementById('product-form').addEventListener('submit', (e) => {
            e.preventDefault();
            if (isEdit) {
                this.updateProduct(product.id);
            } else {
                this.createProduct();
            }
        });
    }

    async createProduct() {
        try {
            app.showLoading();

            const productData = {
                id: app.generateId('prod'),
                name: document.getElementById('product-name').value.trim(),
                category: document.getElementById('product-category').value.trim(),
                description: document.getElementById('product-description').value.trim(),
                price: parseFloat(document.getElementById('product-price').value),
                stock_quantity: parseInt(document.getElementById('product-stock').value),
                image_url: document.getElementById('product-image').value.trim(),
                is_active: document.getElementById('product-active').checked,
                featured: document.getElementById('product-featured').checked
            };

            await ApiService.post('tables/products', productData);
            
            document.getElementById('product-modal').remove();
            this.loadProducts();
            app.showNotification('प्रोडक्ट सफलतापूर्वक जोड़ा गया!', 'success');

        } catch (error) {
            console.error('Error creating product:', error);
            app.showNotification('प्रोडक्ट जोड़ने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async updateProduct(productId) {
        try {
            app.showLoading();

            const productData = {
                name: document.getElementById('product-name').value.trim(),
                category: document.getElementById('product-category').value.trim(),
                description: document.getElementById('product-description').value.trim(),
                price: parseFloat(document.getElementById('product-price').value),
                stock_quantity: parseInt(document.getElementById('product-stock').value),
                image_url: document.getElementById('product-image').value.trim(),
                is_active: document.getElementById('product-active').checked,
                featured: document.getElementById('product-featured').checked
            };

            await ApiService.put(`tables/products/${productId}`, productData);
            
            document.getElementById('product-modal').remove();
            this.loadProducts();
            app.showNotification('प्रोडक्ट सफलतापूर्वक अपडेट किया गया!', 'success');

        } catch (error) {
            console.error('Error updating product:', error);
            app.showNotification('प्रोडक्ट अपडेट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async editProduct(productId) {
        try {
            app.showLoading();
            const response = await ApiService.get(`tables/products/${productId}`);
            this.showProductModal(response);
        } catch (error) {
            console.error('Error fetching product:', error);
            app.showNotification('प्रोडक्ट डेटा लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async deleteProduct(productId) {
        if (!confirm('क्या आप वाकई इस प्रोडक्ट को डिलीट करना चाहते हैं?')) {
            return;
        }

        try {
            app.showLoading();
            await ApiService.delete(`tables/products/${productId}`);
            this.loadProducts();
            app.showNotification('प्रोडक्ट सफलतापूर्वक डिलीट किया गया!', 'success');
        } catch (error) {
            console.error('Error deleting product:', error);
            app.showNotification('प्रोडक्ट डिलीट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    // Service Management (Similar to Product Management)
    showAddServiceModal() {
        this.showServiceModal();
    }

    showServiceModal(service = null) {
        const isEdit = !!service;
        const modalHTML = `
            <div id="service-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-screen overflow-y-auto">
                    <div class="flex justify-between items-center mb-4">
                        <h2 class="text-xl font-bold text-gray-800">${isEdit ? 'Edit Service' : 'Add New Service'}</h2>
                        <button onclick="this.closest('#service-modal').remove()" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="service-form" class="space-y-4">
                        <div>
                            <label class="block text-gray-700 text-sm font-bold mb-2">Service Name</label>
                            <input type="text" id="service-name" class="form-input" required value="${service?.name || ''}">
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-bold mb-2">Description</label>
                            <textarea id="service-description" class="form-input" rows="3" required>${service?.description || ''}</textarea>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">Price (₹)</label>
                                <input type="number" id="service-price" class="form-input" min="0" step="0.01" required value="${service?.price || ''}">
                            </div>
                            <div>
                                <label class="block text-gray-700 text-sm font-bold mb-2">Duration</label>
                                <input type="text" id="service-duration" class="form-input" placeholder="e.g., 2-4 weeks" required value="${service?.duration || ''}">
                            </div>
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-bold mb-2">Image URL</label>
                            <input type="url" id="service-image" class="form-input" placeholder="https://example.com/image.jpg" value="${service?.image_url || ''}">
                        </div>
                        <div class="flex items-center space-x-4">
                            <label class="flex items-center">
                                <input type="checkbox" id="service-active" ${service?.is_active !== false ? 'checked' : ''}>
                                <span class="ml-2 text-sm text-gray-700">Active</span>
                            </label>
                            <label class="flex items-center">
                                <input type="checkbox" id="service-featured" ${service?.featured ? 'checked' : ''}>
                                <span class="ml-2 text-sm text-gray-700">Featured</span>
                            </label>
                        </div>
                        <div class="flex justify-end space-x-4 pt-4">
                            <button type="button" onclick="this.closest('#service-modal').remove()" 
                                    class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                                Cancel
                            </button>
                            <button type="submit" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                                ${isEdit ? 'Update' : 'Add'} Service
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Setup form submission
        document.getElementById('service-form').addEventListener('submit', (e) => {
            e.preventDefault();
            if (isEdit) {
                this.updateService(service.id);
            } else {
                this.createService();
            }
        });
    }

    async createService() {
        try {
            app.showLoading();

            const serviceData = {
                id: app.generateId('serv'),
                name: document.getElementById('service-name').value.trim(),
                description: document.getElementById('service-description').value.trim(),
                price: parseFloat(document.getElementById('service-price').value),
                duration: document.getElementById('service-duration').value.trim(),
                image_url: document.getElementById('service-image').value.trim(),
                is_active: document.getElementById('service-active').checked,
                featured: document.getElementById('service-featured').checked
            };

            await ApiService.post('tables/services', serviceData);
            
            document.getElementById('service-modal').remove();
            this.loadServices();
            app.showNotification('सर्विस सफलतापूर्वक जोड़ी गई!', 'success');

        } catch (error) {
            console.error('Error creating service:', error);
            app.showNotification('सर्विस जोड़ने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async updateService(serviceId) {
        try {
            app.showLoading();

            const serviceData = {
                name: document.getElementById('service-name').value.trim(),
                description: document.getElementById('service-description').value.trim(),
                price: parseFloat(document.getElementById('service-price').value),
                duration: document.getElementById('service-duration').value.trim(),
                image_url: document.getElementById('service-image').value.trim(),
                is_active: document.getElementById('service-active').checked,
                featured: document.getElementById('service-featured').checked
            };

            await ApiService.put(`tables/services/${serviceId}`, serviceData);
            
            document.getElementById('service-modal').remove();
            this.loadServices();
            app.showNotification('सर्विस सफलतापूर्वक अपडेट की गई!', 'success');

        } catch (error) {
            console.error('Error updating service:', error);
            app.showNotification('सर्विस अपडेट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async editService(serviceId) {
        try {
            app.showLoading();
            const response = await ApiService.get(`tables/services/${serviceId}`);
            this.showServiceModal(response);
        } catch (error) {
            console.error('Error fetching service:', error);
            app.showNotification('सर्विस डेटा लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async deleteService(serviceId) {
        if (!confirm('क्या आप वाकई इस सर्विस को डिलीट करना चाहते हैं?')) {
            return;
        }

        try {
            app.showLoading();
            await ApiService.delete(`tables/services/${serviceId}`);
            this.loadServices();
            app.showNotification('सर्विस सफलतापूर्वक डिलीट की गई!', 'success');
        } catch (error) {
            console.error('Error deleting service:', error);
            app.showNotification('सर्विस डिलीट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    // Order Management
    async updateOrderStatus(orderId, newStatus) {
        try {
            await ApiService.patch(`tables/orders/${orderId}`, { status: newStatus });
            app.showNotification('ऑर्डर स्टेटस सफलतापूर्वक अपडेट किया गया!', 'success');
        } catch (error) {
            console.error('Error updating order status:', error);
            app.showNotification('ऑर्डर स्टेटस अपडेट करने में त्रुटि', 'error');
            this.loadOrders(); // Reload to reset the dropdown
        }
    }

    async viewOrderDetails(orderId) {
        try {
            app.showLoading();
            
            const [orderResponse, itemsResponse] = await Promise.all([
                ApiService.get(`tables/orders/${orderId}`),
                ApiService.get('tables/order_items', { order_id: orderId })
            ]);

            const order = orderResponse;
            const items = itemsResponse.data || [];

            // Show order details modal
            this.showOrderDetailsModal(order, items);

        } catch (error) {
            console.error('Error viewing order details:', error);
            app.showNotification('ऑर्डर डिटेल्स लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    showOrderDetailsModal(order, items) {
        const modalHTML = `
            <div id="order-details-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                <div class="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-screen overflow-y-auto">
                    <div class="flex justify-between items-center mb-4">
                        <h2 class="text-xl font-bold text-gray-800">Order Details</h2>
                        <button onclick="this.closest('#order-details-modal').remove()" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <h3 class="font-semibold mb-2">Order Information</h3>
                            <p><strong>Order #:</strong> ${order.order_number || order.id}</p>
                            <p><strong>Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span></p>
                            <p><strong>Total Amount:</strong> ${app.formatCurrency(order.total_amount)}</p>
                            <p><strong>Date:</strong> ${app.formatDate(order.created_at)}</p>
                            ${order.notes ? `<p><strong>Notes:</strong> ${app.escapeHtml(order.notes)}</p>` : ''}
                        </div>
                    </div>

                    <div class="mb-6">
                        <h3 class="font-semibold mb-2">Order Items</h3>
                        <div class="overflow-x-auto">
                            <table class="w-full border-collapse border border-gray-300">
                                <thead>
                                    <tr class="bg-gray-50">
                                        <th class="border border-gray-300 px-4 py-2 text-left">Item</th>
                                        <th class="border border-gray-300 px-4 py-2 text-left">Type</th>
                                        <th class="border border-gray-300 px-4 py-2 text-left">Quantity</th>
                                        <th class="border border-gray-300 px-4 py-2 text-left">Unit Price</th>
                                        <th class="border border-gray-300 px-4 py-2 text-left">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${items.map(item => `
                                        <tr>
                                            <td class="border border-gray-300 px-4 py-2">${app.escapeHtml(item.item_name)}</td>
                                            <td class="border border-gray-300 px-4 py-2">${item.item_type}</td>
                                            <td class="border border-gray-300 px-4 py-2">${item.quantity}</td>
                                            <td class="border border-gray-300 px-4 py-2">${app.formatCurrency(item.unit_price)}</td>
                                            <td class="border border-gray-300 px-4 py-2">${app.formatCurrency(item.total_price)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div class="flex justify-end">
                        <button onclick="this.closest('#order-details-modal').remove()" 
                                class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    async deleteOrder(orderId) {
        if (!confirm('क्या आप वाकई इस ऑर्डर को डिलीट करना चाहते हैं?')) {
            return;
        }

        try {
            app.showLoading();
            
            // Delete order items first
            const itemsResponse = await ApiService.get('tables/order_items');
            const orderItems = itemsResponse.data.filter(item => item.order_id === orderId);
            
            for (const item of orderItems) {
                await ApiService.delete(`tables/order_items/${item.id}`);
            }

            // Delete the order
            await ApiService.delete(`tables/orders/${orderId}`);
            
            this.loadOrders();
            app.showNotification('ऑर्डर सफलतापूर्वक डिलीट किया गया!', 'success');
        } catch (error) {
            console.error('Error deleting order:', error);
            app.showNotification('ऑर्डर डिलीट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    // User Management
    async toggleUserStatus(userId, newStatus) {
        try {
            await ApiService.patch(`tables/users/${userId}`, { is_active: newStatus });
            this.loadUsers();
            app.showNotification('यूज़र स्टेटस सफलतापूर्वक अपडेट किया गया!', 'success');
        } catch (error) {
            console.error('Error updating user status:', error);
            app.showNotification('यूज़र स्टेटस अपडेट करने में त्रुटि', 'error');
        }
    }

    async deleteUser(userId) {
        if (!confirm('क्या आप वाकई इस यूज़र को डिलीट करना चाहते हैं?')) {
            return;
        }

        try {
            app.showLoading();
            await ApiService.delete(`tables/users/${userId}`);
            this.loadUsers();
            app.showNotification('यूज़र सफलतापूर्वक डिलीट किया गया!', 'success');
        } catch (error) {
            console.error('Error deleting user:', error);
            app.showNotification('यूज़र डिलीट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }
}

// Initialize admin manager
window.adminManager = new AdminManager();