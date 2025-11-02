import { CONSTANTS } from '../config/constants.js';
import { Utils } from './utils.js';

/**
 * Authentication module for user management
 */
export class Auth {
    constructor() {
        this.currentUser = this.getCurrentUser();
        this.init();
    }

    /**
     * Initialize auth module
     */
    init() {
        this.updateUI();
    }

    /**
     * Get current user from localStorage
     */
    getCurrentUser() {
        const userData = localStorage.getItem(CONSTANTS.STORAGE_KEYS.USER);
        return userData ? JSON.parse(userData) : null;
    }

    /**
     * Save user to localStorage
     */
    setCurrentUser(user) {
        this.currentUser = user;
        if (user) {
            localStorage.setItem(CONSTANTS.STORAGE_KEYS.USER, JSON.stringify(user));
        } else {
            localStorage.removeItem(CONSTANTS.STORAGE_KEYS.USER);
        }
        this.updateUI();
    }

    /**
     * User registration
     */
    async register(userData) {
        try {
            // Validate user data
            if (!this.validateUserData(userData)) {
                throw new Error('Please fill all required fields correctly.');
            }

            // Check if user already exists
            const existingUsers = this.getUsers();
            const userExists = existingUsers.find(user => user.email === userData.email);
            
            if (userExists) {
                throw new Error('User with this email already exists.');
            }

            // Create new user
            const newUser = {
                id: Utils.generateId(),
                ...userData,
                createdAt: new Date().toISOString(),
                isVerified: false,
                orders: []
            };

            // Save user
            existingUsers.push(newUser);
            this.saveUsers(existingUsers);

            // Set as current user
            this.setCurrentUser(newUser);

            Utils.showNotification('Registration successful!', 'success');
            return newUser;

        } catch (error) {
            Utils.showNotification(error.message, 'error');
            throw error;
        }
    }

    /**
     * User login
     */
    async login(email, password) {
        try {
            const users = this.getUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                throw new Error('Invalid email or password.');
            }

            this.setCurrentUser(user);
            Utils.showNotification('Login successful!', 'success');
            return user;

        } catch (error) {
            Utils.showNotification(error.message, 'error');
            throw error;
        }
    }

    /**
     * User logout
     */
    logout() {
        this.setCurrentUser(null);
        Utils.showNotification('Logged out successfully.', 'info');
        
        // Redirect to home page if not already there
        if (!window.location.pathname.endsWith('index.html')) {
            setTimeout(() => {
                window.location.href = '../public/index.html';
            }, 1000);
        }
    }

    /**
     * Validate user data
     */
    validateUserData(userData) {
        const { firstName, lastName, email, password, confirmPassword } = userData;

        if (!firstName || !lastName || !email || !password) {
            return false;
        }

        if (!Utils.validateEmail(email)) {
            return false;
        }

        if (password.length < 6) {
            return false;
        }

        if (password !== confirmPassword) {
            return false;
        }

        return true;
    }

    /**
     * Get all users from localStorage
     */
    getUsers() {
        const users = localStorage.getItem('electrostore_users');
        return users ? JSON.parse(users) : [];
    }

    /**
     * Save users to localStorage
     */
    saveUsers(users) {
        localStorage.setItem('electrostore_users', JSON.stringify(users));
    }

    /**
     * Check if user is logged in
     */
    isLoggedIn() {
        return this.currentUser !== null;
    }

    /**
     * Get user's orders
     */
    getUserOrders() {
        return this.currentUser ? this.currentUser.orders : [];
    }

    /**
     * Add order to user's history
     */
    addOrder(order) {
        if (!this.currentUser) return;

        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            if (!users[userIndex].orders) {
                users[userIndex].orders = [];
            }
            users[userIndex].orders.unshift(order);
            this.saveUsers(users);
            this.setCurrentUser(users[userIndex]);
        }
    }

    /**
     * Update user profile
     */
    async updateProfile(profileData) {
        if (!this.currentUser) {
            throw new Error('User not logged in.');
        }

        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...profileData };
            this.saveUsers(users);
            this.setCurrentUser(users[userIndex]);
            Utils.showNotification('Profile updated successfully!', 'success');
        }
    }

    /**
     * Change password
     */
    async changePassword(currentPassword, newPassword) {
        if (!this.currentUser) {
            throw new Error('User not logged in.');
        }

        if (this.currentUser.password !== currentPassword) {
            throw new Error('Current password is incorrect.');
        }

        if (newPassword.length < 6) {
            throw new Error('New password must be at least 6 characters long.');
        }

        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);

        if (userIndex !== -1) {
            users[userIndex].password = newPassword;
            this.saveUsers(users);
            this.setCurrentUser(users[userIndex]);
            Utils.showNotification('Password changed successfully!', 'success');
        }
    }

    /**
     * Update UI based on auth state
     */
    updateUI() {
        const authElements = document.querySelectorAll('[data-auth]');
        
        authElements.forEach(element => {
            const authState = element.getAttribute('data-auth');
            
            if (authState === 'logged-in') {
                element.style.display = this.isLoggedIn() ? '' : 'none';
            } else if (authState === 'logged-out') {
                element.style.display = this.isLoggedIn() ? 'none' : '';
            }
        });

        // Update user name in UI if element exists
        const userNameElements = document.querySelectorAll('[data-user-name]');
        if (this.isLoggedIn() && userNameElements.length > 0) {
            userNameElements.forEach(element => {
                element.textContent = `${this.currentUser.firstName} ${this.currentUser.lastName}`;
            });
        }

        // Dispatch auth state change event
        window.dispatchEvent(new CustomEvent('authStateChange', {
            detail: { isLoggedIn: this.isLoggedIn(), user: this.currentUser }
        }));
    }

    /**
     * Forgot password (simplified version)
     */
    async forgotPassword(email) {
        if (!Utils.validateEmail(email)) {
            throw new Error('Please enter a valid email address.');
        }

        const users = this.getUsers();
        const user = users.find(u => u.email === email);

        if (!user) {
            throw new Error('No account found with this email address.');
        }

        // In a real app, you would send an email here
        Utils.showNotification('Password reset instructions sent to your email.', 'success');
        return true;
    }
}

// Initialize auth module
export const auth = new Auth();