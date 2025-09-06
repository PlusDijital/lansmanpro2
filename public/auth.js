
// Auth.js - TrustReviewz Authentication System
console.log('Auth.js loaded - Version 2.0');

// Configuration
const CONFIG = {
    API_BASE_URL: '/api',
    TOKEN_KEY: 'trustreviewz_token',
    USER_KEY: 'trustreviewz_user'
};

console.log('API Base URL:', CONFIG.API_BASE_URL);

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('Auth system initializing...');
    initializeForms();
    setupPasswordToggles();
    setupFormValidation();
    
    // Check if user is already logged in
    checkAuthStatus();
});

// Initialize form handlers
function initializeForms() {
    console.log('Initializing forms...');
    console.log('📱 Mobil form kurulumu başlatılıyor...');
    
    // Tab switching with mobile support
    const authTabs = document.querySelectorAll('.auth-tab');
    const authForms = document.querySelectorAll('.auth-form');
    
    authTabs.forEach(tab => {
        // Touch and click events for mobile
        tab.addEventListener('click', function(e) {
            e.preventDefault();
            switchTab(this);
        });
        
        tab.addEventListener('touchend', function(e) {
            e.preventDefault();
            switchTab(this);
        });
    });
    
    function switchTab(tab) {
        const targetTab = tab.getAttribute('data-tab');
        console.log('📱 Tab değiştiriliyor:', targetTab);
        
        // Remove active classes
        authTabs.forEach(t => t.classList.remove('active'));
        authForms.forEach(f => f.classList.remove('active'));
        
        // Add active classes
        tab.classList.add('active');
        document.getElementById(targetTab + '-form').classList.add('active');
    }
    
    // Login form
    const loginForm = document.querySelector('.login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('Login form submitted');
            
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            
            const data = {
                email: email,
                password: password
            };
            
            await handleLogin(data);
        });
    }

    // Register form with mobile support
    const registerForm = document.querySelector('.register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('📱 Register form submitted');
            
            // Mobil klavyeyi kapat
            document.activeElement.blur();
            
            const firstName = document.getElementById('register-firstname').value.trim();
            const lastName = document.getElementById('register-lastname').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const phone = document.getElementById('register-phone').value.trim();
            const password = document.getElementById('register-password').value;
            const confirmPassword = document.getElementById('register-confirm-password').value;
            
            console.log('📱 Form verileri:', { firstName, lastName, email, phone });
            
            // Validation
            if (!firstName || !lastName || !email || !password) {
                showMessage('Lütfen tüm gerekli alanları doldurun!', 'error');
                return;
            }
            
            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showMessage('Geçerli bir email adresi girin!', 'error');
                return;
            }
            
            // Password confirmation check
            if (password !== confirmPassword) {
                showMessage('Şifreler eşleşmiyor!', 'error');
                return;
            }
            
            // Password length check
            if (password.length < 6) {
                showMessage('Şifre en az 6 karakter olmalıdır!', 'error');
                return;
            }
            
            const data = {
                firstName: firstName,
                lastName: lastName,
                email: email,
                phone: phone,
                password: password
            };
            
            console.log('📱 Kayıt verisi gönderiliyor:', data);
            await handleRegister(data);
        });
        
        // Mobile input improvements
        const inputs = registerForm.querySelectorAll('input');
        inputs.forEach(input => {
            // Prevent zoom on iOS
            input.addEventListener('focus', function() {
                this.style.fontSize = '16px';
                // Auto scroll to input on mobile
                if (window.innerWidth <= 768) {
                    setTimeout(() => {
                        this.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center'
                        });
                    }, 300);
                }
            });
            
            // Mobile-friendly input handling
            input.addEventListener('input', function() {
                this.value = this.value.trimStart(); // Remove leading spaces
            });
        });
    }
}

// Handle Login
async function handleLogin(formData) {
    console.log('Attempting login...');
    
    try {
        showMessage('Giriş yapılıyor...', 'info');
        
        const response = await fetch(`${CONFIG.API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        console.log('Login response status:', response.status);
        console.log('Login response headers:', response.headers.get('content-type'));
        
        // Check if response is actually JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            console.error('Response is not JSON:', contentType);
            const text = await response.text();
            console.error('Response text:', text);
            showMessage('Sunucu yanıt formatı hatalı. Lütfen tekrar deneyin.', 'error');
            return;
        }

        let data;
        try {
            data = await response.json();
            console.log('Login response data:', data);
        } catch (jsonError) {
            console.error('JSON parse error:', jsonError);
            const text = await response.text();
            console.error('Raw response:', text);
            showMessage('Sunucu yanıtı işlenemiyor. Lütfen tekrar deneyin.', 'error');
            return;
        }

        if (response.ok) {
            // Store auth data
            localStorage.setItem(CONFIG.TOKEN_KEY, data.token);
            localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(data.user));
            
            // Admin panel için kullanıcı verilerini kaydet
            syncUserDataToAdmin(data.user);
            
            showMessage('Giriş başarılı! Yönlendiriliyorsunuz...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            showMessage(data.error || 'Giriş başarısız', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        
        let errorMessage = 'Giriş sırasında bir hata oluştu';
        
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            errorMessage = 'Sunucuya bağlanılamıyor. Lütfen internet bağlantınızı kontrol edin ve tekrar deneyin.';
        } else if (error.message.includes('JSON')) {
            errorMessage = 'Sunucu yanıtı bozuk. Lütfen sayfayı yenileyin ve tekrar deneyin.';
        } else {
            errorMessage = 'Bağlantı hatası: ' + error.message;
        }
        
        showMessage(errorMessage, 'error');
    }
}

// Handle Register
async function handleRegister(formData) {
    console.log('Attempting registration...');
    console.log('📱 Mobil kayıt işlemi başlatılıyor...', formData);
    
    try {
        showMessage('Kayıt yapılıyor...', 'info');
        
        // Mobil cihaz kontrolü
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        console.log('📱 Mobil cihaz:', isMobile);
        
        const response = await fetch(`${CONFIG.API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'Accept': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        console.log('Register response status:', response.status);
        console.log('Register response headers:', response.headers.get('content-type'));
        
        // Check if response is actually JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            console.error('Response is not JSON:', contentType);
            const text = await response.text();
            console.error('Response text:', text);
            showMessage('Sunucu yanıt formatı hatalı. Lütfen tekrar deneyin.', 'error');
            return;
        }

        let data;
        try {
            data = await response.json();
            console.log('Register response data:', data);
        } catch (jsonError) {
            console.error('JSON parse error:', jsonError);
            const text = await response.text();
            console.error('Raw response:', text);
            showMessage('Sunucu yanıtı işlenemiyor. Lütfen tekrar deneyin.', 'error');
            return;
        }

        if (response.ok) {
            // Store auth data
            localStorage.setItem(CONFIG.TOKEN_KEY, data.token);
            localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(data.user));
            
            // Admin panel için kullanıcı verilerini kaydet
            syncUserDataToAdmin(data.user);
            
            showMessage('Kayıt başarılı! Yönlendiriliyorsunuz...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            showMessage(data.error || 'Kayıt başarısız', 'error');
        }
    } catch (error) {
        console.error('Register error:', error);
        
        let errorMessage = 'Kayıt sırasında bir hata oluştu';
        
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            errorMessage = 'Sunucuya bağlanılamıyor. Lütfen internet bağlantınızı kontrol edin ve tekrar deneyin.';
        } else if (error.message.includes('JSON')) {
            errorMessage = 'Sunucu yanıtı bozuk. Lütfen sayfayı yenileyin ve tekrar deneyin.';
        } else {
            errorMessage = 'Bağlantı hatası: ' + error.message;
        }
        
        showMessage(errorMessage, 'error');
    }
}

// Check authentication status
function checkAuthStatus() {
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    const user = localStorage.getItem(CONFIG.USER_KEY);
    
    // URL parametrelerini kontrol et - eğer kullanıcı manual giriş yapmak istiyorsa
    const urlParams = new URLSearchParams(window.location.search);
    const forceLogin = urlParams.get('force') === 'true';
    
    if (token && user && !forceLogin) {
        // User is logged in, redirect to dashboard if on auth page
        if (window.location.pathname.includes('auth.html') || window.location.pathname === '/') {
            console.log('User already logged in, redirecting to dashboard');
            
            // Kullanıcıya bilgi ver
            showMessage('Zaten giriş yapmışsınız. Dashboard\'a yönlendiriliyorsunuz...', 'info');
            
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
    showMessage('Çıkış yapıldı', 'info');
    window.location.href = 'auth.html';
}

// Setup password toggle functionality
function setupPasswordToggles() {
    const passwordToggles = document.querySelectorAll('.password-toggle');
    
    passwordToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const input = this.previousElementSibling;
            const icon = this.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

// Setup form validation
function setupFormValidation() {
    const inputs = document.querySelectorAll('input[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            const wrapper = this.closest('.input-wrapper');
            if (wrapper && wrapper.classList.contains('error')) {
                validateField(this);
            }
            
            // Password strength indicator
            if (this.id === 'register-password') {
                updatePasswordStrength(this.value);
            }
        });
    });
}

// Password strength indicator
function updatePasswordStrength(password) {
    const strengthBar = document.querySelector('.strength-fill');
    const strengthText = document.querySelector('.strength-text');
    
    if (!strengthBar || !strengthText) return;
    
    let strength = 0;
    let message = 'Çok zayıf';
    let color = '#dc3545';
    
    if (password.length >= 6) strength += 1;
    if (password.match(/[a-z]/)) strength += 1;
    if (password.match(/[A-Z]/)) strength += 1;
    if (password.match(/[0-9]/)) strength += 1;
    if (password.match(/[^a-zA-Z0-9]/)) strength += 1;
    
    switch (strength) {
        case 0:
        case 1:
            message = 'Çok zayıf';
            color = '#dc3545';
            break;
        case 2:
            message = 'Zayıf';
            color = '#fd7e14';
            break;
        case 3:
            message = 'Orta';
            color = '#ffc107';
            break;
        case 4:
            message = 'Güçlü';
            color = '#20c997';
            break;
        case 5:
            message = 'Çok güçlü';
            color = '#28a745';
            break;
    }
    
    const percentage = (strength / 5) * 100;
    strengthBar.style.width = percentage + '%';
    strengthBar.style.backgroundColor = color;
    strengthText.textContent = message;
}

// Validate individual field
function validateField(field) {
    const wrapper = field.closest('.input-wrapper');
    let isValid = true;
    
    // Remove existing error
    wrapper.classList.remove('error');
    const existingError = wrapper.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Required field validation
    if (field.hasAttribute('required') && !field.value.trim()) {
        showFieldError(wrapper, 'Bu alan zorunludur');
        isValid = false;
    }
    
    // Email validation
    if (field.type === 'email' && field.value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(field.value)) {
            showFieldError(wrapper, 'Geçerli bir email adresi girin');
            isValid = false;
        }
    }
    
    // Password validation
    if (field.type === 'password' && field.value) {
        if (field.value.length < 6) {
            showFieldError(wrapper, 'Şifre en az 6 karakter olmalıdır');
            isValid = false;
        }
    }
    
    return isValid;
}

// Show field error
function showFieldError(wrapper, message) {
    wrapper.classList.add('error');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message show';
    errorDiv.textContent = message;
    
    wrapper.appendChild(errorDiv);
}

// Show messages
function showMessage(message, type = 'info') {
    // Remove existing messages
    const existingMessages = document.querySelectorAll('.auth-message');
    existingMessages.forEach(msg => msg.remove());
    
    // Create message container if it doesn't exist
    let container = document.getElementById('auth-message-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'auth-message-container';
        document.body.appendChild(container);
    }
    
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `auth-message ${type}`;
    messageDiv.textContent = message;
    
    // Add to container
    container.appendChild(messageDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv && messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Get auth token
function getAuthToken() {
    return localStorage.getItem(CONFIG.TOKEN_KEY);
}

// Get current user
function getCurrentUser() {
    const userStr = localStorage.getItem(CONFIG.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
}

// Toggle Password Visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.password-toggle');
    const icon = button.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Admin Panel Senkronizasyon Fonksiyonları
function syncUserDataToAdmin(user) {
    try {
        console.log('🔄 Admin panel için kullanıcı verisi senkronize ediliyor...', user);
        
        // Mevcut kullanıcıları al
        const existingUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
        const trustreviewzUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        
        // Kullanıcı formatını admin panel için uygun hale getir
        const adminUser = {
            id: user.id || Date.now().toString(),
            firstName: user.firstName || user.first_name,
            lastName: user.lastName || user.last_name,
            fullName: (user.firstName || user.first_name) + ' ' + (user.lastName || user.last_name),
            email: user.email,
            phone: user.phone || 'Belirtilmemiş',
            plan: user.plan || 'Basic',
            status: 'Aktif',
            registrationDate: new Date().toLocaleDateString('tr-TR'),
            createdAt: new Date().toISOString()
        };
        
        // Duplicate kontrolü
        const isDuplicate = existingUsers.some(u => u.email === adminUser.email) ||
                           trustreviewzUsers.some(u => u.email === adminUser.email);
        
        if (!isDuplicate) {
            // registered-users listesine ekle
            existingUsers.push(adminUser);
            localStorage.setItem('registered-users', JSON.stringify(existingUsers));
            
            // trustreviewz-users listesine de ekle (ana liste)
            trustreviewzUsers.push(adminUser);
            localStorage.setItem('trustreviewz-users', JSON.stringify(trustreviewzUsers));
            
            // Admin panel için senkronizasyon sinyali gönder
            const syncSignal = {
                action: 'user-registered',
                timestamp: new Date().toISOString(),
                user: adminUser
            };
            localStorage.setItem('admin-user-sync', JSON.stringify(syncSignal));
            
            console.log('✅ Kullanıcı admin panele başarıyla senkronize edildi');
            
            // Custom event dispatch et
            const event = new CustomEvent('userRegistered', {
                detail: { user: adminUser, action: 'registered' }
            });
            document.dispatchEvent(event);
        } else {
            console.log('ℹ️ Kullanıcı zaten kayıtlı, senkronizasyon atlandı');
        }
        
    } catch (error) {
        console.error('❌ Admin panel senkronizasyon hatası:', error);
    }
}

function notifyAdminPanel(action, data) {
    // Storage event ile admin paneli bilgilendir
    try {
        const notification = {
            action: action,
            data: data,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('admin-notification', JSON.stringify(notification));
        
        // Immediately remove to trigger storage event
        setTimeout(() => {
            localStorage.removeItem('admin-notification');
        }, 100);
        
    } catch (error) {
        console.error('❌ Admin panel bilgilendirme hatası:', error);
    }
}

// Export functions for global use
window.logout = logout;
window.getAuthToken = getAuthToken;
window.getCurrentUser = getCurrentUser;
window.showMessage = showMessage;
window.togglePassword = togglePassword;
window.syncUserDataToAdmin = syncUserDataToAdmin;

console.log('Auth.js fully loaded');
