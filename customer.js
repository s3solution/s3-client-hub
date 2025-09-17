// S3 Client Hub - Customer Dashboard Management

class CustomerManager {
    constructor() {
        this.cart = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Search functionality
        document.getElementById('product-search').addEventListener('input', (e) => {
            this.filterProducts(e.target.value);
        });

        document.getElementById('service-search').addEventListener('input', (e) => {
            this.filterServices(e.target.value);
        });

        document.getElementById('product-category').addEventListener('change', (e) => {
            this.filterProductsByCategory(e.target.value);
        });

        document.getElementById('order-status-filter').addEventListener('change', (e) => {
            this.filterOrdersByStatus(e.target.value);
        });

        // Profile form
        document.getElementById('profile-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateProfile();
        });
    }

    async loadProducts() {
        try {
            app.showLoading();

            const [productsResponse, categoriesResponse] = await Promise.all([
                ApiService.get('tables/products', { is_active: true }),
                ApiService.get('tables/categories', { type: 'product', is_active: true })
            ]);

            const products = productsResponse.data || [];
            const categories = categoriesResponse.data || [];

            // Load categories into dropdown
            this.loadProductCategories(categories);

            // Display products
            this.displayProducts(products);

            // Store for filtering
            this.allProducts = products;

        } catch (error) {
            console.error('Error loading products:', error);
            app.showNotification('प्रोडक्ट्स लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    loadProductCategories(categories) {
        const categorySelect = document.getElementById('product-category');
        categorySelect.innerHTML = '<option value="">All Categories</option>';
        
        categories.forEach(category => {
            categorySelect.innerHTML += `<option value="${category.name}">${category.name}</option>`;
        });
    }

    displayProducts(products) {
        const productsGrid = document.getElementById('products-grid');
        
        if (products.length === 0) {
            productsGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fas fa-box text-4xl text-gray-400 mb-4"></i>
                    <p class="text-gray-600">कोई प्रोडक्ट उपलब्ध नहीं है</p>
                </div>
            `;
            return;
        }

        productsGrid.innerHTML = products.map(product => `
            <div class="product-card fade-in">
                <div class="relative">
                    <img src="${product.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" 
                         alt="${app.escapeHtml(product.name)}" 
                         class="product-image">
                    ${product.featured ? '<div class="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 text-xs rounded">Featured</div>' : ''}
                    ${product.stock_quantity <= 5 ? '<div class="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs rounded">Low Stock</div>' : ''}
                </div>
                <div class="p-4">
                    <div class="mb-2">
                        <h3 class="font-semibold text-lg text-gray-800 mb-1">${app.escapeHtml(product.name)}</h3>
                        <p class="text-sm text-gray-600 mb-2">${app.truncateText(product.description, 80)}</p>
                        <div class="flex justify-between items-center mb-3">
                            <span class="text-lg font-bold text-blue-600">${app.formatCurrency(product.price)}</span>
                            <span class="text-sm text-gray-500">Stock: ${product.stock_quantity}</span>
                        </div>
                    </div>
                    
                    ${product.stock_quantity > 0 ? `
                        <div class="space-y-3">
                            <div class="quantity-selector">
                                <button type="button" class="quantity-btn" onclick="customerManager.changeQuantity('${product.id}', -1)">
                                    <i class="fas fa-minus"></i>
                                </button>
                                <input type="number" class="quantity-input" id="qty-${product.id}" value="1" min="1" max="${product.stock_quantity}">
                                <button type="button" class="quantity-btn" onclick="customerManager.changeQuantity('${product.id}', 1)">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <button onclick="customerManager.showOrderModal('product', '${product.id}')" 
                                    class="w-full btn-primary">
                                <i class="fas fa-shopping-cart mr-2"></i>Order Now
                            </button>
                        </div>
                    ` : `
                        <button disabled class="w-full bg-gray-300 text-gray-500 py-2 rounded-lg cursor-not-allowed">
                            Out of Stock
                        </button>
                    `}
                </div>
            </div>
        `).join('');
    }

    async loadServices() {
        try {
            app.showLoading();

            const response = await ApiService.get('tables/services', { is_active: true });
            const services = response.data || [];

            this.displayServices(services);
            this.allServices = services;

        } catch (error) {
            console.error('Error loading services:', error);
            app.showNotification('सर्विसेस लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    displayServices(services) {
        const servicesGrid = document.getElementById('services-grid');
        
        if (services.length === 0) {
            servicesGrid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="fas fa-cogs text-4xl text-gray-400 mb-4"></i>
                    <p class="text-gray-600">कोई सर्विस उपलब्ध नहीं है</p>
                </div>
            `;
            return;
        }

        servicesGrid.innerHTML = services.map(service => `
            <div class="service-card fade-in">
                <div class="relative">
                    <img src="${service.image_url || 'https://via.placeholder.com/300x200?text=No+Image'}" 
                         alt="${app.escapeHtml(service.name)}" 
                         class="service-image">
                    ${service.featured ? '<div class="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 text-xs rounded">Featured</div>' : ''}
                </div>
                <div class="p-4">
                    <div class="mb-4">
                        <h3 class="font-semibold text-lg text-gray-800 mb-1">${app.escapeHtml(service.name)}</h3>
                        <p class="text-sm text-gray-600 mb-2">${app.truncateText(service.description, 80)}</p>
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-lg font-bold text-blue-600">${app.formatCurrency(service.price)}</span>
                            <span class="text-sm text-gray-500">Duration: ${service.duration}</span>
                        </div>
                    </div>
                    
                    <div class="space-y-3">
                        <div class="quantity-selector">
                            <button type="button" class="quantity-btn" onclick="customerManager.changeQuantity('${service.id}', -1)">
                                <i class="fas fa-minus"></i>
                            </button>
                            <input type="number" class="quantity-input" id="qty-${service.id}" value="1" min="1" max="10">
                            <button type="button" class="quantity-btn" onclick="customerManager.changeQuantity('${service.id}', 1)">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <button onclick="customerManager.showOrderModal('service', '${service.id}')" 
                                class="w-full btn-primary">
                            <i class="fas fa-handshake mr-2"></i>Order Service
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    changeQuantity(itemId, change) {
        const qtyInput = document.getElementById(`qty-${itemId}`);
        const currentQty = parseInt(qtyInput.value);
        const newQty = Math.max(1, Math.min(parseInt(qtyInput.max) || 10, currentQty + change));
        qtyInput.value = newQty;
    }

    async showOrderModal(type, itemId) {
        try {
            app.showLoading();

            // Get item details
            const response = await ApiService.get(`tables/${type}s/${itemId}`);
            const item = response;

            const quantity = parseInt(document.getElementById(`qty-${itemId}`).value) || 1;
            const totalPrice = item.price * quantity;

            const modalHTML = `
                <div id="order-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                    <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                        <div class="flex justify-between items-center mb-4">
                            <h2 class="text-xl font-bold text-gray-800">Confirm Order</h2>
                            <button onclick="this.closest('#order-modal').remove()" class="text-gray-500 hover:text-gray-700">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        
                        <div class="mb-4">
                            <img src="${item.image_url || 'https://via.placeholder.com/100x100?text=No+Image'}" 
                                 alt="${app.escapeHtml(item.name)}" 
                                 class="w-20 h-20 object-cover rounded mx-auto mb-3">
                            <h3 class="font-semibold text-center">${app.escapeHtml(item.name)}</h3>
                            <p class="text-sm text-gray-600 text-center mt-1">${app.truncateText(item.description, 60)}</p>
                        </div>

                        <div class="bg-gray-50 p-4 rounded-lg mb-4">
                            <div class="flex justify-between items-center mb-2">
                                <span>Price per unit:</span>
                                <span class="font-semibold">${app.formatCurrency(item.price)}</span>
                            </div>
                            <div class="flex justify-between items-center mb-2">
                                <span>Quantity:</span>
                                <span class="font-semibold">${quantity}</span>
                            </div>
                            ${type === 'service' ? `
                                <div class="flex justify-between items-center mb-2">
                                    <span>Duration:</span>
                                    <span class="font-semibold">${item.duration}</span>
                                </div>
                            ` : ''}
                            <hr class="my-2">
                            <div class="flex justify-between items-center text-lg font-bold">
                                <span>Total Amount:</span>
                                <span class="text-blue-600">${app.formatCurrency(totalPrice)}</span>
                            </div>
                        </div>

                        <form id="order-form">
                            <div class="mb-4">
                                <label class="block text-gray-700 text-sm font-bold mb-2">
                                    Special Notes (Optional)
                                </label>
                                <textarea id="order-notes" class="form-input" rows="3" 
                                         placeholder="कोई विशेष आवश्यकता या निर्देश..."></textarea>
                            </div>
                            
                            <div class="flex justify-end space-x-4">
                                <button type="button" onclick="this.closest('#order-modal').remove()" 
                                        class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                                    Cancel
                                </button>
                                <button type="submit" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                                    <i class="fas fa-check mr-2"></i>Confirm Order
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHTML);

            // Setup form submission
            document.getElementById('order-form').addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitOrder(type, item, quantity);
            });

        } catch (error) {
            console.error('Error showing order modal:', error);
            app.showNotification('ऑर्डर मोडल खोलने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async submitOrder(type, item, quantity) {
        try {
            app.showLoading();

            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                app.showNotification('कृपया पहले लॉग इन करें', 'error');
                return;
            }

            const notes = document.getElementById('order-notes').value.trim();
            const totalAmount = item.price * quantity;
            const orderNumber = app.generateOrderNumber();

            // Create order
            const orderData = {
                id: app.generateId('order'),
                user_id: currentUser.id,
                order_number: orderNumber,
                total_amount: totalAmount,
                status: 'pending',
                notes: notes || '',
                tracking_info: '',
                delivery_date: null
            };

            const orderResponse = await ApiService.post('tables/orders', orderData);

            // Create order item
            const orderItemData = {
                id: app.generateId('item'),
                order_id: orderData.id,
                item_type: type,
                item_id: item.id,
                item_name: item.name,
                quantity: quantity,
                unit_price: item.price,
                total_price: totalAmount
            };

            await ApiService.post('tables/order_items', orderItemData);

            // Update product stock if it's a product
            if (type === 'product') {
                const newStock = Math.max(0, item.stock_quantity - quantity);
                await ApiService.patch(`tables/products/${item.id}`, {
                    stock_quantity: newStock
                });
            }

            // Close modal and show confirmation
            document.getElementById('order-modal').remove();
            app.showOrderConfirmation(orderNumber);

            // Refresh products/services to update stock
            if (type === 'product') {
                this.loadProducts();
            }

        } catch (error) {
            console.error('Error submitting order:', error);
            app.showNotification('ऑर्डर सबमिट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async loadOrders() {
        try {
            app.showLoading();

            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                return;
            }

            const [ordersResponse, itemsResponse] = await Promise.all([
                ApiService.get('tables/orders', { user_id: currentUser.id }),
                ApiService.get('tables/order_items')
            ]);

            const orders = ordersResponse.data || [];
            const allItems = itemsResponse.data || [];

            // Group items by order
            const orderItems = {};
            allItems.forEach(item => {
                if (!orderItems[item.order_id]) {
                    orderItems[item.order_id] = [];
                }
                orderItems[item.order_id].push(item);
            });

            this.displayOrders(orders, orderItems);
            this.allOrders = orders;
            this.allOrderItems = orderItems;

        } catch (error) {
            console.error('Error loading orders:', error);
            app.showNotification('ऑर्डर्स लोड करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    displayOrders(orders, orderItems) {
        const ordersContainer = document.getElementById('orders-list');
        
        if (orders.length === 0) {
            ordersContainer.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-shopping-cart text-4xl text-gray-400 mb-4"></i>
                    <p class="text-gray-600 mb-4">आपने अभी तक कोई ऑर्डर नहीं किया है</p>
                    <button onclick="app.switchDashboardTab('products')" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                        <i class="fas fa-shopping-cart mr-2"></i>अभी ऑर्डर करें
                    </button>
                </div>
            `;
            return;
        }

        ordersContainer.innerHTML = orders.map(order => {
            const items = orderItems[order.id] || [];
            const statusConfig = this.getOrderStatusConfig(order.status);
            
            return `
                <div class="order-card">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between p-4 border-b">
                        <div>
                            <h3 class="font-semibold text-lg">Order #${order.order_number}</h3>
                            <p class="text-sm text-gray-600">${app.formatDate(order.created_at)}</p>
                        </div>
                        <div class="mt-2 sm:mt-0">
                            <span class="status-badge status-${order.status}">
                                <i class="${statusConfig.icon} mr-1"></i>${statusConfig.label}
                            </span>
                        </div>
                    </div>
                    
                    <div class="p-4">
                        <div class="mb-3">
                            <h4 class="font-medium mb-2">Items:</h4>
                            <div class="space-y-2">
                                ${items.map(item => `
                                    <div class="flex justify-between items-center text-sm">
                                        <span>${app.escapeHtml(item.item_name)} (${item.item_type})</span>
                                        <span>Qty: ${item.quantity} × ${app.formatCurrency(item.unit_price)} = ${app.formatCurrency(item.total_price)}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        
                        ${order.notes ? `
                            <div class="mb-3">
                                <h4 class="font-medium mb-1">Notes:</h4>
                                <p class="text-sm text-gray-600">${app.escapeHtml(order.notes)}</p>
                            </div>
                        ` : ''}
                        
                        <div class="flex flex-col sm:flex-row sm:items-center justify-between pt-3 border-t">
                            <div class="text-lg font-bold text-blue-600">
                                Total: ${app.formatCurrency(order.total_amount)}
                            </div>
                            <div class="mt-2 sm:mt-0 space-x-2">
                                <button onclick="customerManager.trackOrder('${order.id}')" 
                                        class="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                                    <i class="fas fa-truck mr-1"></i>Track Order
                                </button>
                                ${order.status === 'pending' ? `
                                    <button onclick="customerManager.cancelOrder('${order.id}')" 
                                            class="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                                        <i class="fas fa-times mr-1"></i>Cancel
                                    </button>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    getOrderStatusConfig(status) {
        const configs = {
            pending: { label: 'Order Received', icon: 'fas fa-clock', color: 'yellow' },
            processing: { label: 'In Process', icon: 'fas fa-cog', color: 'blue' },
            shipped: { label: 'Shipped', icon: 'fas fa-truck', color: 'green' },
            delivered: { label: 'Delivered', icon: 'fas fa-check-circle', color: 'green' },
            cancelled: { label: 'Cancelled', icon: 'fas fa-times-circle', color: 'red' }
        };
        return configs[status] || configs.pending;
    }

    async trackOrder(orderId) {
        try {
            app.showLoading();

            const [orderResponse, itemsResponse] = await Promise.all([
                ApiService.get(`tables/orders/${orderId}`),
                ApiService.get('tables/order_items', { order_id: orderId })
            ]);

            const order = orderResponse;
            const items = itemsResponse.data || [];

            this.showOrderTrackingModal(order, items);

        } catch (error) {
            console.error('Error tracking order:', error);
            app.showNotification('ऑर्डर ट्रैकिंग में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    showOrderTrackingModal(order, items) {
        const statusSteps = [
            { key: 'pending', label: 'Order Received', description: 'आपका ऑर्डर प्राप्त हो गया है' },
            { key: 'processing', label: 'In Process', description: 'आपका ऑर्डर प्रोसेसिंग में है' },
            { key: 'shipped', label: 'Shipped', description: 'आपका ऑर्डर भेज दिया गया है' },
            { key: 'delivered', label: 'Delivered', description: 'आपका ऑर्डर डिलीवर हो गया है' }
        ];

        const currentStatusIndex = statusSteps.findIndex(step => step.key === order.status);

        const modalHTML = `
            <div id="tracking-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                <div class="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-screen overflow-y-auto">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-bold text-gray-800">Order Tracking</h2>
                        <button onclick="this.closest('#tracking-modal').remove()" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="mb-6">
                        <div class="bg-blue-50 p-4 rounded-lg">
                            <h3 class="font-semibold mb-2">Order #${order.order_number}</h3>
                            <p class="text-sm text-gray-600">Placed on: ${app.formatDate(order.created_at)}</p>
                            <p class="text-sm text-gray-600">Total: ${app.formatCurrency(order.total_amount)}</p>
                        </div>
                    </div>

                    <div class="mb-6">
                        <h4 class="font-semibold mb-3">Order Progress</h4>
                        <div class="order-timeline">
                            ${statusSteps.map((step, index) => `
                                <div class="timeline-item ${index <= currentStatusIndex ? 'active' : ''}" 
                                     ${index === statusSteps.length - 1 ? 'style="padding-bottom: 0;"' : ''}>
                                    <div class="flex items-start">
                                        <div class="flex-1">
                                            <div class="font-medium ${index <= currentStatusIndex ? 'text-green-600' : 'text-gray-400'}">
                                                ${step.label}
                                            </div>
                                            <div class="text-sm ${index <= currentStatusIndex ? 'text-gray-600' : 'text-gray-400'}">
                                                ${step.description}
                                            </div>
                                            ${index === currentStatusIndex && order.status !== 'delivered' ? `
                                                <div class="text-xs text-blue-600 font-medium mt-1">
                                                    <i class="fas fa-clock mr-1"></i>Current Status
                                                </div>
                                            ` : ''}
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    ${order.tracking_info ? `
                        <div class="mb-6">
                            <h4 class="font-semibold mb-2">Tracking Information</h4>
                            <p class="text-sm text-gray-600">${app.escapeHtml(order.tracking_info)}</p>
                        </div>
                    ` : ''}

                    <div class="mb-6">
                        <h4 class="font-semibold mb-2">Order Items</h4>
                        <div class="space-y-2">
                            ${items.map(item => `
                                <div class="flex justify-between items-center text-sm border-b pb-2">
                                    <span>${app.escapeHtml(item.item_name)} (${item.item_type})</span>
                                    <span>Qty: ${item.quantity} × ${app.formatCurrency(item.unit_price)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="flex justify-end">
                        <button onclick="this.closest('#tracking-modal').remove()" 
                                class="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    async cancelOrder(orderId) {
        if (!confirm('क्या आप वाकई इस ऑर्डर को कैंसल करना चाहते हैं?')) {
            return;
        }

        try {
            app.showLoading();

            // Update order status
            await ApiService.patch(`tables/orders/${orderId}`, { status: 'cancelled' });

            // Restore product stock if needed
            const itemsResponse = await ApiService.get('tables/order_items');
            const orderItems = itemsResponse.data.filter(item => item.order_id === orderId);

            for (const item of orderItems) {
                if (item.item_type === 'product') {
                    const productResponse = await ApiService.get(`tables/products/${item.item_id}`);
                    const product = productResponse;
                    
                    await ApiService.patch(`tables/products/${item.item_id}`, {
                        stock_quantity: product.stock_quantity + item.quantity
                    });
                }
            }

            this.loadOrders();
            this.loadProducts(); // Refresh to show updated stock
            app.showNotification('ऑर्डर सफलतापूर्वक कैंसल किया गया', 'success');

        } catch (error) {
            console.error('Error cancelling order:', error);
            app.showNotification('ऑर्डर कैंसल करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    async loadProfile() {
        try {
            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                return;
            }

            // Load full user data
            const response = await ApiService.get(`tables/users/${currentUser.id}`);
            const user = response;

            // Populate form
            document.getElementById('profile-name').value = user.name || '';
            document.getElementById('profile-email').value = user.email || '';
            document.getElementById('profile-phone').value = user.phone || '';
            document.getElementById('profile-company').value = user.company || '';

        } catch (error) {
            console.error('Error loading profile:', error);
            app.showNotification('प्रोफाइल लोड करने में त्रुटि', 'error');
        }
    }

    async updateProfile() {
        try {
            app.showLoading();

            const currentUser = authManager.getCurrentUser();
            if (!currentUser) {
                return;
            }

            const updatedData = {
                name: document.getElementById('profile-name').value.trim(),
                email: document.getElementById('profile-email').value.trim(),
                phone: document.getElementById('profile-phone').value.trim(),
                company: document.getElementById('profile-company').value.trim()
            };

            await ApiService.put(`tables/users/${currentUser.id}`, {
                ...currentUser,
                ...updatedData
            });

            // Update stored user data
            const newUserData = { ...currentUser, ...updatedData };
            localStorage.setItem('s3_user', JSON.stringify(newUserData));
            authManager.currentUser = newUserData;
            authManager.updateUI();

            app.showNotification('प्रोफाइल सफलतापूर्वक अपडेट की गई!', 'success');

        } catch (error) {
            console.error('Error updating profile:', error);
            app.showNotification('प्रोफाइल अपडेट करने में त्रुटि', 'error');
        } finally {
            app.hideLoading();
        }
    }

    // Filter functions
    filterProducts(searchTerm) {
        if (!this.allProducts) return;

        const filtered = this.allProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())
        );

        this.displayProducts(filtered);
    }

    filterProductsByCategory(category) {
        if (!this.allProducts) return;

        const filtered = category 
            ? this.allProducts.filter(product => product.category === category)
            : this.allProducts;

        this.displayProducts(filtered);
    }

    filterServices(searchTerm) {
        if (!this.allServices) return;

        const filtered = this.allServices.filter(service =>
            service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            service.description.toLowerCase().includes(searchTerm.toLowerCase())
        );

        this.displayServices(filtered);
    }

    filterOrdersByStatus(status) {
        if (!this.allOrders) return;

        const filtered = status 
            ? this.allOrders.filter(order => order.status === status)
            : this.allOrders;

        this.displayOrders(filtered, this.allOrderItems);
    }
}

// Initialize customer manager
window.customerManager = new CustomerManager();