// S3 Client Hub - Authentication System

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.isLoggedIn = false;
        this.init();
    }

    init() {
        // Check if user is already logged in
        this.checkLoginStatus();
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form
        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Modal controls
        document.getElementById('login-btn').addEventListener('click', () => {
            this.showLoginModal();
        });

        document.getElementById('register-btn').addEventListener('click', () => {
            this.showRegisterModal();
        });

        document.getElementById('welcome-login').addEventListener('click', () => {
            this.showLoginModal();
        });

        document.getElementById('welcome-register').addEventListener('click', () => {
            this.showRegisterModal();
        });

        // Switch between modals
        document.getElementById('switch-to-register').addEventListener('click', () => {
            this.hideLoginModal();
            this.showRegisterModal();
        });

        document.getElementById('switch-to-login').addEventListener('click', () => {
            this.hideRegisterModal();
            this.showLoginModal();
        });

        // Close modals
        document.querySelectorAll('.close-modal').forEach(btn => {
            btn.addEventListener('click', () => {
                this.hideAllModals();
            });
        });

        // Close modal on background click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('fixed') && e.target.classList.contains('inset-0')) {
                this.hideAllModals();
            }
        });
    }

    async handleLogin() {
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showNotification('कृपया सभी फ़ील्ड भरें', 'error');
            return;
        }

        try {
            this.showLoading();
            
            // Fetch users from API
            const response = await fetch('tables/users');
            const data = await response.json();
            
            // Find user by email or phone
            const user = data.data.find(u => 
                (u.email === email || u.phone === email) && u.password === password && u.is_active
            );

            if (user) {
                // Update last login
                await this.updateLastLogin(user.id);
                
                // Set current user
                this.currentUser = user;
                this.isLoggedIn = true;
                
                // Store in localStorage
                localStorage.setItem('s3_user', JSON.stringify({
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }));

                this.hideAllModals();
                this.updateUI();
                this.showNotification('सफलतापूर्वक लॉग इन हो गए!', 'success');
                
                // Redirect based on role
                if (user.role === 'admin') {
                    app.showAdminDashboard();
                } else {
                    app.showCustomerDashboard();
                }
            } else {
                this.showNotification('गलत ईमेल/फ़ोन या पासवर्ड', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('लॉग इन करने में त्रुटि', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async handleRegister() {
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const phone = document.getElementById('register-phone').value.trim();
        const company = document.getElementById('register-company').value.trim();
        const password = document.getElementById('register-password').value;

        if (!name || !email || !phone || !password) {
            this.showNotification('कृपया सभी आवश्यक फ़ील्ड भरें', 'error');
            return;
        }

        if (password.length < 6) {
            this.showNotification('पासवर्ड कम से कम 6 अक्षर का होना चाहिए', 'error');
            return;
        }

        try {
            this.showLoading();

            // Check if user already exists
            const checkResponse = await fetch('tables/users');
            const checkData = await checkResponse.json();
            
            const existingUser = checkData.data.find(u => u.email === email || u.phone === phone);
            if (existingUser) {
                this.showNotification('इस ईमेल या फ़ोन से पहले से अकाउंट है', 'error');
                return;
            }

            // Create new user
            const newUser = {
                id: 'user_' + Date.now(),
                name: name,
                email: email,
                phone: phone,
                company: company || '',
                password: password,
                role: 'customer',
                is_active: true,
                last_login: new Date().toISOString()
            };

            const response = await fetch('tables/users', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newUser)
            });

            if (response.ok) {
                this.showNotification('सफलतापूर्वक रजिस्टर हो गए! अब लॉग इन करें', 'success');
                this.hideRegisterModal();
                this.showLoginModal();
                
                // Clear register form
                document.getElementById('register-form').reset();
            } else {
                this.showNotification('रजिस्ट्रेशन में त्रुटि', 'error');
            }
        } catch (error) {
            console.error('Register error:', error);
            this.showNotification('रजिस्ट्रेशन में त्रुटि', 'error');
        } finally {
            this.hideLoading();
        }
    }

    async updateLastLogin(userId) {
        try {
            await fetch(`tables/users/${userId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    last_login: new Date().toISOString()
                })
            });
        } catch (error) {
            console.log('Could not update last login:', error);
        }
    }

    handleLogout() {
        this.currentUser = null;
        this.isLoggedIn = false;
        localStorage.removeItem('s3_user');
        
        this.updateUI();
        app.showWelcomeScreen();
        this.showNotification('सफलतापूर्वक लॉग आउट हो गए', 'success');
    }

    checkLoginStatus() {
        const stored = localStorage.getItem('s3_user');
        if (stored) {
            try {
                this.currentUser = JSON.parse(stored);
                this.isLoggedIn = true;
                this.updateUI();
                
                // Redirect based on role
                if (this.currentUser.role === 'admin') {
                    app.showAdminDashboard();
                } else {
                    app.showCustomerDashboard();
                }
            } catch (error) {
                localStorage.removeItem('s3_user');
            }
        }
    }

    updateUI() {
        const userMenu = document.getElementById('user-menu');
        const authMenu = document.getElementById('auth-menu');
        const usernameDisplay = document.getElementById('username-display');

        if (this.isLoggedIn && this.currentUser) {
            userMenu.classList.remove('hidden');
            authMenu.classList.add('hidden');
            usernameDisplay.textContent = `नमस्ते, ${this.currentUser.name}`;
        } else {
            userMenu.classList.add('hidden');
            authMenu.classList.remove('hidden');
        }
    }

    showLoginModal() {
        document.getElementById('login-modal').classList.remove('hidden');
        document.getElementById('login-email').focus();
    }

    hideLoginModal() {
        document.getElementById('login-modal').classList.add('hidden');
        document.getElementById('login-form').reset();
    }

    showRegisterModal() {
        document.getElementById('register-modal').classList.remove('hidden');
        document.getElementById('register-name').focus();
    }

    hideRegisterModal() {
        document.getElementById('register-modal').classList.add('hidden');
        document.getElementById('register-form').reset();
    }

    hideAllModals() {
        this.hideLoginModal();
        this.hideRegisterModal();
    }

    showLoading() {
        document.getElementById('loading-spinner').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading-spinner').classList.add('hidden');
    }

    showNotification(message, type = 'success') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="flex items-center justify-between">
                <span>${message}</span>
                <button class="ml-4 text-gray-500 hover:text-gray-700" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.classList.remove('show');
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    // Utility methods
    getCurrentUser() {
        return this.currentUser;
    }

    isAuthenticated() {
        return this.isLoggedIn;
    }

    isAdmin() {
        return this.isLoggedIn && this.currentUser && this.currentUser.role === 'admin';
    }

    isCustomer() {
        return this.isLoggedIn && this.currentUser && this.currentUser.role === 'customer';
    }
}

// Initialize auth manager
window.authManager = new AuthManager();