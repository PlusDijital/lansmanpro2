// Gerçek zamanlı senkronizasyon sistemi
function initializeRealTimeSync() {
    console.log('🔄 Gerçek zamanlı senkronizasyon başlatılıyor...');

    // Test modu kontrolü
    const isDebugMode = localStorage.getItem('admin-debug') === 'true';
    if (isDebugMode) {
        console.log('🧪 Admin DEBUG modu aktif');
    }

    // Senkronizasyon sıklığını debug moduna göre ayarla
    const orderCheckInterval = isDebugMode ? 3000 : 8000; // Debug modda 3sn, normal modda 8sn
    const userCheckInterval = isDebugMode ? 5000 : 15000; // Debug modda 5sn, normal modda 15sn

    // Her X saniyede bir siparişleri kontrol et
    setInterval(async () => {
        await checkForNewOrders();
    }, orderCheckInterval);

    // Her Y saniyede bir kullanıcıları kontrol et
    setInterval(async () => {
        await checkForNewUsers();
    }, userCheckInterval);

    console.log(`✅ Senkronizasyon aktif - Sipariş: ${orderCheckInterval}ms, Kullanıcı: ${userCheckInterval}ms`);
}

// Yeni siparişleri kontrol et
async function checkForNewOrders() {
    try {
        const response = await fetch('/api/admin/orders');
        if (response.ok) {
            const data = await response.json();
            const orders = data.orders || [];

            // Local storage'daki sipariş sayısı ile karşılaştır
            const localOrders = JSON.parse(localStorage.getItem('admin-orders-cache') || '[]');

            if (orders.length > localOrders.length) {
                console.log('🎉 Yeni sipariş tespit edildi!');

                // Yeni siparişleri bul
                const newOrders = orders.filter(order => 
                    !localOrders.find(local => local.id === order.id)
                );

                // Her yeni sipariş için bildirim ekle
                newOrders.forEach(order => {
                    addAdminNotification(
                        'order', 
                        `Yeni sipariş: ${order.platform?.toUpperCase()} - $${order.total_price} - ${order.user || 'Bilinmeyen kullanıcı'}`,
                        order.id
                    );
                });

                // Cache'i güncelle
                localStorage.setItem('admin-orders-cache', JSON.stringify(orders));

                // UI'yi güncelle
                if (currentSection === 'orders') {
                    loadOrdersData();
                }
                loadDashboardData();

                // Ana alert göster
                const newOrdersCount = orders.length - localOrders.length;
                showAlert(`${newOrdersCount} yeni sipariş alındı! 🛒`, 'success');
            }
        }
    } catch (error) {
        console.error('❌ Sipariş kontrol hatası:', error);
    }
}


// Admin bildirim sistemi
let adminNotifications = [];

function toggleAdminNotifications() {
    const panel = document.getElementById('adminNotificationPanel');
    if (panel.style.display === 'none' || !panel.style.display) {
        panel.style.display = 'block';
        markAllNotificationsAsRead();
    } else {
        panel.style.display = 'none';
    }
}

function closeAdminNotifications() {
    const panel = document.getElementById('adminNotificationPanel');
    panel.style.display = 'none';
}

function addAdminNotification(type, message, orderId = null) {
    const notification = {
        id: Date.now(),
        type: type,
        message: message,
        orderId: orderId,
        timestamp: new Date(),
        read: false
    };

    adminNotifications.unshift(notification);

    // En fazla 20 bildirim sakla
    if (adminNotifications.length > 20) {
        adminNotifications = adminNotifications.slice(0, 20);
    }

    updateNotificationDisplay();
    updateNotificationBadge();

    console.log('📢 Admin bildirimi eklendi:', message);
}

function updateNotificationDisplay() {
    const list = document.getElementById('adminNotificationList');
    if (!list) return;

    if (adminNotifications.length === 0) {
        list.innerHTML = `
            <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>Henüz bildirim yok</p>
            </div>
        `;
        return;
    }

    let html = '';
    adminNotifications.forEach(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const typeIcon = notification.type === 'order' ? 'fas fa-shopping-cart' : 
                        notification.type === 'user' ? 'fas fa-user-plus' : 'fas fa-info-circle';
        const typeColor = notification.type === 'order' ? '#00d4aa' : 
                         notification.type === 'user' ? '#ffc107' : '#17a2b8';

        html += `
            <div class="admin-notification-item" style="padding: 0.75rem; margin-bottom: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 8px; border-left: 3px solid ${typeColor}; ${!notification.read ? 'background: rgba(0, 212, 170, 0.05);' : ''}">
                <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
                    <i class="${typeIcon}" style="color: ${typeColor}; margin-top: 0.25rem;"></i>
                    <div style="flex: 1;">
                        <p style="color: #ffffff; margin: 0 0 0.25rem 0; font-size: 0.9rem;">${notification.message}</p>
                        <small style="color: #a0a0a0; font-size: 0.75rem;">${timeAgo}</small>
                        ${notification.orderId ? `
                            <button onclick="viewOrderFromNotification('${notification.orderId}')" style="background: none; border: 1px solid ${typeColor}; color: ${typeColor}; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.7rem; margin-top: 0.5rem; cursor: pointer;">
                                Siparişi Görüntüle
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });

    list.innerHTML = html;
}

function updateNotificationBadge() {
    const badge = document.getElementById('adminNotificationBadge');
    if (!badge) return;

    const unreadCount = adminNotifications.filter(n => !n.read).length;

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function markAllNotificationsAsRead() {
    adminNotifications.forEach(n => n.read = true);
    updateNotificationDisplay();
    updateNotificationBadge();
}

function viewOrderFromNotification(orderId) {
    // Orders bölümüne git ve ilgili siparişi görüntüle
    showSection('orders');

    // Nav'i güncelle
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    const ordersNavItem = document.querySelector('.nav-item[data-section="orders"]');
    if (ordersNavItem) {
        ordersNavItem.classList.add('active');
    }

    // Bildirim panelini kapat
    closeAdminNotifications();

    setTimeout(() => {
        // Siparişi vurgula
        const orderElement = document.querySelector(`[data-order-id="${orderId}"]`);
        if (orderElement) {
            orderElement.style.border = '2px solid #00d4aa';
            orderElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 500);
}

function getTimeAgo(timestamp) {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dk önce`;
    if (hours < 24) return `${hours} sa önce`;
    return `${days} gün önce`;
}


// Yeni kullanıcıları kontrol et
async function checkForNewUsers() {
    try {
        const response = await fetch('/api/admin/users');
        if (response.ok) {
            const data = await response.json();
            const users = data.users || [];

            // Local storage'daki kullanıcı sayısı ile karşılaştır
            const localUsers = JSON.parse(localStorage.getItem('admin-users-cache') || '[]');

            if (users.length > localUsers.length) {
                console.log('🎉 Yeni kullanıcı tespit edildi!');

                // Yeni kullanıcıları bul
                const newUsers = users.filter(user => 
                    !localUsers.find(local => local.id === user.id)
                );

                // Her yeni kullanıcı için bildirim ekle
                newUsers.forEach(user => {
                    const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Bilinmeyen';
                    addAdminNotification(
                        'user', 
                        `Yeni kullanıcı kaydı: ${userName} (${user.email}) - ${user.plan || 'Basic'} plan`,
                        null
                    );
                });

                // Cache'i güncelle
                localStorage.setItem('admin-users-cache', JSON.stringify(users));

                // UI'yi güncelle
                if (currentSection === 'users') {
                    loadUsersData();
                }
                if (currentSection === 'new-members') {
                    loadNewMembersData();
                }
                loadDashboardData();

                // Ana alert göster
                const newUsersCount = users.length - localUsers.length;
                showAlert(`${newUsersCount} yeni kullanıcı kaydoldu! 👥`, 'success');
            }
        }
    } catch (error) {
        console.error('❌ Kullanıcı kontrol hatası:', error);
    }
}


// Admin Panel JavaScript - Dashboard Uyumlu Versiyon

// API Base URL  
const API_BASE_URL = `${window.location.protocol}//${window.location.hostname}:5000/api`;

// Global Variables
let currentSection = 'dashboard';
let formChanged = false;
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'Trust5454.'
};

// Admin Auth Headers
function getAdminHeaders() {
    const credentials = btoa('admin:admin123'); // Base64 encode admin credentials
    return {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${credentials}`
    };
}

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Admin panel başlatılıyor...');

    // Check if user is already logged in
    const isLoggedIn = localStorage.getItem('admin-logged-in');
    if (isLoggedIn === 'true') {
        showAdminPanel();
    } else {
        showLoginScreen();
    }

    // Setup all functionality
    setupAdminLogin();
    setupLogout();
    setupMobileMenu();
    setupNavigation();
    setupSaveFunction();
});

// Login Functions
function showLoginScreen() {
    document.getElementById('admin-login-screen').style.display = 'flex';
    document.getElementById('admin-main-container').style.display = 'none';
    console.log('🔒 Login ekranı gösteriliyor...');
}

function showAdminPanel() {
    document.getElementById('admin-login-screen').style.display = 'none';
    document.getElementById('admin-main-container').style.display = 'flex';
    console.log('📊 Admin panel gösteriliyor...');

    // Initialize admin panel after showing
    setTimeout(() => {
        initializeAdminPanel();
    }, 100);
}

function setupAdminLogin() {
    const loginForm = document.getElementById('admin-login-form');

    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            attemptAdminLogin();
        });
    }
}

function attemptAdminLogin() {
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value;

    console.log('🔐 Admin giriş denemesi...');

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        console.log('✅ Admin girişi başarılı!');

        // Store login state
        localStorage.setItem('admin-logged-in', 'true');
        localStorage.setItem('admin-login-time', new Date().toISOString());

        // Show success animation
        showLoginSuccess();

        // Redirect to admin panel
        setTimeout(() => {
            showAdminPanel();
        }, 1500);

    } else {
        console.log('❌ Admin girişi başarısız!');
        showLoginError();
    }
}

function showLoginSuccess() {
    const btn = document.querySelector('#admin-login-form button[type="submit"]');
    const originalText = btn.innerHTML;

    btn.innerHTML = '<i class="fas fa-check"></i> Giriş Başarılı!';
    btn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
    btn.disabled = true;

    // Clear form
    document.getElementById('admin-username').value = '';
    document.getElementById('admin-password').value = '';
}

function showLoginError() {
    const form = document.getElementById('admin-login-form');
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    // Error animation
    form.style.animation = 'shake 0.5s ease-in-out';

    // Error button
    btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Hatalı Giriş!';
    btn.style.background = 'linear-gradient(135deg, #dc3545, #c82333)';

    setTimeout(() => {
        form.style.animation = '';
        btn.innerHTML = originalText;
        btn.style.background = '';
    }, 2000);

    // Clear password field
    document.getElementById('admin-password').value = '';
}

function setupLogout() {
    const logoutBtn = document.getElementById('logout-btn');

    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            adminLogout();
        });
    }
}

function adminLogout() {
    if (confirm('Admin panelden çıkış yapmak istediğinizden emin misiniz?')) {
        console.log('🚪 Admin çıkış yapıyor...');

        // Clear login state
        localStorage.removeItem('admin-logged-in');
        localStorage.removeItem('admin-login-time');

        // Show logout message
        showAlert('Admin panelden başarıyla çıkış yaptınız!', 'success');

        // Redirect to login screen
        setTimeout(() => {
            showLoginScreen();
        }, 1000);
    }
}

function toggleAdminPassword() {
    const passwordInput = document.getElementById('admin-password');
    const toggleBtn = passwordInput.parentElement.querySelector('.password-toggle i');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleBtn.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleBtn.className = 'fas fa-eye';
    }
}

// Mobile Menu Setup
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');

    if (mobileMenuBtn && sidebar) {
        console.log('📱 Mobile menu kuruluyor...');

        mobileMenuBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            sidebar.classList.toggle('active');
            console.log('📱 Mobile menu toggle:', sidebar.classList.contains('active'));
        });

        // Close sidebar when clicking outside
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 1024) {
                if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            }
        });

        // Close with escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && sidebar.classList.contains('active')) {
                sidebar.classList.remove('active');
            }
        });
    }
}

// Navigation Setup
function setupNavigation() {
    console.log('📋 Navigation kuruluyor...');

    const navItems = document.querySelectorAll('.nav-item');
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');

    console.log('📋 Navigation elementleri:', {
        navItems: navItems.length,
        quickActionBtns: quickActionBtns.length
    });

    // Setup nav items
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('data-section');
            console.log(`🔄 Navigation tıklandı: ${targetSection}`);

            if (targetSection) {
                showSection(targetSection);
                updateActiveNavItem(this, navItems);

                // Close mobile sidebar
                const sidebar = document.getElementById('sidebar');
                if (sidebar && window.innerWidth <= 1024) {
                    sidebar.classList.remove('active');
                }
            }
        });
    });

    // Setup quick action buttons
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);

                // Update nav item
                const targetNavItem = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
                if (targetNavItem) {
                    updateActiveNavItem(targetNavItem, navItems);
                }
            }
        });
    });
}

function showSection(sectionName) {
    console.log('📱 Bölüm gösteriliyor:', sectionName);

    const sections = document.querySelectorAll('.content-section');
    const pageTitle = document.querySelector('.page-title');

    // Hide all sections
    sections.forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        console.log('✅ Bölüm başarıyla gösterildi:', sectionName);

        // Update page title
        if (pageTitle) {
            const titleMap = {
                'dashboard': 'Dashboard',
                'users': 'Kullanıcı Yönetimi',
                'new-members': 'Yeni Üyeler',
                'orders': 'Sipariş Yönetimi',
                'content': 'İçerik Yönetimi',
                'live-chat': 'Canlı Destek',
                'tickets': 'Destek Talepleri',
                'settings': 'Site Ayarları',
                'seo': 'SEO Ayarları',
                'delivery': 'Teslimat Yönetimi'
            };
            pageTitle.textContent = titleMap[sectionName] || 'Admin Panel';
        }

        // Initialize section specific features
        initializeSectionFeatures(sectionName);

    } else {
        console.error('❌ Hedef section bulunamadı:', sectionName);
        // Fallback to dashboard
        const dashboardSection = document.getElementById('dashboard');
        if (dashboardSection) {
            dashboardSection.classList.add('active');
            console.log('📋 Fallback olarak dashboard gösterildi');
        }
        return;
    }

    // Update current section
    currentSection = sectionName;
}

function updateActiveNavItem(activeItem, allItems) {
    allItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');
}

// Initialize Admin Panel
function initializeAdminPanel() {
    console.log('🚀 Admin panel başlatılıyor...');

    // İlk yüklemede sadece dashboard verilerini yükle
    loadDashboardData();

    // Set default active section
    showSection('dashboard');

    // Geçmiş siparişleri migrate et
    migrateExistingOrders();

    // Gerçek zamanlı sipariş senkronizasyonu başlat
    initializeRealTimeSync();

    // Listen for storage changes to update user data in real-time
    window.addEventListener('storage', function(e) {
        if (e.key === 'trustreviewz-users' || e.key === 'registered-users' || e.key === 'admin-user-sync' || e.key === 'admin-notification') {
            console.log('📊 Kullanıcı verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);

            if (e.key === 'admin-notification') {
                try {
                    const notification = JSON.parse(e.newValue || '{}');
                    if (notification.action === 'user-registered') {
                        console.log('🎉 Yeni kullanıcı kaydı bildirimi alındı:', notification.data);
                        showAlert(`Yeni kullanıcı kaydoldu: ${notification.data.fullName}`, 'success');

                        // Yeni kayıt bildirimi ekle
                        addAdminNotification(
                            'user', 
                            `Yeni kullanıcı: ${notification.data.fullName} (${notification.data.email})`,
                            null
                        );
                    }
                } catch (error) {
                    console.error('Notification parse error:', error);
                }
            }

            // Hemen güncelle
            setTimeout(() => {
                loadUsersData();
                loadDashboardData();
                loadNewMembersData();
            }, 100);
        }

        // Sipariş senkronizasyonu
        if (e.key === 'userOrders' || e.key === 'admin-orders' || e.key === 'admin-order-sync') {
            console.log('📦 Sipariş verilerinde değişiklik tespit edildi, güncelleniyor...', e.key);

            if (e.key === 'admin-order-sync') {
                try {
                    const syncData = JSON.parse(e.newValue || '{}');
                    if (syncData.action === 'order-created') {
                        console.log('🎉 Yeni sipariş bildirimi alındı:', syncData.order);
                        showAlert(`Yeni sipariş alındı: ${syncData.order.id}`, 'success');

                        // Yeni sipariş bildirimi ekle
                        addAdminNotification(
                            'order', 
                            `Yeni sipariş: ${syncData.order.platform?.toUpperCase()} - $${syncData.order.totalPrice || syncData.order.total_price}`,
                            syncData.order.id
                        );
                    }
                } catch (error) {
                    console.error('Order sync parse error:', error);
                }
            }

            // Hemen güncelle
            setTimeout(() => {
                loadOrdersData();
                loadDashboardData();
            }, 100);
        }

        // Ticket bildirimleri için özel listener
        if (e.key === 'admin-ticket-notification') {
            console.log('🎫 Ticket bildirimi alındı...');

            try {
                const notificationData = JSON.parse(e.newValue || '{}');
                if (notificationData.action === 'ticket-created') {
                    console.log('🎉 Yeni ticket bildirimi alındı:', notificationData.ticket);
                    showAlert(`Yeni destek talebi: ${notificationData.ticket.subject}`, 'success');

                    // Yeni ticket bildirimi ekle
                    addAdminNotification(
                        'ticket', 
                        `🎫 Yeni destek talebi: ${notificationData.ticket.subject} - ${notificationData.ticket.user_name}`,
                        notificationData.ticket.id
                    );

                    // Ticket listesini güncelle
                    if (currentSection === 'tickets') {
                        setTimeout(() => {
                            loadTicketsData();
                        }, 500);
                    }
                }
            } catch (error) {
                console.error('Ticket notification parse error:', error);
            }
        }

        // Progress güncellemeleri için özel listener
        if (e.key === 'admin-progress-update') {
            console.log('📈 Progress güncelleme sinyali alındı...');

            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log(`📊 Sipariş ${updateData.orderId} progress: ${updateData.progress}%`);

                    // Admin panelinde hemen güncelle
                    if (currentSection === 'orders') {
                        loadOrdersData();
                    }

                    // Dashboard stats'ları güncelle
                    loadDashboardData();

                    // Progress bildirimi göster
                    if (updateData.progress >= 100) {
                        showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        addAdminNotification('order', `🎉 Sipariş #${updateData.orderId} başarıyla tamamlandı!`, updateData.orderId);
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }
    });

    // Custom event listener for same-tab updates
    document.addEventListener('userRegistered', function(event) {
        console.log('📊 Yeni kullanıcı kaydedildi, veriler güncelleniyor...', event.detail);
        loadUsersData();
        loadDashboardData();
    });

    // Order created event listener
    document.addEventListener('orderCreated', function(event) {
        console.log('📦 Yeni sipariş oluşturuldu, veriler güncelleniyor...', event.detail);
        loadOrdersData();
        loadDashboardData();
    });

    // Also check for changes periodically with reduced frequency
    setInterval(() => {
        // Check for user sync signals
        const syncSignal = localStorage.getItem('admin-user-sync');
        if (syncSignal) {
            try {
                const syncData = JSON.parse(syncSignal);
                if (syncData.action === 'user-registered') {
                    console.log('📊 User sync signal alındı, veriler güncelleniyor...');
                    loadUsersData();
                    loadDashboardData();
                    loadNewMembersData();

                    // Show notification for new user
                    if (syncData.user) {
                        showAlert(`🎉 Yeni üye kaydoldu: ${syncData.user.fullName}`, 'success');
                    }

                    localStorage.removeItem('admin-user-sync'); // Clear signal
                }
            } catch (error) {
                console.error('User sync signal parse error:', error);
                localStorage.removeItem('admin-user-sync'); // Clear corrupted signal
            }
        }

        // Check for order sync signals
        const orderSyncSignal = localStorage.getItem('admin-order-sync');
        if (orderSyncSignal) {
            try {
                const syncData = JSON.parse(orderSyncSignal);
                if (syncData.action === 'order-created') {
                    console.log('📦 Order sync signal alındı, veriler güncelleniyor...');
                    loadOrdersData();
                    loadDashboardData();

                    // Show notification for new order
                    if (syncData.order) {
                        showAlert(`🛒 Yeni sipariş alındı: ${syncData.order.id}`, 'success');
                    }

                    localStorage.removeItem('admin-order-sync'); // Clear signal
                }
            } catch (error) {
                console.error('Order sync signal parse error:', error);
                localStorage.removeItem('admin-order-sync'); // Clear corrupted signal
            }
        }
    }, 30000); // Check every 30 seconds instead of 3 seconds

    console.log('✅ Admin panel başarıyla yüklendi!');

    // Migrate existing orders function
    function migrateExistingOrders() {
        try {
            const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            if (userOrders.length > 0) {
                console.log('📦 Geçmiş siparişler migrate ediliyor...', userOrders.length, 'adet');

                // Admin orders storage'a ekle
                const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

                userOrders.forEach(order => {
                    const existingOrder = adminOrders.find(ao => ao.id === order.id);
                    if (!existingOrder) {
                        adminOrders.push(order);
                    }
                });

                localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
                console.log('✅ Siparişler admin panele migrate edildi');
            } else {
                console.log('📦 Migrate edilecek sipariş bulunamadı');
            }
        } catch (error) {
            console.error('❌ Migrate hatası:', error);
            console.log('📦 Migrate edilecek sipariş bulunamadı');
        }
    }

    console.log('✅ Admin panel başarıyla başlatıldı');
}

// Section Specific Features
function initializeSectionFeatures(sectionName) {
    // Rate limiting - aynı section'a hızlı geçişleri engelle
    if (window.lastSectionLoad && Date.now() - window.lastSectionLoad < 1000) {
        console.log('⏳ Section geçiş rate limit aktif');
        return;
    }
    window.lastSectionLoad = Date.now();

    switch(sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'users':
            // Sadece gerektiğinde yükle
            if (sectionName !== currentSection) {
                loadUsersData();
            }
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'live-chat':
            loadChatData();
            break;
        case 'tickets':
            loadTicketsData();
            break;
        case 'new-members':
            loadNewMembersData();
            break;
        case 'content':
            loadContentData();
            break;
        case 'settings':
            loadSettingsData();
            break;
        case 'seo':
            loadSeoData();
            break;
        case 'delivery':
            loadDeliveryData();
            break;
        case 'packages':
            loadPackagesData();
            break;
        case 'live-support':
            loadLiveSupportData();
            break;
        default:
            console.log(`📄 ${sectionName} için özel yükleyici yok`);
    }
}

// Dashboard Data Functions
async function loadDashboardData() {
    console.log('📊 Dashboard verileri yükleniyor (Local + API)...');

    // 1. Local Storage'dan verileri al
    const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
    const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
    const localOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');

    // 2. API'den verileri al
    let apiUsers = [];
    let apiOrders = [];

    try {
        // Users API call
        const usersResponse = await fetch('/api/admin/users');
        if (usersResponse.ok) {
            const usersData = await usersResponse.json();
            apiUsers = usersData.users || [];
        }

        // Orders API call
        const ordersResponse = await fetch('/api/admin/orders');
        if (ordersResponse.ok) {
            const ordersData = await ordersResponse.json();
            apiOrders = ordersData.orders || [];
        }
    } catch (error) {
        console.log('⚠️ API çağrıları başarısız, sadece local veriler kullanılacak');
    }

    // 3. Kullanıcıları birleştir ve deduplicate et
    const allUsers = [...apiUsers, ...mainUsers, ...authUsers];
    const uniqueUsers = allUsers.filter((user, index, self) => {
        const email = user.email?.toLowerCase();
        const userId = user.id;
        return index === self.findIndex(u => 
            (email && u.email?.toLowerCase() === email) || 
            (userId && u.id === userId)
        );
    });

    // 4. Siparişleri birleştir ve deduplicate et
    const allOrders = [...apiOrders, ...localOrders];
    const uniqueOrders = allOrders.filter((order, index, self) => {
        const orderId = order.id || order.timestamp;
        return index === self.findIndex(o => 
            (o.id || o.timestamp) === orderId
        );
    });

    console.log(`📊 Dashboard Stats: ${uniqueUsers.length} kullanıcı, ${uniqueOrders.length} sipariş`);

    // Update stats
    updateElement('admin-total-users', uniqueUsers.length);
    updateElement('admin-total-orders', uniqueOrders.length);

    // Calculate total revenue
    const totalRevenue = uniqueOrders.reduce((sum, order) => {
        return sum + (parseFloat(order.totalPrice || order.total_price) || 0);
    }, 0);
    updateElement('admin-total-revenue', `$${totalRevenue.toFixed(0)}`);

    // Calculate total comments
    const totalComments = uniqueOrders.reduce((sum, order) => {
        return sum + (parseInt(order.commentCount || order.comment_count) || 0);
    }, 0);
    updateElement('admin-total-comments', totalComments);

    // Update new members stats
    updateNewMembersStats();

    // Load recent activity
    loadRecentActivity();
}

function loadRecentActivity() {
    const activityList = document.getElementById('admin-activity-list');
    if (!activityList) return;

    const activities = [
        {
            icon: 'fas fa-user-plus',
            text: 'Yeni kullanıcı kaydı: ' + (JSON.parse(localStorage.getItem('trustreviewz-users') || '[]').length > 0 ? 
                JSON.parse(localStorage.getItem('trustreviewz-users') || '[]')[0].fullName : 'Test User'),
            time: '5 dakika önce'
        },
        {
            icon: 'fas fa-shopping-cart',
            text: 'Yeni sipariş alındı',
            time: '15 dakika önce'
        },
        {
            icon: 'fas fa-comments',
            text: 'Canlı destek talebi',
            time: '30 dakika önce'
        }
    ];

    activityList.innerHTML = activities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-info">
                <p><strong>${activity.text}</strong></p>
                <span class="activity-time">${activity.time}</span>
            </div>
        </div>
    `).join('');
}

// Rate limiting için son API çağrı zamanını sakla
let lastApiCall = 0;
const API_RATE_LIMIT = 2000; // 2 saniye minimum aralık

// Users Data Functions
async function loadUsersData() {
    // Rate limiting kontrolü
    const now = Date.now();
    if (now - lastApiCall < API_RATE_LIMIT) {
        console.log('⏳ API rate limit aktif, bekleniliyor...');
        return;
    }
    lastApiCall = now;

    console.log('👥 Kullanıcı verileri yükleniyor (API + Local Storage)...');

    try {
        let users = [];

        // 1. Backend API'den kullanıcıları al
        try {
            const response = await fetch('/api/admin/users');
            if (response.ok) {
                const data = await response.json();
                users = data.users || [];
                console.log('📊 API\'den gelen kullanıcılar:', users.length, 'adet');
            }
        } catch (apiError) {
            console.log('⚠️ API\'ye erişilemedi, sadece local storage kullanılacak');
        }

        // 2. Local Storage'dan kullanıcıları al ve birleştir
        const localUsers = [];

        // Ana kullanıcı kaydı (trustreviewz-users)
        const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        mainUsers.forEach(user => {
            localUsers.push({
                id: `local_${user.email || Date.now()}`,
                first_name: user.firstName || user.fullName?.split(' ')[0] || 'Bilinmiyor',
                last_name: user.lastName || user.fullName?.split(' ').slice(1).join(' ') || '',
                email: user.email || 'Email yok',
                phone: user.phone || 'Telefon yok',
                plan: user.plan || 'Basic',
                status: 'active',
                created_at: user.registrationDate || user.createdAt || new Date().toISOString(),
                source: 'localStorage-main'
            });
        });

        // Auth kullanıcıları (registered-users)
        const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
        authUsers.forEach(user => {
            // Duplikasyon kontrolü - email bazında
            const existsInLocal = localUsers.find(lu => lu.email === user.email);
            const existsInAPI = users.find(u => u.email === user.email);

            if (!existsInLocal && !existsInAPI) {
                localUsers.push({
                    id: `auth_${user.email || Date.now()}`,
                    first_name: user.firstName || user.fullName?.split(' ')[0] || 'Bilinmiyor',
                    last_name: user.lastName || user.fullName?.split(' ').slice(1).join(' ') || '',
                    email: user.email || 'Email yok',
                    phone: user.phone || 'Telefon yok',
                    plan: user.plan || 'Basic',
                    status: user.status || 'active',
                    created_at: user.registrationDate || user.createdAt || new Date().toISOString(),
                    source: 'localStorage-auth'
                });
            }
        });

        // Kullanıcıları birleştir (API + Local Storage)
        const allUsers = [...users, ...localUsers];
        console.log('📊 Toplam kullanıcı sayısı:', allUsers.length, '(API:', users.length, '+ Local:', localUsers.length, ')');

        // Tarihe göre sırala (en yeni önce)
        allUsers.sort((a, b) => {
            const dateA = new Date(a.created_at || 0);
            const dateB = new Date(b.created_at || 0);
            return dateB - dateA;
        });

        const usersTableBody = document.getElementById('users-table-body');
        if (!usersTableBody) {
            console.log('❌ Users table body bulunamadı!');
            return;
        }

        usersTableBody.innerHTML = '';

        users.forEach(user => {
            const row = document.createElement('tr');

            const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Bilinmiyor';
            const userEmail = user.email || 'E-posta yok';
            const userPhone = user.phone || 'Telefon yok';
            const userPlan = user.plan || 'Basic';
            const userStatus = user.status || 'active';
            const userDate = user.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : 'Bilinmiyor';
            const userId = user.id;

            // Status display
            const statusText = userStatus === 'active' ? 'Aktif' : 
                              userStatus === 'pending' ? 'Onay Bekliyor' : 'Pasif';
            const statusClass = userStatus === 'active' ? 'active' : 
                               userStatus === 'pending' ? 'pending' : 'inactive';

            row.innerHTML = `
                <td>
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 0.875rem;">
                            ${userName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div style="font-weight: 600; color: #ffffff;">${userName}</div>
                            <div style="font-size: 0.75rem; color: #a0a0a0;">ID: ${userId}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <div style="color: #ffffff;">${userEmail}</div>
                    <div style="font-size: 0.75rem; color: #a0a0a0;">${userPhone}</div>
                </td>
                <td><span class="plan ${userPlan.toLowerCase()}">${userPlan}</span></td>
                <td style="color: #a0a0a0;">${userDate}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-small btn-primary" onclick="viewUserDetails('${userId}')" title="Detayları Görüntüle">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${userStatus === 'pending' ? `
                            <button class="btn btn-small btn-success" onclick="approveUser('${userId}')" title="Onayla">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
                        <button class="btn btn-small btn-outline" onclick="editUser('${userId}')" title="Düzenle">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </td>
            `;
            usersTableBody.appendChild(row);
        });

        updateUserCount(users.length);
        console.log('✅ Kullanıcı tablosu güncellendi');

    } catch (error) {
        console.error('❌ Kullanıcı verileri yüklenirken hata:', error);
        const usersTableBody = document.getElementById('users-table-body');
        if (usersTableBody) {
            usersTableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: #dc3545; padding: 2rem;">
                        <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                        <br>
                        Kullanıcılar yüklenirken hata oluştu
                        <br>
                        <small>${error.message}</small>
                    </td>
                </tr>
            `;
        }
        showAlert('Kullanıcı verileri yüklenemedi: ' + error.message, 'error');
    }
}

// Orders Data Functions
async function loadOrdersData() {
    console.log('📦 Sipariş verileri yükleniyor (API + Local Storage)...');

    try {
        let orders = [];

        // 1. Backend API'den siparişleri çek
        try {
            const response = await fetch('/api/admin/orders');
            if (response.ok) {
                const data = await response.json();
                orders = data.orders || [];
                console.log('✅ API\'den sipariş verileri alındı:', orders.length);
            }
        } catch (apiError) {
            console.log('⚠️ API\'ye erişilemedi, sadece local storage kullanılacak');
        }

        // 2. Local Storage'dan siparişleri al ve birleştir
        const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

        // Tüm local siparişleri topla
        const allLocalOrders = [...adminOrders, ...userOrders];

        // Duplikasyon kontrolü - ID bazında
        const localOnlyOrders = allLocalOrders.filter(localOrder => {
            const localId = localOrder.id || localOrder.timestamp;
            return !orders.find(apiOrder => 
                apiOrder.id === localId || apiOrder.timestamp === localId
            );
        });

        // Local siparişleri API formatına dönüştür
        const formattedLocalOrders = localOnlyOrders.map(order => ({
            id: order.id || `local_${order.timestamp || Date.now()}`,
            user: order.user || order.customerName || 'Local Kullanıcı',
            user_email: order.user_email || 'email@yok.com',
            platform: order.platform || 'Bilinmiyor',
            comment_count: order.commentCount || order.comment_count || 0,
            rating: order.rating || 5,
            total_price: order.totalPrice || order.total_price || 0,
            status: order.status || 'pending',
            progress: order.progress || 0,
            product_url: order.productUrl || order.product_url || '',
            custom_comment: order.customComment || order.custom_comment || '',
            keywords: order.keywords || '',
            shipping_tracking_number: order.shipping_tracking_number || '',
            shipping_status: order.shipping_status || 'not_shipped',
            shipping_notes: order.shipping_notes || '',
            manual_order_number: order.manual_order_number || '',
            created_at: order.createdAt || order.created_at || order.timestamp || new Date().toISOString(),
            updated_at: order.updatedAt || order.updated_at || new Date().toISOString(),
            source: 'localStorage'
        }));

        // Tüm siparişleri birleştir
        orders = [...orders, ...formattedLocalOrders];
        console.log('📦 Toplam sipariş sayısı:', orders.length, '(API + Local Storage)');

        // Tarihe göre sırala (en yeni önce)
        orders = orders.sort((a, b) => {
            const dateA = new Date(a.created_at || a.createdAt || a.timestamp || 0);
            const dateB = new Date(b.created_at || b.createdAt || b.timestamp || 0);
            return dateB - dateA;
        });

        let ordersContainer = document.getElementById('admin-orders-container');

        // Eğer container yoksa oluştur
        if (!ordersContainer) {
            const ordersSection = document.getElementById('orders');
            if (ordersSection) {
                const existingContainer = ordersSection.querySelector('.orders-stats');
                if (existingContainer) {
                    const newContainer = document.createElement('div');
                    newContainer.id = 'admin-orders-container';
                    newContainer.className = 'admin-orders-list';
                    existingContainer.insertAdjacentElement('afterend', newContainer);
                    ordersContainer = newContainer;
                }
            }
        }

        if (!ordersContainer) {
            console.error('❌ Orders container bulunamadı!');
            return;
        }

        updateElement('admin-orders-total', orders.length);
        updateElement('admin-orders-pending', orders.filter(o => o.status === 'pending').length);
        updateElement('admin-orders-processing', orders.filter(o => o.status === 'processing').length);
        updateElement('admin-orders-completed', orders.filter(o => o.status === 'completed').length);

        if (orders.length === 0) {
            ordersContainer.innerHTML = `
                <div class="empty-orders">
                    <div class="empty-icon">
                        <i class="fas fa-shopping-cart"></i>
                    </div>
                    <h3>Henüz sipariş yok</h3>
                    <p>Kullanıcılar sipariş verdikçe burada görünecek</p>
                </div>
            `;
            return;
        }

        let ordersHTML = '';
        orders.forEach(order => {
            const orderDate = formatOrderDate(order.created_at || order.createdAt || order.timestamp);
            const statusClass = getStatusClass(order.status);
            const progress = order.progress || 0;
            const orderId = order.id || 'order_' + (order.timestamp || Date.now());

            // Kullanıcı verilerini al
        const orderUser = order.user || order.first_name + ' ' + order.last_name || order.user_email || 'Bilinmeyen Kullanıcı';
        const orderUserEmail = order.user_email || order.email || 'Email bulunamadı';

        ordersHTML += `
                <div class="order-card" data-order-id="${orderId}" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 1.5rem; margin-bottom: 1.5rem; transition: all 0.3s ease;">
                    <div class="order-header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                        <div class="order-info" style="flex: 1;">
                            <h4 style="color: #ffffff; margin: 0 0 0.5rem 0; font-size: 1.1rem;">Sipariş #${orderId}</h4>

                            <div class="order-user-info" style="margin: 0.75rem 0; padding: 0.75rem; background: rgba(0, 212, 170, 0.08); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px;">
                                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                                    <i class="fas fa-user" style="color: #00d4aa; font-size: 0.9rem;"></i>
                                    <span style="color: #ffffff; font-weight: 600; font-size: 0.95rem;">${orderUser}</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <i class="fas fa-envelope" style="color: #a0a0a0; font-size: 0.8rem;"></i>
                                    <span style="color: #a0a0a0; font-size: 0.85rem;">${orderUserEmail}</span>
                                </div>
                            </div>

                            ${order.manual_order_number ? `
                            <div class="manual-order-badge" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 6px; padding: 0.5rem; display: inline-block;">
                                <span style="color: #00d4aa; font-size: 0.85rem; font-weight: 600;">
                                    <i class="fas fa-receipt"></i> Order No: ${order.manual_order_number}
                                </span>
                            </div>
                            ` : ''}

                            <div class="platform-info" style="display: flex; align-items: center; gap: 0.5rem; margin: 0.5rem 0;">
                                <i class="${getPlatformIcon(order.platform)}" style="color: #00d4aa;"></i>
                                <span style="color: #ffffff; font-weight: 600;">${order.platform?.toUpperCase() || 'N/A'}</span>
                            </div>
                        </div>
                        <div class="order-status-section" style="text-align: right;">
                            <span class="order-status ${statusClass}" style="padding: 0.5rem 1rem; border-radius: 8px; font-weight: 600; font-size: 0.8rem;">${getStatusText(order.status)}</span>
                            <div style="margin-top: 0.5rem;">
                                <button class="btn btn-outline btn-small" onclick="viewOrderDetails('${orderId}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                                    <i class="fas fa-eye"></i>
                                    Detaylar
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="order-details" style="margin-bottom: 1rem;">
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Yorum Sayısı:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${order.comment_count || order.commentCount || 0}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Rating:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${'★'.repeat(order.rating || 0)}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Tutar:</span>
                                <span class="detail-value" style="color: #00d4aa; font-weight: 700; font-size: 0.95rem;">$${order.total_price || order.totalPrice}</span>
                            </div>
                            <div class="order-detail-row" style="display: flex; justify-content: space-between; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 6px;">
                                <span class="detail-label" style="color: #a0a0a0; font-size: 0.85rem;">Tarih:</span>
                                <span class="detail-value" style="color: #ffffff; font-weight: 600;">${orderDate}</span>
                            </div>
                        </div>
                    </div>

                    <div class="order-progress">
                        <div class="progress-info">
                            <span>İlerleme</span>
                            <span>${progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>

                    ${order.shipping_tracking_number || order.manual_order_number || order.shipping_notes ? `
                    <div class="shipping-info" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                        <h5 style="color: #00d4aa; margin-bottom: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-truck"></i> Kargo Bilgileri
                        </h5>
                        ${order.manual_order_number ? `
                        <div class="shipping-detail-row">
                            <span class="detail-label">Order No:</span>
                            <span class="detail-value" style="font-family: monospace; color: #00d4aa;">${order.manual_order_number}</span>
                        </div>
                        ` : ''}
                        ${order.shipping_tracking_number ? `
                        <div class="shipping-detail-row">
                            <span class="detail-label">Takip No:</span>
                            <span class="detail-value" style="font-family: monospace; color: #00d4aa;">${order.shipping_tracking_number}</span>
                        </div>
                        ` : ''}
                        <div class="shipping-detail-row">
                            <span class="status ${getShippingStatusClass(order.shipping_status)}">${getShippingStatusText(order.shipping_status)}</span>
                        </div>
                        ${order.shipping_notes ? `
                        <div class="shipping-detail-row">
                            <span class="detail-label">Notlar:</span>
                            <span class="detail-value">${order.shipping_notes}</span>
                        </div>
                        ` : ''}
                    </div>
                    ` : ''}

                    <div class="order-actions">
                        <button class="btn ${order.status === 'pending' ? 'btn-success' : 'btn-outline'} btn-small" 
                                onclick="startOrderProcessing('${orderId}')" 
                                ${order.status !== 'pending' ? 'disabled' : ''}>
                            <i class="fas fa-play"></i>
                            ${order.status === 'pending' ? 'Başlat' : 'Başlatıldı'}
                        </button>
                        <button class="btn btn-primary btn-small" onclick="updateOrderStatus('${orderId}', 'completed')">
                            <i class="fas fa-check"></i>
                            Tamamla
                        </button>
                        <button class="btn btn-danger btn-small" onclick="updateOrderStatus('${orderId}', 'cancelled')">
                            <i class="fas fa-times"></i>
                            İptal Et
                        </button>
                        <button class="btn btn-outline btn-small" onclick="updateShippingInfo('${orderId}')">
                            <i class="fas fa-truck"></i>
                            Kargo
                        </button>
                    </div>
                </div>
            `;
        });

        // Orders container'a CSS stilleri ekle
        ordersContainer.style.cssText = `
            display: grid;
            gap: 1.5rem;
            padding: 1rem 0;
        `;

        ordersContainer.innerHTML = ordersHTML;

    } catch (error) {
        console.error('❌ Sipariş verileri yükleme hatası:', error);
        showAlert('Sipariş verileri yüklenirken hata oluştu', 'error');
    }
}

// Chat Data Functions
function loadChatData() {
    console.log('💬 Chat verileri yükleniyor...');

    const chatData = JSON.parse(localStorage.getItem('adminLiveChats') || '[]');
    const container = document.getElementById('active-chats-container');

    updateElement('chat-count', chatData.length);
    updateElement('pending-chats', chatData.filter(chat => chat.status === 'waiting').length);

    if (!container) return;

    if (chatData.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-comments"></i>
                <h3>Henüz aktif sohbet bulunmuyor</h3>
                <p>Kullanıcılar canlı destek talep ettiğinde burada görünecek.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = chatData.map(chat => `
        <div class="chat-item">
            <div class="chat-info">
                <div class="chat-user">${chat.customerName}</div>
                <div class="chat-message">${chat.lastMessage}</div>
                <div class="chat-time">${chat.startTime}</div>
            </div>
            <div class="chat-actions">
                <span class="chat-status ${chat.status}">${chat.status === 'waiting' ? 'Bekliyor' : 'Aktif'}</span>
                <button class="btn btn-outline btn-small" onclick="respondToChat('${chat.id}')">
                    <i class="fas fa-reply"></i>
                    Cevapla
                </button>
            </div>
        </div>
    `).join('');
}

// Tickets Data Functions
async function loadTicketsData() {
    console.log('🎫 Ticket verileri yükleniyor...');

    try {
        // API'den ticket'ları al
        let tickets = [];
        try {
            const response = await fetch('/api/support/tickets');
            if (response.ok) {
                const data = await response.json();
                tickets = data.tickets || [];
            }
        } catch (apiError) {
            console.log('⚠️ API\'ye erişilemedi, localStorage kullanılacak');
        }

        // Fallback: localStorage'dan ticket'ları al
        if (tickets.length === 0) {
            tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        }

        const container = document.getElementById('admin-tickets-container');

        updateElement('total-tickets', tickets.length);
        updateElement('open-tickets', tickets.filter(t => t.status === 'open').length);

        if (!container) return;

        if (tickets.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="text-align: center; padding: 3rem; color: #a0a0a0;">
                    <i class="fas fa-ticket-alt" style="font-size: 3rem; margin-bottom: 1rem; color: #00d4aa;"></i>
                    <h3 style="color: #ffffff; margin-bottom: 1rem;">Henüz destek talebi yok</h3>
                    <p>Kullanıcılar destek talebi oluşturduğunda burada görünecek.</p>
                </div>
            `;
            return;
        }

        // Tarihe göre sırala (en yeni önce)
        tickets.sort((a, b) => new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt));

        container.innerHTML = tickets.map(ticket => {
            const createdDate = new Date(ticket.created_at || ticket.createdAt).toLocaleDateString('tr-TR');
            const statusText = ticket.status === 'open' ? 'Açık' : 
                              ticket.status === 'in_progress' ? 'İncelemede' : 
                              ticket.status === 'resolved' ? 'Çözüldü' : 'Kapalı';
            const statusClass = ticket.status === 'open' ? 'open' : 
                               ticket.status === 'resolved' ? 'resolved' : 'closed';

            const priorityText = {
                'low': 'Düşük',
                'medium': 'Orta', 
                'high': 'Yüksek',
                'urgent': 'Acil'
            }[ticket.priority] || 'Orta';

            const categoryText = {
                'teknik': 'Teknik Sorun',
                'siparis': 'Sipariş',
                'odeme': 'Ödeme',
                'hesap': 'Hesap',
                'genel': 'Genel',
                'diger': 'Diğer'
            }[ticket.category] || ticket.category;

            return `
                <div class="ticket-card" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; transition: all 0.3s ease;" onmouseover="this.style.borderColor='#00d4aa'" onmouseout="this.style.borderColor='rgba(51, 51, 68, 0.4)'">
                    <div class="ticket-header" style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                        <div class="ticket-info">
                            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                                <h4 style="color: #ffffff; margin: 0; font-size: 1.1rem;">Ticket #${ticket.id}</h4>
                                <span class="ticket-status ${statusClass}" style="padding: 0.25rem 0.75rem; border-radius: 15px; font-size: 0.75rem; font-weight: 600; ${statusClass === 'open' ? 'background: rgba(40, 167, 69, 0.2); color: #28a745;' : statusClass === 'resolved' ? 'background: rgba(0, 212, 170, 0.2); color: #00d4aa;' : 'background: rgba(108, 117, 125, 0.2); color: #6c757d;'}">${statusText}</span>
                            </div>
                            <div class="ticket-subject" style="color: #ffffff; font-weight: 600; margin-bottom: 0.75rem; font-size: 1rem;">${ticket.subject}</div>
                            <div class="ticket-meta" style="display: flex; gap: 1rem; font-size: 0.875rem;">
                                <span class="ticket-category" style="background: rgba(51, 51, 68, 0.3); color: #a0a0a0; padding: 0.25rem 0.5rem; border-radius: 4px;">${categoryText}</span>
                                <span class="ticket-priority priority-${ticket.priority}" style="padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; ${ticket.priority === 'urgent' ? 'background: rgba(220, 53, 69, 0.2); color: #dc3545;' : ticket.priority === 'high' ? 'background: rgba(255, 107, 53, 0.2); color: #ff6b35;' : ticket.priority === 'medium' ? 'background: rgba(255, 193, 7, 0.2); color: #ffc107;' : 'background: rgba(108, 117, 125, 0.2); color: #6c757d;'}">${priorityText}</span>
                            </div>
                        </div>
                        <div class="ticket-user-info" style="text-align: right; color: #a0a0a0; font-size: 0.875rem;">
                            <div style="margin-bottom: 0.25rem;">
                                <i class="fas fa-user" style="margin-right: 0.25rem;"></i>
                                ${ticket.user_name || 'Kullanıcı'}
                            </div>
                            <div>
                                <i class="fas fa-envelope" style="margin-right: 0.25rem;"></i>
                                ${ticket.user_email || 'Email yok'}
                            </div>
                        </div>
                    </div>

                    <div class="ticket-preview" style="margin-bottom: 1rem;">
                        <p style="color: #a0a0a0; line-height: 1.5; margin: 0; background: rgba(51, 51, 68, 0.2); padding: 1rem; border-radius: 8px; border-left: 3px solid #00d4aa;">${ticket.message.substring(0, 200)}${ticket.message.length > 200 ? '...' : ''}</p>
                    </div>

                    <div class="ticket-footer" style="display: flex; justify-content: space-between; align-items: center; padding-top: 1rem; border-top: 1px solid rgba(51, 51, 68, 0.4);">
                        <div class="ticket-date" style="display: flex; align-items: center; gap: 0.5rem; color: #a0a0a0; font-size: 0.875rem;">
                            <i class="fas fa-calendar"></i>
                            ${createdDate}
                        </div>
                        <div class="ticket-actions" style="display: flex; gap: 0.5rem;">
                            <button class="btn btn-outline btn-small" onclick="viewTicketDetails('${ticket.id}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                                <i class="fas fa-eye"></i>
                                Görüntüle
                            </button>
                            <button class="btn btn-primary btn-small" onclick="respondToTicket('${ticket.id}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                                <i class="fas fa-reply"></i>
                                Cevapla
                            </button>
                            ${ticket.status === 'open' ? `
                                <button class="btn btn-success btn-small" onclick="resolveTicket('${ticket.id}')" style="padding: 0.5rem 1rem; font-size: 0.8rem;">
                                    <i class="fas fa-check"></i>
                                    Çöz
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        console.log(`✅ ${tickets.length} ticket yüklendi`);

    } catch (error) {
        console.error('❌ Ticket verileri yükleme hatası:', error);
        const container = document.getElementById('admin-tickets-container');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #dc3545;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                    <h3>Ticket verileri yüklenemedi</h3>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }
}

// Content Data Functions
function loadContentData() {
    console.log('📝 İçerik verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-content-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        // Load hero content
        if (data.hero) {
            setValue('hero-title', data.hero.title);
            setValue('hero-description', data.hero.description);
        }

        // Load site settings
        if (data.site) {
            setValue('site-title', data.site.title);
            setValue('site-description', data.site.description);
        }
    }
}

// Settings Data Functions
function loadSettingsData() {
    console.log('⚙️ Ayar verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-settings-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        setValue('contact-email', data.contactEmail || 'info@revumesh.com');
        setValue('contact-phone', data.contactPhone || '+90 XXX XXX XX XX');
    }
}

// New Members Data Functions
function loadNewMembersData() {
    console.log('👥 Yeni üye verileri yükleniyor...');

    const newMembersGrid = document.getElementById('new-members-grid');
    if (!newMembersGrid) return;

    // Get all users
    const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
    const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
    const allUsers = [...mainUsers, ...authUsers];

    // Filter users from last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newMembers = allUsers.filter(user => {
        const userDate = new Date(user.registrationDate || user.createdAt || Date.now());
        return userDate >= sevenDaysAgo;
    });

    // Sort by registration date (newest first)
    newMembers.sort((a, b) => {
        const dateA = new Date(a.registrationDate || a.createdAt || 0);
        const dateB = new Date(b.registrationDate || b.createdAt || 0);
        return dateB - dateA;
    });

    console.log('👥 Yeni üyeler:', newMembers.length, 'adet');

    // Setup filter buttons
    setupNewMembersFilters(newMembers);

    // Display new members
    displayNewMembers(newMembers, 'all');

    // Update stats
    updateNewMembersStats(newMembers);
}

function setupNewMembersFilters(allNewMembers) {
    const filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');

            const filter = this.getAttribute('data-filter');
            displayNewMembers(allNewMembers, filter);
        });
    });
}

function displayNewMembers(allNewMembers, filter) {
    const newMembersGrid = document.getElementById('new-members-grid');
    if (!newMembersGrid) return;

    let filteredMembers = [...allNewMembers];

    // Apply filter
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    switch(filter) {
        case 'today':
            filteredMembers = allNewMembers.filter(user => {
                const userDate = new Date(user.registrationDate || user.createdAt);
                return userDate >= today;
            });
            break;
        case 'week':
            // Already filtered for 7 days
            break;
        case 'pending':
            filteredMembers = allNewMembers.filter(user => user.status !== 'Aktif');
            break;
    }

    if (filteredMembers.length === 0) {
        newMembersGrid.innerHTML = `
            <div class="empty-new-members" style="grid-column: 1 / -1;">
                <div class="empty-icon">
                    <i class="fas fa-user-plus"></i>
                </div>
                <h3>Yeni üye bulunamadı</h3>
                <p>Seçilen filtreye uygun yeni üye bulunmuyor.</p>
            </div>
        `;
        return;
    }

    newMembersGrid.innerHTML = filteredMembers.map(member => {
        const memberName = member.fullName || (member.firstName && member.lastName ? 
            member.firstName + ' ' + member.lastName : '') || member.name || 'Bilinmiyor';
        const memberEmail = member.email || 'Bilinmiyor';
        const memberPhone = member.phone || 'Belirtilmemiş';
        const memberPlan = member.plan || 'Basic';
        const memberStatus = member.status || 'Onay Bekliyor';
        const memberId = member.id || member.email || Date.now();

        const registerDate = new Date(member.registrationDate || member.createdAt);
        const timeAgo = getTimeAgo(registerDate);

        const isToday = registerDate.toDateString() === new Date().toDateString();
        const statusClass = memberStatus === 'Aktif' ? 'approved' : 'pending';

        return `
            <div class="new-member-card ${statusClass}" data-member-id="${memberId}">
                <div class="member-time">${timeAgo}</div>

                <div class="member-header">
                    <div class="member-avatar">
                        ${memberName.charAt(0).toUpperCase()}
                    </div>
                    <div class="member-info">
                        <h4>${memberName}</h4>
                        <p class="member-email">${memberEmail}</p>
                    </div>
                </div>

                <div class="member-details">
                    <div class="detail-row">
                        <span class="detail-label">Telefon:</span>
                        <span class="detail-value">${memberPhone}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Plan:</span>
                        <span class="detail-value plan ${memberPlan.toLowerCase()}">${memberPlan}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Durum:</span>
                        <span class="member-status ${statusClass}">${memberStatus}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Kayıt:</span>
                        <span class="detail-value">${registerDate.toLocaleDateString('tr-TR')} ${registerDate.toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})}</span>
                    </div>
                </div>

                <div class="member-actions">
                    ${memberStatus !== 'Aktif' ? `
                        <button class="action-btn approve" onclick="approveMember('${memberId}')">
                            <i class="fas fa-check"></i>
                            Onayla
                        </button>
                        <button class="action-btn reject" onclick="rejectMember('${memberId}')">
                            <i class="fas fa-times"></i>
                            Reddet
                        </button>
                    ` : `
                        <button class="action-btn view" onclick="viewUserDetails('${memberId}')">
                            <i class="fas fa-eye"></i>
                            Detaylar
                        </button>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

function updateNewMembersStats(newMembers) {
    if (!newMembers) {
        // Load data if not provided
        const mainUsers = JSON.parse(localStorage.getItem('trustreviewz-users') || '[]');
        const authUsers = JSON.parse(localStorage.getItem('registered-users') || '[]');
        const allUsers = [...mainUsers, ...authUsers];

        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        newMembers = allUsers.filter(user => {
            const userDate = new Date(user.registrationDate || user.createdAt || Date.now());
            return userDate >= sevenDaysAgo;
        });
    }

    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    const todayMembers = newMembers.filter(user => {
        const userDate = new Date(user.registrationDate || user.createdAt);
        return userDate >= todayStart;
    });

    updateElement('new-members-today', todayMembers.length);
    updateElement('new-members-week', newMembers.length);
}

function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dk önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays === 1) return 'Dün';
    return `${diffDays} gün önce`;
}

// Platform chart başlatma
function initializePlatformChart() {
    const ctx = document.getElementById('platformChart');
    if (ctx && typeof Chart !== 'undefined') {
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Etsy', 'eBay', 'Fiverr'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: [
                        'rgba(255, 165, 0, 0.8)',
                        'rgba(0, 123, 255, 0.8)',
                        'rgba(40, 167, 69, 0.8)'
                    ],
                    borderColor: [
                        '#ffa500',
                        '#007bff',
                        '#28a745'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            padding: 20
                        }
                    }
                }
            }
        });
    }
}

// Admin panel için yavaş ve kontrollü progress simülasyonu
function startOrderProgressSimulation(orderId) {
    console.log(`📈 Admin panel: Sipariş ${orderId} için YAVAS progress simülasyonu başlatılıyor...`);

    let currentProgress = 5; // Daha düşük başlangıç
    let lastUIUpdate = 0;

    const progressInterval = setInterval(() => {
        if (currentProgress < 100) {
            // Çok daha yavaş artış: 1-4% arası
            const increment = Math.random() * 3 + 1; // 1-4% arası artış
            currentProgress += increment;

            if (currentProgress > 100) currentProgress = 100;

            const progressPercent = Math.floor(currentProgress);

            // Local storage güncelle (her seferinde değil, belirli aralıklarla)
            if (progressPercent % 5 === 0 || progressPercent >= 100) {
                updateOrderProgressInStorage(orderId, progressPercent);
            }

            console.log(`📊 Progress güncellendi: Sipariş ${orderId} - ${progressPercent}%`);

            // Milestone bildirimleri (sadece önemli aşamalarda)
            if ([20, 40, 60, 80].includes(progressPercent)) {
                const milestoneMessages = {
                    20: 'Siparişin analiz edildi',
                    40: 'Yorumlar hazırlanıyor',
                    60: 'Yorumlar gönderilmeye başlandı',
                    80: 'Son yorumlar işleniyor'
                };
                addAdminNotification('order', `📊 Sipariş #${orderId}: %${progressPercent} - ${milestoneMessages[progressPercent]}`, orderId);
            } else if (progressPercent >= 100) {
                addAdminNotification('order', `🎉 Sipariş #${orderId}: Tamamlandı! Tüm yorumlar başarıyla gönderildi`, orderId);
                clearInterval(progressInterval);
                showAlert(`🎉 Sipariş #${orderId} başarıyla tamamlandı!`, 'success');
            }

            // UI güncellemesini kontrollü yap (yanıp sönmeyi önlemek için)
            const now = Date.now();
            if (now - lastUIUpdate > 3000 || progressPercent >= 100) { // 3 saniyede bir güncelle
                lastUIUpdate = now;

                if (currentSection === 'orders') {
                    // Sadece o siparişin progress bar'ını güncelle, tüm listeyi yeniden yükleme
                    updateSingleOrderProgressOnly(orderId, progressPercent);
                }
            }

        } else {
            clearInterval(progressInterval);
            console.log(`✅ Progress simülasyonu tamamlandı: ${orderId}`);
        }
    }, 4000 + Math.random() * 2000); // 4-6 saniye arası (çok daha yavaş)
}

// Sadece progress bar'ı güncelleyen optimized fonksiyon
function updateSingleOrderProgressOnly(orderId, progress) {
    const orderCard = document.querySelector(`.order-card[data-order-id="${orderId}"]`);
    if (!orderCard) return;

    const progressBarFill = orderCard.querySelector('.progress-fill');
    const progressText = orderCard.querySelector('.order-progress .progress-info span:last-child');

    if (progressBarFill) {
        progressBarFill.style.width = `${progress}%`;
        progressBarFill.style.transition = 'width 1s ease-in-out'; // Smooth transition
    }

    if (progressText) {
        progressText.textContent = `${progress}%`;
    }

    console.log(`🎨 Sadece progress bar güncellendi: ${orderId} - ${progress}%`);
}

// Storage güncelleme helper
function updateOrderProgressInStorage(orderId, progress) {
    const status = progress >= 100 ? 'completed' : 'processing';

    // User orders güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const userOrderIndex = userOrders.findIndex(order => order.id == orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].progress = progress;
        userOrders[userOrderIndex].status = status;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
    }

    // Admin orders güncelle
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].progress = progress;
        adminOrders[adminOrderIndex].status = status;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
    }
}

function approveMember(memberId) {
    if (confirm('Bu üyeyi onaylamak istediğinizden emin misiniz?')) {
        console.log('🔄 Onaylama işlemi başlatılıyor, Üye ID:', memberId);

        // Update member status via API
        fetch('/api/admin/users/approve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: memberId })
        })
        .then(response => {
            console.log('API Response Status:', response.status);
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Onaylama başarısız!');
                });
            }
            return response.json();
        })
        .then(data => {
            console.log('✅ Onaylama başarılı:', data);
            showAlert(data.message || 'Üye başarıyla onaylandı! 🎉', 'success');

            // Refresh all data
            loadUsersData();
            loadNewMembersData();
            loadDashboardData();
        })
        .catch(error => {
            console.error('❌ Onaylama hatası:', error);
            showAlert(error.message || 'Üye onaylanırken bir hata oluştu.', 'error');
        });
    }
}

function approveUser(userId) {
    console.log('🔄 approveUser çağrıldı, User ID:', userId);
    approveMember(userId);
}

function rejectMember(memberId) {
    if (confirm('Bu üyeyi reddetmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
        console.log('🔄 Reddetme işlemi başlatılıyor, Üye ID:', memberId);

        // Remove member via API
        fetch('/api/admin/users/reject', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: memberId })
        })
        .then(response => {
            console.log('API Response Status:', response.status);
            if (!response.ok) {
                return response.json().then(err => {
                    throw new Error(err.error || 'Reddetme başarısız!');
                });
            }
            return response.json();
        })
        .then(data => {
            console.log('✅ Reddetme başarılı:', data);
            showAlert(data.message || 'Üye başarıyla reddedildi.', 'success');

            // Refresh all data
            loadUsersData();
            loadNewMembersData();
            loadDashboardData();
        })
        .catch(error => {
            console.error('❌ Reddetme hatası:', error);
            showAlert(error.message || 'Üye reddedilirken bir hata oluştu.', 'error');
        });
    }
}

// Packages Data Functions
function loadPackagesData() {
    console.log('📦 Paket verileri yükleniyor...');

    const packagesGrid = document.getElementById('packagesGrid');
    if (!packagesGrid) return;

    // Default packages
    const defaultPackages = [
        {
            id: 1,
            count: 5,
            price: 40,
            discount: 0,
            popular: false,
            active: true
        },
        {
            id: 2,
            count: 10,
            price: 80,
            discount: 0,
            popular: false,
            active: true
        },
        {
            id: 3,
            count: 15,
            price: 114,
            originalPrice: 120,
            discount: 5,
            popular: true,
            active: true
        },
        {
            id: 4,
            count: 20,
            price: 160,
            discount: 0,
            popular: false,
            active: true
        },
        {
            id: 5,
            count: 25,
            price: 180,
            originalPrice: 200,
            discount: 10,
            popular: false,
            active: true
        },
        {
            id: 6,
            count: 30,
            price: 204,
            originalPrice: 240,
            discount: 15,
            popular: false,
            active: true
        }
    ];

    // Load saved packages or use defaults
    const savedPackages = localStorage.getItem('admin-packages-data');
    const packages = savedPackages ? JSON.parse(savedPackages) : defaultPackages;

    // Save defaults if no saved data
    if (!savedPackages) {
        localStorage.setItem('admin-packages-data', JSON.stringify(defaultPackages));
        updateDashboardPackages(defaultPackages);
    }

    displayPackages(packages);
}

function displayPackages(packages) {
    const packagesGrid = document.getElementById('packagesGrid');
    if (!packagesGrid) return;

    packagesGrid.innerHTML = '';

    packages.forEach(pkg => {
        const packageCard = document.createElement('div');
        packageCard.className = `package-card ${pkg.popular ? 'popular' : ''}`;
        packageCard.setAttribute('data-package-id', pkg.id);

        let discountHtml = '';
        if (pkg.discount > 0) {
            discountHtml = `
                <div class="package-discount">
                    <div class="package-discount-text">%${pkg.discount} İndirim</div>
                </div>
            `;
        }

        let priceDisplay = `$${pkg.price}`;
        if (pkg.originalPrice && pkg.originalPrice > pkg.price) {
            priceDisplay = `<span style="text-decoration: line-through; color: #a0a0a0;">$${pkg.originalPrice}</span> $${pkg.price}`;
        }

        packageCard.innerHTML = `
            ${pkg.popular ? '<div class="package-badge">En Popüler</div>' : ''}

            <div class="package-header">
                <div class="package-title">${pkg.count} Yorum</div>
                <div class="package-count">${pkg.count}</div>
                <div class="package-price">${priceDisplay}</div>
            </div>

            ${discountHtml}

            <div class="package-details">
                <div style="color: #a0a0a0; text-align: center; margin-bottom: 1rem;">
                    Her yorum $${(pkg.originalPrice || pkg.price) / pkg.count}
                    ${pkg.discount > 0 ? ` → $${pkg.price / pkg.count}` : ''}
                </div>
            </div>

            <div class="package-actions">
                <button class="btn btn-outline btn-small" onclick="editPackage(${pkg.id})">
                    <i class="fas fa-edit"></i>
                    Düzenle
                </button>
                <button class="btn btn-${pkg.popular ? 'outline' : 'primary'} btn-small" onclick="togglePopular(${pkg.id})">
                    <i class="fas fa-star"></i>
                    ${pkg.popular ? 'Popülerliği Kaldır' : 'Popüler Yap'}
                </button>
                <button class="btn btn-${pkg.active ? 'danger' : 'success'} btn-small" onclick="togglePackageStatus(${pkg.id})">
                    <i class="fas fa-${pkg.active ? 'eye-slash' : 'eye'}"></i>
                    ${pkg.active ? 'Devre Dışı' : 'Aktif Et'}
                </button>
            </div>

            <div class="package-edit-form" id="editForm${pkg.id}">
                <div class="package-form-row">
                    <div class="package-form-group">
                        <label>Yorum Sayısı</label>
                        <input type="number" id="editCount${pkg.id}" value="${pkg.count}" min="1">
                    </div>
                    <div class="package-form-group">
                        <label>Fiyat ($)</label>
                        <input type="number" id="editPrice${pkg.id}" value="${pkg.price}" min="0" step="0.01">
                    </div>
                </div>
                <div class="package-form-row">
                    <div class="package-form-group">
                        <label>Orijinal Fiyat ($)</label>
                        <input type="number" id="editOriginalPrice${pkg.id}" value="${pkg.originalPrice || ''}" min="0" step="0.01" placeholder="İndirim için">
                    </div>
                    <div class="package-form-group">
                        <label>İndirim (%)</label>
                        <input type="number" id="editDiscount${pkg.id}" value="${pkg.discount}" min="0" max="100">
                    </div>
                </div>
                <div class="package-form-actions">
                    <button class="btn btn-outline btn-small" onclick="cancelEditPackage(${pkg.id})">İptal</button>
                    <button class="btn btn-success btn-small" onclick="savePackageChanges(${pkg.id})">Kaydet</button>
                </div>
            </div>
        `;

        packagesGrid.appendChild(packageCard);
    });
}

function editPackage(packageId) {
    console.log('✏️ Paket düzenleniyor:', packageId);
    const editForm = document.getElementById(`editForm${packageId}`);
    if (editForm) {
        editForm.classList.toggle('active');

        // Eğer form açılıyorsa, mevcut değerleri inputlara yükle
        if (editForm.classList.contains('active')) {
            const savedPackages = localStorage.getItem('admin-packages-data');
            const packages = savedPackages ? JSON.parse(savedPackages) : [];
            const packageData = packages.find(pkg => pkg.id === packageId);

            if (packageData) {
                const countInput = document.getElementById(`editCount${packageId}`);
                const priceInput = document.getElementById(`editPrice${packageId}`);
                const originalPriceInput = document.getElementById(`editOriginalPrice${packageId}`);
                const discountInput = document.getElementById(`editDiscount${packageId}`);

                if (countInput) countInput.value = packageData.count;
                if (priceInput) priceInput.value = packageData.price;
                if (originalPriceInput) originalPriceInput.value = packageData.originalPrice || '';
                if (discountInput) discountInput.value = packageData.discount || 0;
            }
        }
    }
}

function cancelEditPackage(packageId) {
    const editForm = document.getElementById(`editForm${packageId}`);
    if (editForm) {
        editForm.classList.remove('active');
    }
}

function savePackageChanges(packageId) {
    console.log('💾 Paket değişiklikleri kaydediliyor:', packageId);

    const countInput = document.getElementById(`editCount${packageId}`);
    const priceInput = document.getElementById(`editPrice${packageId}`);
    const originalPriceInput = document.getElementById(`editOriginalPrice${packageId}`);
    const discountInput = document.getElementById(`editDiscount${packageId}`);

    if (!countInput || !priceInput) {
        showAlert('Form elemanları bulunamadı!', 'error');
        return;
    }

    const count = parseInt(countInput.value);
    const price = parseFloat(priceInput.value);
    const originalPrice = originalPriceInput ? parseFloat(originalPriceInput.value) || null : null;
    const discount = discountInput ? parseInt(discountInput.value) || 0 : 0;

    if (!count || count <= 0 || !price || price <= 0) {
        showAlert('Lütfen geçerli yorum sayısı ve fiyat girin!', 'error');
        return;
    }

    // Load current packages
    const savedPackages = localStorage.getItem('admin-packages-data');
    const packages = savedPackages ? JSON.parse(savedPackages) : [];

    // Find and update package
    const packageIndex = packages.findIndex(pkg => pkg.id === packageId);
    if (packageIndex !== -1) {
        packages[packageIndex] = {
            ...packages[packageIndex],
            count,
            price,
            originalPrice,
            discount
        };

        // Save packages
        localStorage.setItem('admin-packages-data', JSON.stringify(packages));

        // Update dashboard options
        updateDashboardPackages(packages);

        // Reload display
        displayPackages(packages);

        // Close edit form
        cancelEditPackage(packageId);

        showAlert('Paket başarıyla güncellendi! Dashboard\'a yansıtıldı.', 'success');
        console.log('✅ Paket güncellendi ve dashboard\'a senkronize edildi');
    } else {
        showAlert('Paket bulunamadı!', 'error');
    }
}

function togglePopular(packageId) {
    console.log('⭐ Popüler paket değiştiriliyor:', packageId);

    const savedPackages = localStorage.getItem('admin-packages-data');
    const packages = savedPackages ? JSON.parse(savedPackages) : [];

    // Find current package
    const packageIndex = packages.findIndex(pkg => pkg.id === packageId);
    if (packageIndex === -1) {
        showAlert('Paket bulunamadı!', 'error');
        return;
    }

    const wasPopular = packages[packageIndex].popular;

    if (wasPopular) {
        // Remove popular status
        packages[packageIndex].popular = false;
        showAlert('Paket popülerlikten çıkarıldı!', 'success');
    } else {
        // Remove popular from all packages first
        packages.forEach(pkg => pkg.popular = false);
        // Set this package as popular
        packages[packageIndex].popular = true;
        showAlert('Paket popüler olarak işaretlendi!', 'success');
    }

    // Save packages
    localStorage.setItem('admin-packages-data', JSON.stringify(packages));

    // Update dashboard options
    updateDashboardPackages(packages);

    // Reload display
    displayPackages(packages);

    console.log('✅ Popüler paket güncellendi ve dashboard\'a senkronize edildi');
}

function togglePackageStatus(packageId) {
    console.log('🔄 Paket durumu değiştiriliyor:', packageId);

    const savedPackages = localStorage.getItem('admin-packages-data');
    const packages = savedPackages ? JSON.parse(savedPackages) : [];

    // Find and toggle package
    const packageIndex = packages.findIndex(pkg => pkg.id === packageId);
    if (packageIndex !== -1) {
        const wasActive = packages[packageIndex].active;
        packages[packageIndex].active = !wasActive;

        // Save packages
        localStorage.setItem('admin-packages-data', JSON.stringify(packages));

        // Update dashboard options
        updateDashboardPackages(packages);

        // Reload display
        displayPackages(packages);

        const status = packages[packageIndex].active ? 'aktif edildi' : 'devre dışı bırakıldı';
        showAlert(`Paket ${status}! Dashboard'a yansıtıldı.`, 'success');

        console.log(`✅ Paket ${status} ve dashboard'a senkronize edildi`);
    } else {
        showAlert('Paket bulunamadı!', 'error');
    }
}

function addNewPackage() {
    const modalHTML = `
        <div class="new-package-modal" id="newPackageModal">
            <div class="new-package-modal-content">
                <div class="new-package-modal-header">
                    <h3>Yeni Paket Ekle</h3>
                    <button onclick="closeNewPackageModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="new-package-modal-body">
                    <div class="package-form-row">
                        <div class="package-form-group">
                            <label>Yorum Sayısı</label>
                            <input type="number" id="newPackageCount" min="1" placeholder="Örn: 50">
                        </div>
                        <div class="package-form-group">
                            <label>Fiyat ($)</label>
                            <input type="number" id="newPackagePrice" min="0" step="0.01" placeholder="Örn: 300">
                        </div>
                    </div>
                    <div class="package-form-row">
                        <div class="package-form-group">
                            <label>Orijinal Fiyat ($) - İsteğe Bağlı</label>
                            <input type="number" id="newPackageOriginalPrice" min="0" step="0.01" placeholder="İndirim göstermek için">
                        </div>
                        <div class="package-form-group">
                            <label>İndirim (%)</label>
                            <input type="number" id="newPackageDiscount" min="0" max="100" value="0">
                        </div>
                    </div>
                    <div class="package-form-group">
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="newPackagePopular">
                            Popüler paket olarak işaretle
                        </label>
                    </div>
                </div>
                <div class="new-package-modal-footer">
                    <button class="btn btn-outline" onclick="closeNewPackageModal()">İptal</button>
                    <button class="btn btn-primary" onclick="saveNewPackage()">Paketi Ekle</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeNewPackageModal() {
    const modal = document.getElementById('newPackageModal');
    if (modal) {
        modal.remove();
    }
}

function saveNewPackage() {
    const count = parseInt(document.getElementById('newPackageCount').value);
    const price = parseFloat(document.getElementById('newPackagePrice').value);
    const originalPrice = parseFloat(document.getElementById('newPackageOriginalPrice').value) || null;
    const discount = parseInt(document.getElementById('newPackageDiscount').value) || 0;
    const popular = document.getElementById('newPackagePopular').checked;

    if (!count || !price) {
        showAlert('Lütfen yorum sayısı ve fiyat girin!', 'error');
        return;
    }

    // Load current packages
    const savedPackages = localStorage.getItem('admin-packages-data');
    const packages = savedPackages ? JSON.parse(savedPackages) : [];

    // If this will be popular, remove popular from others
    if (popular) {
        packages.forEach(pkg => pkg.popular = false);
    }

    // Generate new ID
    const newId = packages.length > 0 ? Math.max(...packages.map(pkg => pkg.id)) + 1 : 1;

    // Add new package
    const newPackage = {
        id: newId,
        count,
        price,
        originalPrice,
        discount,
        popular,
        active: true
    };

    packages.push(newPackage);

    // Save packages
    localStorage.setItem('admin-packages-data', JSON.stringify(packages));

    // Update dashboard options
    updateDashboardPackages(packages);

    // Reload display
    displayPackages(packages);

    // Close modal
    closeNewPackageModal();

    showAlert('Yeni paket başarıyla eklendi!', 'success');
}

function updateDashboardPackages(packages) {
    // Update dashboard.html comment count select options
    // This will sync packages to the frontend user dashboard

    console.log('📦 Dashboard paketleri güncelleniyor...', packages.length, 'paket');

    // Store packages for dashboard.js to use
    const activePackages = packages.filter(pkg => pkg.active);
    localStorage.setItem('dashboard-packages', JSON.stringify(activePackages));

    // Also update main packages data
    localStorage.setItem('admin-packages-data', JSON.stringify(packages));

    // Trigger multiple update events for different scenarios
    window.dispatchEvent(new CustomEvent('packagesUpdated', { 
        detail: { packages: packages, activePackages: activePackages } 
    }));

    // Set a flag for dashboard to reload packages
    localStorage.setItem('packages-updated-flag', Date.now().toString());

    console.log('✅ Dashboard paketleri güncellendi:', activePackages.length, 'aktif paket');
}

function displayDeliveryOptions(deliveryOptions) {
    const deliveryOptionsGrid = document.getElementById('deliveryOptionsGrid');
    if (!deliveryOptionsGrid) return;

    deliveryOptionsGrid.innerHTML = '';

    deliveryOptions.forEach(option => {
        const optionCard = document.createElement('div');
        optionCard.className = `delivery-option-card ${option.isDefault ? 'default' : ''}`;
        optionCard.setAttribute('data-delivery-id', option.id);

        let priceDisplay = option.price > 0 ? `$${option.price}` : 'Ücretsiz';

        optionCard.innerHTML = `
            ${option.isDefault ? '<div class="delivery-badge">Varsayılan</div>' : ''}

            <div class="delivery-header">
                <div class="delivery-title">${option.duration}</div>
                <div class="delivery-duration">${option.duration}</div>
                <div class="delivery-price">${priceDisplay}</div>
            </div>

            <div class="delivery-details">
                <div style="color: #a0a0a0; text-align: center; margin-bottom: 1rem;">
                    ${option.description}
                </div>
            </div>

            <div class="delivery-actions">
                <button class="btn btn-outline btn-small" onclick="editDeliveryOption(${option.id})">
                    <i class="fas fa-edit"></i>
                    Düzenle
                </button>
                <button class="btn btn-${option.isDefault ? 'outline' : 'primary'} btn-small" onclick="toggleDefaultDelivery(${option.id})">
                    <i class="fas fa-star"></i>
                    ${option.isDefault ? 'Varsayılanlığı Kaldır' : 'Varsayılan Yap'}
                </button>
                <button class="btn btn-${option.active ? 'danger' : 'success'} btn-small" onclick="toggleDeliveryStatus(${option.id})">
                    <i class="fas fa-${option.active ? 'eye-slash' : 'eye'}"></i>
                    ${option.active ? 'Devre Dışı' : 'Aktif Et'}
                </button>
            </div>

            <div class="delivery-edit-form" id="editDeliveryForm${option.id}">
                <div class="delivery-form-row">
                    <div class="delivery-form-group">
                        <label>Teslimat Süresi</label>
                        <input type="text" id="editDuration${option.id}" value="${option.duration}">
                    </div>
                    <div class="delivery-form-group">
                        <label>Fiyat ($)</label>
                        <input type="number" id="editPrice${option.id}" value="${option.price}" min="0" step="0.01">
                    </div>
                </div>
                <div class="delivery-form-row">
                    <div class="delivery-form-group">
                        <label>Açıklama</label>
                        <textarea id="editDescription${option.id}" rows="2">${option.description}</textarea>
                    </div>
                </div>
                <div class="delivery-form-actions">
                    <button class="btn btn-outline btn-small" onclick="cancelEditDeliveryOption(${option.id})">İptal</button>
                    <button class="btn btn-success btn-small" onclick="saveDeliveryOptionChanges(${option.id})">Kaydet</button>
                </div>
            </div>
        `;

        deliveryOptionsGrid.appendChild(optionCard);
    });
}

function editDeliveryOption(optionId) {
    const editForm = document.getElementById(`editDeliveryForm${optionId}`);
    if (editForm) {
        editForm.classList.toggle('active');
    }
}

function cancelEditDeliveryOption(optionId) {
    const editForm = document.getElementById(`editDeliveryForm${optionId}`);
    if (editForm) {
        editForm.classList.remove('active');
    }
}

function saveDeliveryOptionChanges(optionId) {
    const duration = document.getElementById(`editDuration${optionId}`).value.trim();
    const price = parseFloat(document.getElementById(`editPrice${optionId}`).value);
    const description = document.getElementById(`editDescription${optionId}`).value.trim();

    if (!duration || price < 0) {
        showAlert('Lütfen geçerli değerler girin!', 'error');
        return;
    }

    // Load current delivery options
    const savedDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const deliveryOptions = savedDeliveryOptions ? JSON.parse(savedDeliveryOptions) : [];

    // Find and update option
    const optionIndex = deliveryOptions.findIndex(opt => opt.id === optionId);
    if (optionIndex !== -1) {
        deliveryOptions[optionIndex] = {
            ...deliveryOptions[optionIndex],
            duration,
            price,
            description
        };

        // Save delivery options
        localStorage.setItem('admin-delivery-data', JSON.stringify(deliveryOptions));

        // Update dashboard options
        updateDashboardDeliveryOptions(deliveryOptions);

        // Reload display
        displayDeliveryOptions(deliveryOptions);

        showAlert('Teslimat seçeneği başarıyla güncellendi!', 'success');
    }
}

function toggleDefaultDelivery(optionId) {
    const savedDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const deliveryOptions = savedDeliveryOptions ? JSON.parse(savedDeliveryOptions) : [];

    // Remove default from all options first
    deliveryOptions.forEach(opt => opt.isDefault = false);

    // Find and set as default
    const optionIndex = deliveryOptions.findIndex(opt => opt.id === optionId);
    if (optionIndex !== -1) {
        deliveryOptions[optionIndex].isDefault = true;

        // Save delivery options
        localStorage.setItem('admin-delivery-data', JSON.stringify(deliveryOptions));

        // Update dashboard options
        updateDashboardDeliveryOptions(deliveryOptions);

        // Reload display
        displayDeliveryOptions(deliveryOptions);

        showAlert('Varsayılan teslimat seçeneği güncellendi!', 'success');
    }
}

function toggleDeliveryStatus(optionId) {
    const savedDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const deliveryOptions = savedDeliveryOptions ? JSON.parse(savedDeliveryOptions) : [];

    // Find and toggle option
    const optionIndex = deliveryOptions.findIndex(opt => opt.id === optionId);
    if (optionIndex !== -1) {
        deliveryOptions[optionIndex].active = !deliveryOptions[optionIndex].active;

        // Save delivery options
        localStorage.setItem('admin-delivery-data', JSON.stringify(deliveryOptions));

        // Update dashboard options
        updateDashboardDeliveryOptions(deliveryOptions);

        // Reload display
        displayDeliveryOptions(deliveryOptions);

        const status = deliveryOptions[optionIndex].active ? 'aktif edildi' : 'devre dışı bırakıldı';
        showAlert(`Teslimat seçeneği ${status}!`, 'success');
    }
}

function addNewDeliveryOption() {
    const modalHTML = `
        <div class="new-delivery-modal" id="newDeliveryModal">
            <div class="new-delivery-modal-content">
                <div class="new-delivery-modal-header">
                    <h3>Yeni Teslimat Seçeneği Ekle</h3>
                    <button onclick="closeNewDeliveryModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="new-delivery-modal-body">
                    <div class="delivery-form-row">
                        <div class="delivery-form-group">
                            <label>Teslimat Süresi</label>
                            <input type="text" id="newDeliveryDuration" placeholder="Örn: 5 Gün">
                        </div>
                        <div class="delivery-form-group">
                            <label>Fiyat ($)</label>
                            <input type="number" id="newDeliveryPrice" min="0" step="0.01" placeholder="Örn: 15">
                        </div>
                    </div>
                    <div class="delivery-form-row">
                        <div class="delivery-form-group">
                            <label>Açıklama</label>
                            <textarea id="newDeliveryDescription" rows="2" placeholder="Teslimat açıklaması"></textarea>
                        </div>
                    </div>
                    <div class="delivery-form-group">
                        <label style="display: flex; align-items: center; gap: 0.5rem;">
                            <input type="checkbox" id="newDeliveryDefault">
                            Varsayılan teslimat seçeneği olarak işaretle
                        </label>
                    </div>
                </div>
                <div class="new-delivery-modal-footer">
                    <button class="btn btn-outline" onclick="closeNewDeliveryModal()">İptal</button>
                    <button class="btn btn-primary" onclick="saveNewDeliveryOption()">Teslimat Seçeneği Ekle</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeNewDeliveryModal() {
    const modal = document.getElementById('newDeliveryModal');
    if (modal) {
        modal.remove();
    }
}

function saveNewDeliveryOption() {
    const duration = document.getElementById('newDeliveryDuration').value.trim();
    const price = parseFloat(document.getElementById('newDeliveryPrice').value) || 0;
    const description = document.getElementById('newDeliveryDescription').value.trim();
    const isDefault = document.getElementById('newDeliveryDefault').checked;

    if (!duration) {
        showAlert('Lütfen teslimat süresi girin!', 'error');
        return;
    }

    // Load current delivery options
    const savedDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const deliveryOptions = savedDeliveryOptions ? JSON.parse(savedDeliveryOptions) : [];

    // If this will be default, remove default from others
    if (isDefault) {
        deliveryOptions.forEach(opt => opt.isDefault = false);
    }

    // Generate new ID
    const newId = deliveryOptions.length > 0 ? Math.max(...deliveryOptions.map(opt => opt.id)) + 1 : 1;

    // Add new delivery option
    const newDeliveryOption = {
        id: newId,
        duration,
        price,
        description: description || `${duration} teslimat`,
        isDefault,
        active: true
    };

    deliveryOptions.push(newDeliveryOption);

    // Save delivery options
    localStorage.setItem('admin-delivery-data', JSON.stringify(deliveryOptions));

    // Update dashboard options
    updateDashboardDeliveryOptions(deliveryOptions);

    // Reload display
    displayDeliveryOptions(deliveryOptions);

    // Close modal
    closeNewDeliveryModal();

    showAlert('Yeni teslimat seçeneği başarıyla eklendi!', 'success');
}

function updateDashboardDeliveryOptions(deliveryOptions) {
    // Update dashboard.html delivery options
    console.log('🚚 Dashboard teslimat seçenekleri güncelleniyor...', deliveryOptions.length, 'seçenek');

    // Store delivery options for dashboard.js to use
    localStorage.setItem('dashboard-delivery-options', JSON.stringify(deliveryOptions.filter(opt => opt.active)));

    // Trigger update event for dashboard if it's open
    window.dispatchEvent(new CustomEvent('deliveryOptionsUpdated', { detail: deliveryOptions }));
}

// Live Support Data Functions
function loadLiveSupportData() {
    console.log('💬 Canlı destek ayarları yükleniyor...');

    // Mevcut ayarları yükle
    const settings = JSON.parse(localStorage.getItem('live-support-settings') || '{}');
    const isEnabled = settings.enabled || false;
    const onlineMessage = settings.onlineMessage || 'Şu anda çevrimiçiyiz! Size nasıl yardımcı olabiliriz?';
    const offlineMessage = settings.offlineMessage || 'Canlı destek şu anda çevrimdışı. Lütfen destek talebi oluşturun.';

    // Form elementlerini doldur
    const enabledCheckbox = document.getElementById('liveSupportEnabled');
    const onlineMessageInput = document.getElementById('liveSupportMessage');
    const offlineMessageInput = document.getElementById('liveSupportOfflineMessage');
    const statusIndicator = document.getElementById('liveSupportStatusIndicator');
    const supportSettings = document.getElementById('supportSettings');
    const preview = document.getElementById('liveSupportPreview');

    if (enabledCheckbox) {
        enabledCheckbox.checked = isEnabled;
        enabledCheckbox.addEventListener('change', function() {
            updateLiveSupportStatus(this.checked);
        });
    }

    if (onlineMessageInput) {
        onlineMessageInput.value = onlineMessage;
    }

    if (offlineMessageInput) {
        offlineMessageInput.value = offlineMessage;
    }

    // İlk durumu ayarla
    updateLiveSupportStatus(isEnabled);

    // Input değişikliklerini dinle
    if (onlineMessageInput) {
        onlineMessageInput.addEventListener('input', saveLiveSupportSettings);
    }
    if (offlineMessageInput) {
        offlineMessageInput.addEventListener('input', saveLiveSupportSettings);
    }

    console.log('✅ Canlı destek ayarları yüklendi:', { isEnabled, onlineMessage, offlineMessage });
}

function updateLiveSupportStatus(isEnabled) {
    const statusIndicator = document.getElementById('liveSupportStatusIndicator');
    const supportSettings = document.getElementById('supportSettings');
    const preview = document.getElementById('liveSupportPreview');

    if (statusIndicator) {
        const statusDot = statusIndicator.querySelector('.status-dot');
        const statusText = statusIndicator.querySelector('.status-text');

        if (isEnabled) {
            statusDot.className = 'status-dot online';
            statusText.textContent = 'Aktif';
        } else {
            statusDot.className = 'status-dot offline';
            statusText.textContent = 'Pasif';
        }
    }

    if (supportSettings) {
        supportSettings.style.display = isEnabled ? 'block' : 'none';
    }

    if (preview) {
        const chatButton = preview.querySelector('.preview-chat-button');
        const note = preview.querySelector('.preview-note');

        if (isEnabled) {
            chatButton.className = 'preview-chat-button active';
            chatButton.innerHTML = '<i class="fas fa-comments"></i><span>Canlı Destek (AKTİF)</span>';
            note.textContent = 'Canlı destek dashboard\'da görünür ve aktif';
        } else {
            chatButton.className = 'preview-chat-button disabled';
            chatButton.innerHTML = '<i class="fas fa-comments"></i><span>Canlı Destek (GİZLİ)</span>';
            note.textContent = 'Canlı destek şu anda dashboard\'da görünmüyor';
        }
    }

    // Ayarları kaydet
    saveLiveSupportSettings();

    // Dashboard'a bildir
    notifyDashboardLiveSupportChange(isEnabled);
}

function saveLiveSupportSettings() {
    const enabledCheckbox = document.getElementById('liveSupportEnabled');
    const onlineMessageInput = document.getElementById('liveSupportMessage');
    const offlineMessageInput = document.getElementById('liveSupportOfflineMessage');

    const settings = {
        enabled: enabledCheckbox ? enabledCheckbox.checked : false,
        onlineMessage: onlineMessageInput ? onlineMessageInput.value : '',
        offlineMessage: offlineMessageInput ? offlineMessageInput.value : '',
        lastUpdated: new Date().toISOString()
    };

    localStorage.setItem('live-support-settings', JSON.stringify(settings));

    // Dashboard'a real-time bildir
    notifyDashboardLiveSupportChange(settings.enabled);

    console.log('💾 Canlı destek ayarları kaydedildi:', settings);
}

function notifyDashboardLiveSupportChange(isEnabled) {
    // Dashboard için event trigger et
    const eventData = {
        enabled: isEnabled,
        timestamp: Date.now()
    };

    // Storage event ile dashboard'a bildir
    localStorage.setItem('live-support-status-change', JSON.stringify(eventData));

    // Custom event dispatch et
    window.dispatchEvent(new CustomEvent('liveSupportSettingsUpdated', { 
        detail: eventData 
    }));

    console.log('📡 Dashboard\'a canlı destek durumu bildirildi:', isEnabled);
}

// SEO Data Functions
function loadSeoData() {
    console.log('🔍 SEO verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-seo-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        setValue('meta-title', data.metaTitle || 'Revumesh - E-ticaret Başarısı');
        setValue('meta-description', data.metaDescription || 'Etsy, eBay ve Fiverr\'da satışlarınızı artırın!');
    }
}

// Delivery Data Functions
function loadDeliveryData() {
    console.log('🚚 Teslimat yönetimi verileri yükleniyor...');

    const deliveryOptionsGrid = document.getElementById('deliveryOptionsGrid');
    if (!deliveryOptionsGrid) return;

    // Default delivery options
    const defaultDeliveryOptions = [
        {
            id: 1,
            duration: '24 Saat',
            price: 20,
            description: 'Express teslimat',
            isDefault: false,
            active: true
        },
        {
            id: 2,
            duration: '3 Gün',
            price: 0,
            description: 'Standart teslimat',
            isDefault: true,
            active: true
        }
    ];

    // Load saved delivery options or use defaults
    const savedDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const deliveryOptions = savedDeliveryOptions ? JSON.parse(savedDeliveryOptions) : defaultDeliveryOptions;

    // Save defaults if no saved data
    if (!savedDeliveryOptions) {
        localStorage.setItem('admin-delivery-data', JSON.stringify(defaultDeliveryOptions));
    }

    displayDeliveryOptions(deliveryOptions);
}

// Save Function
function setupSaveFunction() {
    const saveBtn = document.getElementById('save-btn');

    if (saveBtn) {
        console.log('💾 Save fonksiyonu kuruluyor...');

        saveBtn.addEventListener('click', function(e) {
            e.preventDefault();
            saveAdminData();
        });
    }
}

function saveAdminData() {
    const saveBtn = document.getElementById('save-btn');
    if (!saveBtn) return;

    console.log('💾 Veriler kaydediliyor...');

    // Show loading state
    saveBtn.classList.add('loading');
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Collect form data
    const adminData = {
        hero: {
            title: getValue('hero-title'),
            description: getValue('hero-description')
        },
        site: {
            title: getValue('site-title'),
            description: getValue('site-description')
        },
        contact: {
            email: getValue('contact-email'),
            phone: getValue('contact-phone')
        },
        seo: {
            metaTitle: getValue('meta-title'),
            metaDescription: getValue('meta-description')
        },
        liveSupport: saveLiveSupportData(),
        lastUpdated: new Date().toISOString()
    };

    // Simulate saving process
    setTimeout(() => {
        try {
            localStorage.setItem('admin-content-data', JSON.stringify(adminData));
            localStorage.setItem('admin-settings-data', JSON.stringify(adminData.contact));
            localStorage.setItem('admin-seo-data', JSON.stringify(adminData.seo));

            // Success state
            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Başarıyla Kaydedildi!';
            saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            saveBtn.disabled = false;

            showAlert('Tüm değişiklikler başarıyla kaydedildi! 🎉', 'success');

            console.log('✅ Veriler başarıyla kaydedildi');

            // Reset button after 3 seconds
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
            }, 3000);

        } catch (error) {
            console.error('❌ Kaydetme hatası:', error);

            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Hata Oluştu!';
            saveBtn.style.background = 'linear-gradient(135deg, #dc3545, #c82333)';
            saveBtn.disabled = false;

            showAlert('Kaydetme sırasında bir hata oluştu! Lütfen tekrar deneyin.', 'error');

            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
            }, 3000);
        }
    }, 2000);
}

// Shipping status helper functions
function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': '🔸 Henüz Kargoya Verilmedi',
        'preparing': '📦 Hazırlanıyor',
        'shipped': '🚚 Kargoya Verildi',
        'in_transit': '🛣️ Dağıtımda',
        'delivered': '✅ Teslim Edildi'
    };
    return statusMap[status] || '❓ Bilinmiyor';
}

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'not-shipped',
        'preparing': 'preparing',
        'shipped': 'shipped',
        'in_transit': 'in-transit',
        'delivered': 'delivered'
    };
    return classMap[status] || 'unknown';
}

// Utility Functions
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function getValue(id) {
    const element = document.getElementById(id);
    if (element) {
        return element.value || '';
    }
    return '';
}

function setValue(id, value) {
    const element = document.getElementById(id);
    if (element && value !== undefined && value !== null) {
        element.value = value;
    }
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Beklemede',
        'processing': 'İşlemde',
        'completed': 'Tamamlandı',
        'cancelled': 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getStatusClass(status) {
    const classMap = {
        'pending': 'pending',
        'processing': 'processing',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return classMap[status] || 'pending';
}

function getPlatformIcon(platform) {
    const iconMap = {
        'etsy': 'fas fa-shopping-bag',
        'ebay': 'fas fa-gavel',
        'fiverr': 'fas fa-briefcase'
    };
    return iconMap[platform] || 'fas fa-shopping-cart';
}

function formatOrderDate(dateString) {
    if (!dateString) return 'Bilinmiyor';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showAlert(message, type = 'success') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;

    const icon = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle';
    alert.innerHTML = `<i class="${icon}"></i> ${message}`;

    // Add to content area
    const contentArea = document.querySelector('.dashboard-content');
    if (contentArea) {
        contentArea.insertBefore(alert, contentArea.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);

        console.log(`📢 Alert gösterildi: ${type} - ${message}`);
    }
}

// Action Functions
async function viewUserDetails(userId) {
    try {
        // Fetch user details from API
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Kullanıcı verileri alınamadı');
        }

        const data = await response.json();
        const users = data.users || [];

        // Find user by ID (convert both to string for comparison)
        const user = users.find(u => 
            String(u.id) === String(userId) || 
            u.email === userId
        );

        if (!user) {
            showAlert('Kullanıcı bulunamadı!', 'error');
            return;
        }

        // Show user details modal
        showUserDetailsModal(user);

    } catch (error) {
        console.error('❌ Kullanıcı detayları yüklenirken hata:', error);
        showAlert('Kullanıcı detayları yüklenirken hata oluştu: ' + error.message, 'error');
        return;
    }
}

function closeUserDetailsModal() {
    const modal = document.getElementById('userDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function editUser(userId) {
    console.log('✏️ Kullanıcı düzenleme:', userId);

    const modalHTML = `
        <div class="edit-user-modal-overlay" id="editUserModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="edit-user-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 500px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0;">👤 Kullanıcı Düzenle</h3>
                    <button onclick="closeEditUserModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="editUserForm">
                        <div class="form-group">
                            <label>Ad Soyad</label>
                            <input type="text" class="form-control" id="editUserName" placeholder="Kullanıcı adı">
                        </div>
                        <div class="form-group">
                            <label>E-posta</label>
                            <input type="email" class="form-control" id="editUserEmail" placeholder="E-posta adresi">
                        </div>
                        <div class="form-group">
                            <label>Telefon</label>
                            <input type="tel" class="form-control" id="editUserPhone" placeholder="Telefon numarası">
                        </div>
                        <div class="form-group">
                            <label>Plan</label>
                            <select class="form-control" id="editUserPlan">
                                <option value="basic">Basic</option>
                                <option value="pro">Pro</option>
                                <option value="premium">Premium</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Durum</label>
                            <select class="form-control" id="editUserStatus">
                                <option value="active">Aktif</option>
                                <option value="pending">Onay Bekliyor</option>
                                <option value="inactive">Pasif</option>
                            </select>
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem;">
                            <button type="button" class="btn btn-outline" onclick="closeEditUserModal()">İptal</button>
                            <button type="submit" class="btn btn-primary">Kaydet</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('editUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveUserChanges(userId);
    });
}

function closeEditUserModal() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.remove();
    }
}

function saveUserChanges(userId) {
    console.log('💾 Kullanıcı değişiklikleri kaydediliyor:', userId);
    showAlert('Kullanıcı bilgileri güncellendi!', 'success');
    closeEditUserModal();
    loadUsersData();
}

// Sipariş başlatma özel fonksiyonu
async function startOrderProcessing(orderId) {
    console.log('▶️ Sipariş başlatılıyor:', orderId);

    // Başlat butonunu bulup loading durumu göster
    const startButton = document.querySelector(`[onclick*="startOrderProcessing('${orderId}')"]`);
    if (startButton) {
        startButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Başlatılıyor...';
        startButton.disabled = true;
        startButton.style.opacity = '0.7';
    }

    // Hemen status'u processing olarak güncelle ve progress'i 15% yap
    console.log('🚀 Sipariş durumu processing olarak güncelleniyor...');
    updateOrderStatusLocal(orderId, 'processing', 15);

    // Baş başarı bildirimi göster
    showAlert(`🚀 Sipariş #${orderId} başarıyla başlatıldı! İşleme alınıyor...`, 'success');

    // Admin bildirimi ekle
    addAdminNotification(
        'order', 
        `✅ Sipariş #${orderId} başarıyla başlatıldı ve işleme alındı!`,
        orderId
    );

    // Hemen progress simülasyonu başlat
    console.log('📈 Progress simülasyonu hemen başlatılıyor...');
    startOrderProgressSimulation(orderId);

    // Dashboard'a anında progress güncellemesi gönder
    setTimeout(() => {
        localStorage.setItem('admin-progress-update', JSON.stringify({
            action: 'progress-update',
            orderId: orderId,
            progress: 15,
            status: 'processing',
            timestamp: Date.now()
        }));
    }, 100);

    try {
        // Backend API'ye başlatma isteği gönder (arka planda)
        const response = await fetch('/api/admin/orders/start', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                action: 'start_processing'
            })
        });

        if (response.ok) {
            const result = await response.json();
            console.log('✅ API yanıtı başarılı:', result);
        } else {
            console.log('⚠️ API hatası, local işlem devam ediyor');
        }

    } catch (error) {
        console.error('❌ Sipariş başlatma API hatası:', error);
        console.log('⚠️ Local işlem devam ediyor');
    }

    // UI'yi hemen yenile
    setTimeout(async () => {
        await loadOrdersData();
        console.log('📦 Admin panel sipariş listesi yenilendi');
    }, 300);
}

// Progress simülasyonu başlat
function startOrderProgressSimulation(orderId) {
    console.log(`📈 Sipariş ${orderId} için progress simülasyonu başlatılıyor...`);

    let currentProgress = 15; // Başlangıçta 15% olarak başla

    // İlk güncellemeyi hemen yap
    updateOrderProgressLocal(orderId, currentProgress, 'processing');

    const progressInterval = setInterval(() => {
        if (currentProgress < 100) {
            // Milestone bildirimleri
            const progressMilestone = Math.floor(currentProgress);
            if ([25, 50, 75].includes(progressMilestone)) {
                const milestoneMessages = {
                    25: 'Yorumlar hazırlanıyor',
                    50: 'Yorumlar aktif gönderiliyor', 
                    75: 'Son aşamada'
                };
                addAdminNotification('order', `📊 Sipariş #${orderId}: %${progressMilestone} tamamlandı - ${milestoneMessages[progressMilestone]}`, orderId);
            } else if (progressMilestone >= 100) {
                addAdminNotification('order', `🎉 Sipariş #${orderId}: Tamamlandı! Tüm yorumlar gönderildi`, orderId);
                clearInterval(progressInterval);
                showAlert(`🎉 Sipariş #${orderId} başarıyla tamamlandı!`, 'success');
            }

            // Admin panel UI'yi kontrollü yenile (yanıp sönmeyi önlemek için)
            if (currentSection === 'orders') {
                // Sadece önemli güncellemelerde UI'yi yenile
                const shouldRefreshUI = progressMilestone % 5 === 0 || progressMilestone >= 100;
                if (shouldRefreshUI) {
                    setTimeout(() => {
                        updateSingleOrderProgress(orderId, progressMilestone, 'processing');
                    }, 300);
                }
            }

        } else {
            clearInterval(progressInterval);
        }
    }, 1200 + Math.random() * 800); // 1.2-2.0 saniye arası daha hızlı güncelleme
}

// Progress güncelleme helper fonksiyonu
function updateOrderProgressLocal(orderId, progress, status) {
    // Backend API'ye progress güncellemeyi gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progress,
            status: status
        })
    }).catch(error => {
        console.log('⚠️ API progress güncelleme hatası:', error);
    });

    // Local storage güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    const userOrderIndex = userOrders.findIndex(order => order.id == orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].progress = progress;
        userOrders[userOrderIndex].status = status;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📊 User order ${orderId} progress: ${progress}%`);
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].progress = progress;
        adminOrders[adminOrderIndex].status = status;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📊 Admin order ${orderId} progress: ${progress}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Dashboard'a progress güncellemesi gönder
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    }));

    // Dashboard'a senkronizasyon sinyali gönder
    localStorage.setItem('admin-order-update', JSON.stringify({
        action: 'order-progress',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    }));
}

// Tek bir siparişin ilerlemesini güncellemek için yardımcı fonksiyon
function updateSingleOrderProgress(orderId, progress, status) {
    const orderCard = document.querySelector(`.order-card[data-order-id="${orderId}"]`);
    if (!orderCard) return;

    const statusClass = getStatusClass(status);
    const statusText = getStatusText(status);

    // Progress bar'ı güncelle
    const progressBarFill = orderCard.querySelector('.progress-fill');
    if (progressBarFill) {
        progressBarFill.style.width = `${progress}%`;
        progressBarFill.style.transition = 'width 0.3s ease';
    }

    // Progress metnini güncelle
    const progressTextElement = orderCard.querySelector('.order-progress .progress-info span:last-child');
    if (progressTextElement) {
        progressTextElement.textContent = `${progress}%`;
    }

    // Durum etiketini güncelle
    const statusBadge = orderCard.querySelector('.order-status');
    if (statusBadge) {
        statusBadge.textContent = statusText;
        statusBadge.className = `order-status ${statusClass}`; // Update classes
    }

    // İlerleme metnini güncelle
    const progressStatusText = orderCard.querySelector('.order-progress > div:last-child');
    if (progressStatusText) {
        progressStatusText.textContent = 
            (progress >= 100 ? '🎉 Sipariş tamamlandı!' :
             progress >= 75 ? '🔄 Son aşamada...' :
             progress >= 50 ? '⚡ Hızla ilerliyor...' :
             progress >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...');
    }

    console.log(`🎨 Sipariş ${orderId} UI güncellendi: progress=${progress}%, status=${status}`);
}

async function updateOrderStatus(orderId, newStatus) {
    console.log('🔄 Sipariş durumu güncelleniyor:', orderId, '->', newStatus);

    try {
        // Backend API'ye gönder
        const response = await fetch('/api/admin/orders/status', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                status: newStatus
            })
        });

        if (response.ok) {
            showAlert(`Sipariş durumu ${getStatusText(newStatus)} olarak güncellendi!`, 'success');

            // Dashboard'a güncelleme bildirimi gönder
            localStorage.setItem('admin-order-update', JSON.stringify({
                action: 'status-updated',
                orderId: orderId,
                newStatus: newStatus,
                timestamp: Date.now()
            }));

        } else {
            // Fallback: Local storage güncelle
            updateOrderStatusLocal(orderId, newStatus);
        }

        // Verileri yenile
        await loadOrdersData();

        // Modal'ı kapat (eğer açıksa)
        const modal = document.getElementById('orderDetailsModal');
        if (modal) {
            closeOrderDetailsModal();
        }

    } catch (error) {
        console.error('❌ Sipariş durum güncelleme hatası:', error);
        // Fallback: Local storage güncelle
        updateOrderStatusLocal(orderId, newStatus);
    }
}

function updateOrderStatusLocal(orderId, newStatus, progress = null) {
    // Progress değerini hesapla
    let progressValue = progress;
    if (progressValue === null) {
        progressValue = newStatus === 'completed' ? 100 : 
                        newStatus === 'processing' ? 15 : 
                        newStatus === 'cancelled' ? 0 : 0;
    }

    console.log(`🔄 Sipariş ${orderId} güncelleniyor: status=${newStatus}, progress=${progressValue}%`);

    // Local storage'dan siparişleri al ve güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // User orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const userOrderIndex = userOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].status = newStatus;
        userOrders[userOrderIndex].progress = progressValue;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📦 User order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    // Admin orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].status = newStatus;
        adminOrders[adminOrderIndex].progress = progressValue;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📦 Admin order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Backend API'ye güncelleme gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progressValue,
            status: newStatus
        })
    }).catch(error => {
        console.log('⚠️ API güncelleme hatası:', error);
    });

    // Dashboard'a hemen güncelleme sinyali gönder
    const updateSignal = {
        action: 'progress-update',
        orderId: orderId,
        progress: progressValue,
        status: newStatus,
        timestamp: Date.now()
    };
    localStorage.setItem('admin-progress-update', JSON.stringify(updateSignal));

    // Hemen UI'yi yenile
    if (currentSection === 'orders') {
        setTimeout(() => {
            loadOrdersData();
        }, 100);
    }

    console.log(`✅ Sipariş ${orderId} başarıyla güncellendi!`);
}

function updateShippingInfo(orderId) {
    console.log('📦 Kargo bilgisi güncelleniyor:', orderId);

    // Sipariş bilgilerini al
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const allOrders = [...adminOrders, ...orders];
    const order = allOrders.find(o => o.id == orderId);

    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }

    const commentCount = order.commentCount || order.comment_count || 5;

    const modalHTML = `
        <div class="shipping-modal-overlay" id="shippingModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto;">
            <div class="shipping-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 800px; max-height: 95vh; overflow-y: auto; margin: 20px;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; flex-direction: column;">
                        <h3 style="color: #ffffff; margin: 0;">💬 Yorum Detayları (${commentCount} Yorum)</h3>
                        <p style="color: #a0a0a0; margin: 0.5rem 0 0 0; font-size: 0.9rem;">Bu sipariş için ${commentCount} adet yorum detayı girmeniz gerekiyor.</p>
                    </div>
                    <button onclick="closeShippingModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="commentDetailsForm">
                        <div class="comment-details-container" style="display: grid; gap: 2rem;">
                            ${generateCommentDetailsHTML(commentCount)}
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem; justify-content: flex-end; padding-top: 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4);">
                            <button type="button" class="btn btn-outline" onclick="closeShippingModal()">İptal</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i>
                                Tüm Detayları Kaydet
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('commentDetailsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveCommentDetails(orderId, commentCount);
    });
}

function generateCommentDetailsHTML(commentCount) {
    let html = '';
    for (let i = 1; i <= commentCount; i++) {
        html += `
            <div class="comment-detail-card" style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 1.5rem; border: 1px solid rgba(0, 212, 170, 0.2);">
                <h4 style="color: #00d4aa; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-comment"></i>
                    ${i}. Yorum Detayları
                </h4>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-receipt" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Order No</span>
                                <span style="color: #dc3545; font-size: 0.9rem; font-weight: 700;">*</span>
                            </div>
                            <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Müşteriye gösterilecek sipariş numarası</small>
                        </label>
                        <input type="text" id="orderNumber_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: none;" placeholder="örn: TR123456789" oninput="this.style.borderColor = this.value.trim() ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'; markFormChanged();">
                    </div>

                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-truck" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Takip No</span>
                            </div>
                            <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Kargo şirketi takip numarası</small>
                        </label>
                        <input type="text" id="trackingNumber_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: none;" placeholder="örn: 1234567890123" oninput="this.style.borderColor = this.value.trim() ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'; markFormChanged();">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-top: 1rem;">
                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-shipping-fast" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Durumu</span>
                            </div>
                        </label>
                        <select id="shippingStatus_${i}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;" onchange="this.style.borderColor = '#ffc107'; this.style.boxShadow = '0 0 0 3px rgba(255, 193, 7, 0.1)'; markFormChanged();">
                            <option value="not_shipped">🔸 Henüz Kargoya Verilmedi</option>
                            <option value="preparing">📦 Hazırlanıyor</option>
                            <option value="shipped" selected>🚚 Kargoya Verildi</option>
                            <option value="in_transit">🛣️ Dağıtımda</option>
                            <option value="delivered">✅ Teslim Edildi</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-sticky-note" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Notları</span>
                                <span style="color: #a0a0a0; font-size: 0.8rem; opacity: 0.7; font-weight: 400;">(Opsiyonel)</span>
                            </div>
                        </label>
                        <textarea id="shippingNotes_${i}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; font-size: 1rem; min-height: 120px; resize: vertical; font-family: inherit; transition: all 0.3s ease; line-height: 1.5;" placeholder="Kargo ile ilgili notlar..."></textarea>
                    </div>
                </div>
            </div>
        `;
    }
    return html;
}

function saveCommentDetails(orderId, commentCount) {
    const commentDetails = [];

    // Her yorum için bilgileri topla
    for (let i = 1; i <= commentCount; i++) {
        const orderNumber = document.getElementById(`orderNumber_${i}`).value.trim();
        const trackingNumber = document.getElementById(`trackingNumber_${i}`).value.trim();
        const shippingStatus = document.getElementById(`shippingStatus_${i}`).value;
        const shippingNotes = document.getElementById(`shippingNotes_${i}`).value.trim();

        commentDetails.push({
            commentIndex: i,
            orderNumber: orderNumber || null,
            trackingNumber: trackingNumber || null,
            shippingStatus: shippingStatus,
            shippingNotes: shippingNotes || null
        });
    }

    console.log('📝 Yorum detayları kaydediliyor:', { orderId, commentDetails });

    // API endpoint'e gönder
    fetch('/api/admin/orders/manual-info-multiple', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('trustreviewz_token') || 'admin-token'}`
        },
        body: JSON.stringify({
            orderId: orderId,
            commentDetails: commentDetails
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(data.message, 'success');
            console.log('✅ Yorum detayları başarıyla kaydedildi');

            // Modal'ı kapat
            closeShippingModal();

            // Siparişleri yeniden yükle
            loadOrdersData();
        } else {
            throw new Error(data.error || 'Kaydetme başarısız');
        }
    })
    .catch(error => {
        console.error('❌ Yorum detayları kaydetme hatası:', error);
        showAlert('Yorum detayları kaydedilirken hata oluştu: ' + error.message, 'error');
    });
}

function closeShippingModal() {
    const modal = document.getElementById('shippingModal');
    if (modal) {
        modal.remove();
    }
}

async function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    try {
        // API'den sipariş detaylarını al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('Sipariş verileri alınamadı');
        }

        const data = await response.json();
        const orders = data.orders || [];

        // Sipariş ID'sine göre bul
        const order = orders.find(o => 
            String(o.id) === String(orderId) || 
            o.id === parseInt(orderId)
        );

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş detayları modalını göster
        showOrderDetailsModal(order);

    } catch (error) {
        console.error('❌ Sipariş detayları yüklenirken hata:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

function showOrderDetailsModal(order) {
    // CSS Variables için fallback değerler
    const cssVars = `
        --primary-color: #00d4aa;
        --card-bg: #1a1b2e;
        --border-color: rgba(51, 51, 68, 0.4);
        --text-primary: #ffffff;
        --text-secondary: #a0a0a0;
        --border-radius: 16px;
        --secondary-color: #00b894;
    `;

    const modalHTML = `
        <style>
            :root { ${cssVars} }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
        </style>
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 95%; max-width: 800px; max-height: 95vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 1.5rem 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.75rem; font-size: 1.25rem;">
                        <i class="fas fa-receipt" style="color: #00d4aa;"></i> 
                        Sipariş Detayları
                    </h3>
                    <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: 50%; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(220, 53, 69, 0.1)'; this.style.color='#dc3545';" onmouseout="this.style.background='none'; this.style.color='#a0a0a0';">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-details-grid" style="display: grid; gap: 1.5rem;">
                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-info-circle"></i> Genel Bilgiler
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem; align-items: center;">
                                    <strong style="color: var(--text-secondary);">Sipariş ID:</strong>
                                    <span style="color: var(--text-primary); font-family: monospace;">${order.id}</span>

                                    ${order.manual_order_number ? `
                                    <strong style="color: var(--text-secondary);">Order No:</strong>
                                    <span style="color: var(--primary-color); font-weight: 700; background: rgba(0, 212, 170, 0.1); padding: 0.25rem 0.5rem; border-radius: 4px;">${order.manual_order_number}</span>
                                    ` : ''}

                                    <strong style="color: var(--text-secondary);">Kullanıcı:</strong>
                                    <span style="color: var(--text-primary);">${order.user || 'Bilinmiyor'}</span>

                                    <strong style="color: var(--text-secondary);">Platform:</strong>
                                    <span style="color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="${getPlatformIcon(order.platform)}"></i>
                                        ${order.platform?.toUpperCase() || 'N/A'}
                                    </span>

                                    <strong style="color: var(--text-secondary);">Durum:</strong>
                                    <span class="status ${getStatusClass(order.status)}">${getStatusText(order.status)}</span>

                                    <strong style="color: var(--text-secondary);">Tarih:</strong>
                                    <span style="color: var(--text-primary);">${formatOrderDate(order.created_at)}</span>
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shopping-cart"></i> Sipariş Detayları
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                    ${order.product_url ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Ürün URL:</strong>
                                        <div style="margin-top: 0.25rem;">
                                            <a href="${order.product_url}" target="_blank" style="color: var(--primary-color); text-decoration: none; word-break: break-all; font-size: 0.9rem;">
                                                ${order.product_url}
                                            </a>
                                        </div>
                                    </div>
                                    ` : ''}

                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                        <div>
                                            <strong style="color: var(--text-secondary);">Yorum Sayısı:</strong>
                                            <div style="color: var(--text-primary); font-size: 1.1rem; font-weight: 600;">${order.comment_count || 0} yorum</div>
                                        </div>

                                        <div>
                                            <strong style="color: var(--text-secondary);">Rating:</strong>
                                            <div style="color: var(--text-primary); font-size: 1.1rem;">
                                                ${'★'.repeat(order.rating || 0)}${'☆'.repeat(5 - (order.rating || 0))}
                                            </div>
                                        </div>

                                        <div>
                                            <strong style="color: var(--text-secondary);">Tutar:</strong>
                                            <div style="color: var(--primary-color); font-size: 1.2rem; font-weight: 700;">$${order.total_price || 0}</div>
                                        </div>
                                    </div>

                                    ${order.custom_comment ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Özel Yorum:</strong>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                            "${order.custom_comment}"
                                        </div>
                                    </div>
                                    ` : ''}

                                    ${order.keywords ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Anahtar Kelimeler:</strong>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem;">${order.keywords}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-chart-line"></i> İlerleme Durumu
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div class="progress-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <span style="color: var(--text-secondary);">İlerleme</span>
                                    <span style="color: var(--text-primary); font-weight: 600;">${order.progress || 0}%</span>
                                </div>
                                <div class="progress-bar" style="width: 100%; height: 12px; background: rgba(51, 51, 68, 0.4); border-radius: 6px; overflow: hidden;">
                                    <div class="progress-fill" style="width: ${order.progress || 0}%; height: 100%; background: linear-gradient(90deg, var(--primary-color), var(--secondary-color)); transition: width 0.3s ease;"></div>
                                </div>
                                <div style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                                    ${(order.progress || 0) >= 100 ? '🎉 Sipariş tamamlandı!' :
                                      (order.progress || 0) >= 75 ? '🔄 Son aşamada...' :
                                      (order.progress || 0) >= 50 ? '⚡ Hızla ilerliyor...' :
                                      (order.progress || 0) >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...'}
                                </div>
                            </div>
                        </div>

                        ${order.shipping_tracking_number || order.manual_order_number || order.shipping_notes ? `
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shipping-fast"></i> Kargo Takip
                            </h4>
                            <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; gap: 0.75rem;">
                                    ${order.manual_order_number ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Order No:</strong>
                                        <div style="color: #00d4aa; font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.manual_order_number}</div>
                                    </div>
                                    ` : ''}
                                    ${order.shipping_tracking_number ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Takip No:</strong>
                                        <div style="color: #00d4aa; font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.shipping_tracking_number}</div>
                                    </div>
                                    ` : ''}
                                    <div>
                                        <strong style="color: #a0a0a0;">Kargo Durumu:</strong>
                                        <div style="color: #ffffff; font-weight: 600;">${getShippingStatusText(order.shipping_status)}</div>
                                    </div>
                                    ${order.shipping_notes ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Notlar:</strong>
                                        <div style="color: #ffffff;">${order.shipping_notes}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color);">
                    <!-- Manual Order Info Section -->
                    <div class="manual-order-info" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #00d4aa; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.75rem; font-size: 1.2rem; font-weight: 700;">
                            <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white;">
                                <i class="fas fa-edit"></i>
                            </div>
                            Manuel Bilgi Girişi 
                            <span style="background: rgba(0, 212, 170, 0.15); color: #00d4aa; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.9rem; font-weight: 600;">
                                ${order.comment_count || 0} Yorum
                            </span>
                        </h4>

                        ${(() => {
                            const commentCount = order.comment_count || 0;
                            let manualInfoHTML = '';
                            let hasAnyInfo = false;
                            const commentDetails = []; // For saving

                            if (commentCount === 0) {
                                return `
                                <div style="text-align: center; padding: 3rem; background: linear-gradient(135deg, rgba(255, 193, 7, 0.08), rgba(255, 193, 7, 0.15)); border: 2px dashed rgba(255, 193, 7, 0.3); border-radius: 16px;">
                                    <div style="width: 100px; height: 100px; background: linear-gradient(135deg, rgba(255, 193, 7, 0.1), rgba(255, 193, 7, 0.2)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 2rem; border: 3px solid rgba(255, 193, 7, 0.3); animation: pulse 2s infinite;">
                                        <i class="fas fa-comment-slash" style="font-size: 2.5rem; color: #ffc107;"></i>
                                    </div>
                                    <h4 style="color: #ffffff; margin-bottom: 1rem; font-size: 1.3rem; font-weight: 600;">Henüz Yorum Bilgisi Yok</h4>
                                    <p style="color: #a0a0a0; margin: 0; line-height: 1.6; font-size: 1rem;">Bu sipariş için henüz yorum sayısı belirtilmemiş.<br>Sipariş başlatıldığında yorum detayları burada görünecek.</p>
                                </div>
                                `;
                            }

                            for (let i = 1; i <= commentCount; i++) {
                                const existingDetail = order.comment_details ? 
                                    order.comment_details.find(detail => detail.comment_index === i) : null;

                                const currentOrderNumber = existingDetail?.order_number || '';
                                const currentTrackingNumber = existingDetail?.tracking_number || '';
                                const currentShippingStatus = existingDetail?.shipping_status || 'not_shipped';
                                const currentShippingNotes = existingDetail?.shipping_notes || '';

                                if (currentOrderNumber || currentTrackingNumber || currentShippingNotes) {
                                    hasAnyInfo = true;
                                }

                                const hasData = currentOrderNumber || currentTrackingNumber;
                                const borderColor = hasData ? 'rgba(0, 212, 170, 0.4)' : 'rgba(51, 51, 68, 0.4)';
                                const bgColor = hasData ? 'rgba(0, 212, 170, 0.05)' : 'rgba(51, 51, 68, 0.15)';

                                manualInfoHTML += `
                                <div class="comment-manual-info" style="background: linear-gradient(135deg, ${bgColor}, rgba(51, 51, 68, 0.08)); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 2px solid ${borderColor}; position: relative; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);">
                                    <!-- Header Section -->
                                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 2rem; padding-bottom: 1.25rem; border-bottom: 2px solid rgba(255, 255, 255, 0.1);">
                                        <div style="display: flex; align-items: center; gap: 1rem;">
                                            <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 16px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.25rem; box-shadow: 0 6px 20px rgba(0, 212, 170, 0.25);">
                                                ${i}
                                            </div>
                                            <div>
                                                <h4 style="color: #ffffff; margin: 0; font-size: 1.2rem; font-weight: 700;">${i}. Yorum Bilgileri</h4>
                                                <span style="color: #a0a0a0; font-size: 0.9rem; display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
                                                    <i class="fas fa-comment" style="color: #00d4aa;"></i>
                                                    ${i}/${commentCount} - Yorum Detayı
                                                </span>
                                            </div>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                                            ${hasAnyInfo ? 
                                                `<div style="background: linear-gradient(135deg, rgba(40, 167, 69, 0.15), rgba(40, 167, 69, 0.25)); border: 2px solid rgba(40, 167, 69, 0.4); border-radius: 25px; padding: 0.5rem 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                                    <div style="width: 10px; height: 10px; background: #28a745; border-radius: 50%; animation: pulse 2s infinite;"></div>
                                                    <span style="color: #28a745; font-size: 0.8rem; font-weight: 700; text-transform: uppercase;">✓ Kaydedildi</span>
                                                </div>` : 
                                                `<div style="background: linear-gradient(135deg, rgba(255, 193, 7, 0.15), rgba(255, 193, 7, 0.25)); border: 2px solid rgba(255, 193, 7, 0.4); border-radius: 25px; padding: 0.5rem 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                                    <div style="width: 10px; height: 10px; background: #ffc107; border-radius: 50%; animation: pulse 2s infinite;"></div>
                                                    <span style="color: #ffc107; font-size: 0.8rem; font-weight: 700; text-transform: uppercase;">⏳ Bekliyor</span>
                                                </div>`
                                            }
                                        </div>
                                    </div>

                                    <!-- Form Fields -->
                                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                                        <div style="position: relative;">
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-receipt" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Order No</span>
                                                    <span style="color: #dc3545; font-size: 0.9rem; font-weight: 700;">*</span>
                                                </div>
                                                <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Müşteriye gösterilecek sipariş numarası</small>
                                            </label>
                                            <input type="text" id="manualOrderNumber_${order.id}_${i}" value="${currentOrderNumber}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid ${currentOrderNumber ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'}; border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: ${currentOrderNumber ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'};" placeholder="örn: TR123456789" oninput="this.style.borderColor = this.value.trim() ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'; markFormChanged();">
                                        </div>

                                        <div style="position: relative;">
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-truck" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Takip No</span>
                                                </div>
                                                <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Kargo şirketi takip numarası</small>
                                            </label>
                                            <input type="text" id="manualTrackingNumber_${order.id}_${i}" value="${currentTrackingNumber}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid ${currentTrackingNumber ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'}; border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: ${currentTrackingNumber ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'};" placeholder="örn: 1234567890123" oninput="this.style.borderColor = this.value.trim() ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'; markFormChanged();">
                                        </div>
                                    </div>

                                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 1.5rem;">
                                        <div>
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-shipping-fast" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Durumu</span>
                                                </div>
                                            </label>
                                            <select id="manualShippingStatus_${order.id}_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;" onchange="this.style.borderColor = '#ffc107'; this.style.boxShadow = '0 0 0 3px rgba(255, 193, 7, 0.1)'; markFormChanged();">
                                                <option value="not_shipped" ${currentShippingStatus === 'not_shipped' ? 'selected' : ''} style="background: #252640; color: #ffffff;">🔸 Henüz Kargoya Verilmedi</option>
                                                <option value="preparing" ${currentShippingStatus === 'preparing' ? 'selected' : ''} style="background: #252640; color: #ffffff;">📦 Hazırlanıyor</option>
                                                <option value="shipped" ${currentShippingStatus === 'shipped' ? 'selected' : ''} style="background: #252640; color: #ffffff;">🚚 Kargoya Verildi</option>
                                                <option value="in_transit" ${currentShippingStatus === 'in_transit' ? 'selected' : ''} style="background: #252640; color: #ffffff;">🛣️ Dağıtımda</option>
                                                <option value="delivered" ${currentShippingStatus === 'delivered' ? 'selected' : ''} style="background: #252640; color: #ffffff;">✅ Teslim Edildi</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-sticky-note" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Notları</span>
                                                    <span style="color: #a0a0a0; font-size: 0.8rem; opacity: 0.7; font-weight: 400;">(Opsiyonel)</span>
                                                </div>
                                            </label>
                                            <textarea id="manualShippingNotes_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; min-height: 120px; resize: vertical; font-family: inherit; transition: all 0.3s ease; line-height: 1.5;" placeholder="Kargo ile ilgili notlar...">${currentShippingNotes}</textarea>
                                        </div>
                                    </div>

                                    <!-- Progress Indicator -->
                                    <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 2px solid rgba(255, 255, 255, 0.1);">
                                        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.9rem;">
                                            <div style="display: flex; align-items: center; gap: 0.75rem;">
                                                <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 6px; display: flex; align-items: center; justify-content: center;">
                                                    <i class="fas fa-info-circle" style="color: white; font-size: 0.75rem;"></i>
                                                </div>
                                                <span style="color: #ffffff; font-weight: 600;">Bu bilgiler müşteriye e-posta ile gönderilecek</span>
                                            </div>
                                            <div style="background: rgba(51, 51, 68, 0.3); padding: 0.5rem 1rem; border-radius: 20px; border: 1px solid rgba(51, 51, 68, 0.5);">
                                                <span style="color: #a0a0a0; font-size: 0.8rem; font-weight: 500;">
                                                    <i class="fas fa-clock" style="margin-right: 0.25rem;"></i>
                                                    Son güncelleme: ${new Date().toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                `;
                            }

                            return manualInfoHTML;
                        })()}

                        <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 6px; padding: 0.75rem; margin-top: 1rem;">
                            <div style="display: flex; align-items: center; gap: 0.5rem; color: var(--primary-color);">
                                <i class="fas fa-info-circle"></i>
                                <small style="color: var(--text-secondary); opacity: 0.7;">Müşteri her yorum için ayrı Order No ve Kargo Takip numarası görecektir</small>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                        <button id="saveManualInfo" data-order-id="${order.id}" class="btn btn-success" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-save"></i> Bilgileri Kaydet
                        </button>
                        ${order.status === 'pending' ? `
                        <button id="processOrder" data-order-id="${order.id}" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-play"></i> Başlat
                        </button>
                        ` : ''}
                        ${order.status === 'processing' ? `
                        <button id="completeOrder" data-order-id="${order.id}" class="btn btn-success" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-check"></i> Tamamla
                        </button>
                        ` : ''}
                        ${order.status === 'completed' ? `
                        <span style="color: #28a745; font-weight: 600; padding: 0.75rem 1rem; background: rgba(40, 167, 69, 0.1); border-radius: 8px;">
                            <i class="fas fa-check-circle"></i> Tamamlandı
                        </span>
                        ` : ''}
                        <button id="closeModal" class="btn btn-outline">Kapat</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Modal butonlarına event listener ekle
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        // Bilgileri Kaydet butonu
        const saveBtn = modal.querySelector('#saveManualInfo');
        if (saveBtn) {
            saveBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                saveManualOrderInfo(orderId);
            });
        }

        // İşleme Al butonu
        const processBtn = modal.querySelector('#processOrder');
        if (processBtn) {
            processBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                updateOrderStatus(orderId, 'processing');
            });
        }

        // Tamamla butonu
        const completeBtn = modal.querySelector('#completeOrder');
        if (completeBtn) {
            completeBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                updateOrderStatus(orderId, 'completed');
            });
        }

        // Kapat butonu
        const closeBtn = modal.querySelector('#closeModal');
        if (closeBtn) {
            closeBtn.addEventListener('click', function(e) {
                e.preventDefault();
                closeOrderDetailsModal();
            });
        }
    }
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function updateUserCount(count) {
    const userCountElement = document.getElementById('admin-total-users');
    if (userCountElement) {
        userCountElement.textContent = count;
    }
}

function showAddUserModal() {
    alert('Kullanıcı ekleme özelliği yakında aktif olacak!');
}

async function editUser(userId) {
    try {
        // Fetch user details from API
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Kullanıcı verileri alınamadı');
        }

        const data = await response.json();
        const users = data.users || [];

        // Find user by ID
        const user = users.find(u => 
            String(u.id) === String(userId) || 
            u.email === userId
        );

        if (!user) {
            showAlert('Kullanıcı bulunamadı!', 'error');
            return;
        }

        // Show edit user modal
        showEditUserModal(user);

    } catch (error) {
        console.error('❌ Kullanıcı düzenleme hatası:', error);
        showAlert('Kullanıcı bilgileri yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

function showEditUserModal(user) {
    const modalHTML = `
        <div class="edit-user-modal-overlay" id="editUserModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="edit-user-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                    <h3 style="color: var(--text-primary); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-user-edit"></i> Kullanıcı Düzenle
                    </h3>
                    <button onclick="closeEditUserModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <form id="editUserForm" class="modal-body" style="padding: 2rem;">
                    <div class="user-profile-section" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                        <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.5rem;">
                            ${(user.first_name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h4 style="color: var(--text-primary); margin: 0;">Kullanıcı ID: ${user.id}</h4>
                            <p style="color: var(--text-secondary); margin: 0.25rem 0 0 0;">Kayıt: ${user.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : 'Bilinmiyor'}</p>
                        </div>
                    </div>

                    <div class="form-grid" style="display: grid; gap: 1.5rem;">
                        <div class="form-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-user"></i> Kişisel Bilgiler
                            </h4>
                            <div style="display: grid; gap: 1rem;">
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Ad</label>
                                    <input type="text" id="editFirstName" value="${user.first_name || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Adı girin">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Soyad</label>
                                    <input type="text" id="editLastName" value="${user.last_name || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Soyadı girin">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">E-posta</label>
                                    <input type="email" id="editEmail" value="${user.email || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="E-posta adresi">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Telefon</label>
                                    <input type="tel" id="editPhone" value="${user.phone || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Telefon numarası">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-crown"></i> Hesap Ayarları
                            </h4>
                            <div style="display: grid; gap: 1rem;">
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Plan</label>
                                    <select id="editPlan" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;">
                                        <option value="Basic" ${user.plan === 'Basic' ? 'selected' : ''}>Basic</option>
                                        <option value="Pro" ${user.plan === 'Pro' ? 'selected' : ''}>Pro</option>
                                        <option value="Premium" ${user.plan === 'Premium' ? 'selected' : ''}>Premium</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Durum</label>
                                    <select id="editStatus" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;">
                                        <option value="active" ${user.status === 'active' ? 'selected' : ''}>Aktif</option>
                                        <option value="pending" ${user.status === 'pending' ? 'selected' : ''}>Onay Bekliyor</option>
                                        <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Pasif</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <input type="hidden" id="editUserId" value="${user.id}">
                </form>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color); display: flex; gap: 1rem; justify-content: flex-end;">
                    <button type="button" onclick="saveUserChanges()" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-save"></i> Değişiklikleri Kaydet
                    </button>
                    <button type="button" onclick="closeEditUserModal()" class="btn btn-outline">İptal</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Manuel sipariş bilgilerini kaydetme fonksiyonu
async function saveManualOrderInfo(orderId) {
    console.log(`💾 Manuel bilgiler kaydediliyor - Sipariş ID: ${orderId}`);

    // Önce siparişteki yorum sayısını al
    try {
        const response = await fetch('/api/admin/orders');
        const data = await response.json();
        const order = data.orders.find(o => String(o.id) === String(orderId));
        const commentCount = order?.comment_count || 0;

        if (commentCount === 0) {
            showAlert('Bu siparişte yorum bulunamadı!', 'error');
            return;
        }

        // Her yorum için bilgileri topla - sadece dolu alanları al
        const commentDetails = [];
        let hasAnyInfo = false;

        for (let i = 1; i <= commentCount; i++) {
            const orderNumberEl = document.getElementById(`manualOrderNumber_${orderId}_${i}`);
            const trackingNumberEl = document.getElementById(`manualTrackingNumber_${orderId}_${i}`);
            const shippingStatusEl = document.getElementById(`manualShippingStatus_${orderId}_${i}`);
            const shippingNotesEl = document.getElementById(`manualShippingNotes_${orderId}_${i}`);

            const orderNumber = orderNumberEl?.value?.trim() || '';
            const trackingNumber = trackingNumberEl?.value?.trim() || '';
            const shippingStatus = shippingStatusEl?.value || 'not_shipped';
            const shippingNotes = shippingNotesEl?.value?.trim() || '';

            console.log(`📝 ${i}. yorum verileri:`, {
                orderNumber,
                trackingNumber,
                shippingStatus,
                shippingNotes
            });

            // Sadece en az bir bilgi girilmişse ekle
            if (orderNumber || trackingNumber || shippingNotes) {
                hasAnyInfo = true;
                commentDetails.push({
                    commentIndex: i,
                    orderNumber: orderNumber || null,
                    trackingNumber: trackingNumber || null,
                    shippingStatus: shippingStatus,
                    shippingNotes: shippingNotes || null
                });
            }
        }

        if (!hasAnyInfo) {
            showAlert('En az bir yorum için bilgi girilmelidir!', 'error');
            return;
        }

        console.log(`📝 Kaydedilecek yorum sayısı: ${commentDetails.length}/${commentCount}`);

        const saveBtn = document.querySelector('#saveManualInfo');
        const originalText = saveBtn.innerHTML;

        // Show loading state
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
        saveBtn.disabled = true;

        try {
            // Backend API'ye manuel bilgileri gönder
            const apiResponse = await fetch('/api/admin/orders/manual-info-multiple', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    orderId,
                    commentDetails
                })
            });

            if (apiResponse.ok) {
                const result = await apiResponse.json();
                console.log('✅ API yanıtı:', result);

                showAlert(`📝 ${commentDetails.length} yorum için bilgiler başarıyla kaydedildi!`, 'success');

                // Orders listesini güncelle - sadece gerekirse
                await loadOrdersData();

                // Modal'ı kapat
                setTimeout(() => {
                    closeOrderDetailsModal();
                }, 1500);

                // Dashboard senkronizasyonu
                localStorage.setItem('admin-order-update', JSON.stringify({
                    action: 'manual-info-updated',
                    orderId: orderId,
                    commentDetails: commentDetails,
                    timestamp: Date.now()
                }));

            } else {
                const errorData = await apiResponse.json();
                throw new Error(errorData.error || 'API hatası');
            }

        } catch (apiError) {
            console.error('❌ API hatası:', apiError);

            // Fallback: localStorage güncelle
            const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            const orderIndex = orders.findIndex(o => String(o.id) === String(orderId));

            if (orderIndex !== -1) {
                // Manuel bilgileri orders objesine comment_details olarak kaydet
                orders[orderIndex].comment_details = commentDetails;
                orders[orderIndex].updated_at = new Date().toISOString();

                localStorage.setItem('userOrders', JSON.stringify(orders));
                console.log('✅ Fallback: localStorage güncellendi');

                showAlert(`📝 ${commentDetails.length} yorum için bilgiler kaydedildi! (Local)`, 'success');

                await loadOrdersData();

                setTimeout(() => {
                    closeOrderDetailsModal();
                }, 1500);
            }
        }

        // Reset button state
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;

    } catch (error) {
        console.error('❌ Genel hata:', error);
        showAlert('Bilgiler kaydedilirken bir hata oluştu: ' + error.message, 'error');

        // Reset button
        const saveBtn = document.querySelector('#saveManualInfo');
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Bilgileri Kaydet';
            saveBtn.disabled = false;
        }
    }
}

function respondToChat(chatId) {
    console.log('💬 Chat yanıtı:', chatId);
    showAlert('Chat özelliği geliştirme aşamasında!', 'info');
}

function viewTicket(ticketId) {
    console.log('🎫 Ticket görüntüleme:', ticketId);
    showAlert('Ticket detayları özelliği geliştirme aşamasında!', 'info');
}

async function viewTicketDetails(ticketId) {
    console.log('🔍 Ticket detayları görüntüleniyor:', ticketId);

    try {
        // Ticket'ı bul
        let tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        let ticket = tickets.find(t => t.id === ticketId);

        if (!ticket) {
            // API'den dene
            try {
                const response = await fetch(`/api/support/tickets/${ticketId}`);
                if (response.ok) {
                    const data = await response.json();
                    ticket = data.ticket;
                }
            } catch (apiError) {
                console.log('API ticket bulunamadı');
            }
        }

        if (!ticket) {
            showAlert('Ticket bulunamadı!', 'error');
            return;
        }

        showTicketDetailsModal(ticket);

    } catch (error) {
        console.error('Ticket detayları yükleme hatası:', error);
        showAlert('Ticket detayları yüklenirken hata oluştu', 'error');
    }
}

function showTicketDetailsModal(ticket) {
    const createdDate = new Date(ticket.created_at || ticket.createdAt).toLocaleDateString('tr-TR');
    const statusText = ticket.status === 'open' ? 'Açık' : 
                      ticket.status === 'in_progress' ? 'İncelemede' : 
                      ticket.status === 'resolved' ? 'Çözüldü' : 'Kapalı';
    const statusClass = ticket.status === 'open' ? 'open' : 
                       ticket.status === 'resolved' ? 'resolved' : 'closed';

    const priorityText = {
        'low': 'Düşük',
        'medium': 'Orta', 
        'high': 'Yüksek',
        'urgent': 'Acil'
    }[ticket.priority] || 'Orta';

    const categoryText = {
        'teknik': 'Teknik Sorun',
        'siparis': 'Sipariş İşlemleri',
        'odeme': 'Ödeme Sorunları',
        'hesap': 'Hesap Yönetimi',
        'genel': 'Genel Bilgi',
        'diger': 'Diğer'
    }[ticket.category] || ticket.category;

    const modalHTML = `
        <div class="ticket-details-modal-overlay" id="ticketDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="ticket-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 700px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-ticket-alt"></i> Ticket Detayları
                    </h3>
                    <button onclick="closeTicketDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="ticket-info-grid" style="display: grid; gap: 1.5rem;">
                        <div class="ticket-header-section" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                                <div>
                                    <h4 style="color: #ffffff; margin: 0 0 0.5rem 0;">Ticket #${ticket.id}</h4>
                                    <h2 style="color: #00d4aa; margin: 0; font-size: 1.25rem;">${ticket.subject}</h2>
                                </div>
                                <span class="ticket-status ${statusClass}" style="padding: 0.5rem 1rem; border-radius: 20px; font-weight: 600; ${statusClass === 'open' ? 'background: rgba(40, 167, 69, 0.2); color: #28a745;' : statusClass === 'resolved' ? 'background: rgba(0, 212, 170, 0.2); color: #00d4aa;' : 'background: rgba(108, 117, 125, 0.2); color: #6c757d;'}">${statusText}</span>
                            </div>

                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; font-size: 0.9rem;">
                                <div>
                                    <strong style="color: #a0a0a0;">Kategori:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${categoryText}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Öncelik:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${priorityText}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Tarih:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${createdDate}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Kullanıcı:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${ticket.user_name || 'Kullanıcı'}</div>
                                    <div style="color: #a0a0a0; font-size: 0.8rem;">${ticket.user_email || ''}</div>
                                </div>
                            </div>
                        </div>

                        <div class="ticket-message-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem;">Kullanıcı Mesajı</h4>
                            <div style="background: rgba(51, 51, 68, 0.3); padding: 1.5rem; border-radius: 8px; border-left: 4px solid #00d4aa;">
                                <p style="color: #ffffff; line-height: 1.6; margin: 0; white-space: pre-wrap;">${ticket.message}</p>
                            </div>
                        </div>

                        <div class="admin-response-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem;">Admin Yanıtı</h4>
                            <div style="background: rgba(51, 51, 68, 0.2); border-radius: 8px; padding: 1rem;">
                                <textarea id="adminResponse_${ticket.id}" style="width: 100%; min-height: 150px; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; padding: 1rem; resize: vertical;" placeholder="Kullanıcıya yanıtınızı yazın...">${ticket.admin_response || ''}</textarea>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4); display: flex; gap: 1rem; justify-content: flex-end;">
                    ${ticket.status === 'open' ? `
                        <button onclick="updateTicketStatus('${ticket.id}', 'in_progress')" class="btn btn-outline">
                            <i class="fas fa-clock"></i> İncelemede İşaretle
                        </button>
                        <button onclick="sendTicketResponse('${ticket.id}')" class="btn btn-primary">
                            <i class="fas fa-reply"></i> Yanıtla ve Çöz
                        </button>
                    ` : `
                        <button onclick="updateTicketStatus('${ticket.id}', 'open')" class="btn btn-outline">
                            <i class="fas fa-undo"></i> Tekrar Aç
                        </button>
                    `}
                    <button onclick="closeTicketDetailsModal()" class="btn btn-outline">Kapat</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeTicketDetailsModal() {
    const modal = document.getElementById('ticketDetailsModal');
    if (modal) {
        modal.remove();
    }
}

async function sendTicketResponse(ticketId) {
    const responseText = document.getElementById(`adminResponse_${ticketId}`).value.trim();

    if (!responseText) {
        showAlert('Lütfen yanıt mesajı yazın!', 'error');
        return;
    }

    try {
        // API'ye yanıt gönder
        const response = await fetch('/api/support/tickets/respond', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ticketId: ticketId,
                response: responseText,
                status: 'resolved'
            })
        });

        let success = false;

        if (response.ok) {
            success = true;
        } else {
            // Fallback: localStorage güncelle
            const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex !== -1) {
                tickets[ticketIndex].admin_response = responseText;
                tickets[ticketIndex].status = 'resolved';
                tickets[ticketIndex].resolved_at = new Date().toISOString();
                localStorage.setItem('supportTickets', JSON.stringify(tickets));
                success = true;
            }
        }

        if (success) {
            showAlert('✅ Yanıt başarıyla gönderildi ve ticket çözüldü!', 'success');
            closeTicketDetailsModal();
            await loadTicketsData(); // Refresh ticket list
        } else {
            throw new Error('Yanıt gönderilemedi');
        }

    } catch (error) {
        console.error('Ticket yanıt hatası:', error);
        showAlert('Yanıt gönderilirken hata oluştu: ' + error.message, 'error');
    }
}

async function updateTicketStatus(ticketId, newStatus) {
    try {
        // API güncelle
        const response = await fetch('/api/support/tickets/status', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ticketId: ticketId,
                status: newStatus
            })
        });

        let success = false;

        if (response.ok) {
            success = true;
        } else {
            // Fallback: localStorage güncelle
            const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex !== -1) {
                tickets[ticketIndex].status = newStatus;
                localStorage.setItem('supportTickets', JSON.stringify(tickets));
                success = true;
            }
        }

        if (success) {
            const statusText = newStatus === 'open' ? 'açık' : 
                              newStatus === 'in_progress' ? 'incelemede' : 'çözülmüş';
            showAlert(`✅ Ticket durumu ${statusText} olarak güncellendi!`, 'success');
            closeTicketDetailsModal();
            await loadTicketsData(); // Refresh ticket list
        } else {
            throw new Error('Durum güncellenemedi');
        }

    } catch (error) {
        console.error('Ticket durum güncelleme hatası:', error);
        showAlert('Durum güncellenirken hata oluştu: ' + error.message, 'error');
    }
}

function respondToTicket(ticketId) {
    console.log('🎫 Ticket yanıtı:', ticketId);
    viewTicketDetails(ticketId);
}

async function resolveTicket(ticketId) {
    if (confirm('Bu ticket\'ı çözülmüş olarak işaretlemek istediğinizden emin misiniz?')) {
        await updateTicketStatus(ticketId, 'resolved');
    }
}

// Session timeout check (24 hours)
setInterval(() => {
    const loginTime = localStorage.getItem('admin-login-time');
    const isLoggedIn = localStorage.getItem('admin-logged-in');

    if (loginTime && isLoggedIn === 'true') {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const loginDate = new Date(loginTime);

        if (loginDate < twentyFourHoursAgo) {
            console.log('⏰ Session timeout!');
            showAlert('Oturumunuz güvenlik nedeniyle sonlandırıldı. Lütfen tekrar giriş yapın.', 'error');
            setTimeout(() => {
                adminLogout();
            }, 2000);
        }
    }
}, 60000); // Check every minute

// Initialize when document is ready
// Form değişiklik işaretleme
function markFormChanged() {
    formChanged = true;
    console.log('📝 Form değişikliği tespit edildi');

    // Save butonunu vurgula
    const saveBtn = document.querySelector('#saveManualInfo');
    if (saveBtn && !saveBtn.disabled) {
        saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Değişiklikleri Kaydet (*)';
    }
}

// Admin debug ve test fonksiyonları
function toggleAdminDebug() {
    const currentMode = localStorage.getItem('admin-debug') === 'true';
    localStorage.setItem('admin-debug', !currentMode);
    console.log(`🧪 Admin debug modu: ${!currentMode ? 'AÇIK' : 'KAPALI'}`);
    location.reload();
}

function testAdminSync() {
    console.log('🧪 Admin senkronizasyon testi başlatılıyor...');

    // Test progress güncellemesi
    const testOrderId = 'test_' + Date.now();
    const testProgress = Math.floor(Math.random() * 100);

    // Dashboard'a progress güncellemesi gönder
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        orderId: testOrderId,
        progress: testProgress,
        status: 'processing',
        timestamp: Date.now()
    }));

    console.log(`✅ Test progress güncellemesi gönderildi: Sipariş ${testOrderId} - %${testProgress}`);

    // Test bildirimi
    addAdminNotification('order', `🧪 Test: Sipariş ${testOrderId} %${testProgress} tamamlandı`, testOrderId);
}

function getSyncStats() {
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const adminCache = JSON.parse(localStorage.getItem('admin-orders-cache') || '[]');

    const stats = {
        userOrders: orders.length,
        adminOrders: adminOrders.length,
        adminCache: adminCache.length,
        notifications: adminNotifications.length,
        lastSync: localStorage.getItem('last-admin-sync') || 'Henüz yok'
    };

    console.log('📊 Senkronizasyon İstatistikleri:', stats);
    return stats;
}

// Global erişim için
window.toggleAdminDebug = toggleAdminDebug;
window.testAdminSync = testAdminSync;
window.getSyncStats = getSyncStats;

console.log('📋 Admin panel JavaScript yüklendi');

// Migrate existing orders from localStorage to database
function migrateExistingOrders() {
    console.log('📦 Geçmiş siparişler migrate ediliyor...');

    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // Siparişleri birleştir ve deduplicate et
    const allOrders = [...adminOrders, ...userOrders];
    const uniqueOrders = allOrders.filter((order, index, self) => 
        index === self.findIndex(o => (o.id || o.timestamp) === (order.id || order.timestamp))
    );

    if (uniqueOrders.length > 0) {
        console.log(`📦 ${uniqueOrders.length} adet sipariş migrate edilecek`);

        // Backend API'ye migrate et
        fetch('/api/orders/migrate-existing', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orders: uniqueOrders
            })
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Migration failed');
        })
        .then(result => {
            console.log('✅ Siparişler migrate edildi:', result);
            localStorage.setItem('migration-completed', 'true');
        })
        .catch(error => {
            console.error('❌ Migration hatası:', error);
        });
    } else {
        console.log('📦 Migrate edilecek sipariş bulunamadı');
    }
}

// Function to view order details
async function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    try {
        // API'den sipariş detaylarını al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('Sipariş verileri alınamadı');
        }

        const data = await response.json();
        const orders = data.orders || [];

        // Sipariş ID'sine göre bul
        const order = orders.find(o => 
            String(o.id) === String(o.id) === parseInt(orderId)
        );

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş detayları modalını göster
        showOrderDetailsModal(order);

    } catch (error) {
        console.error('❌ Sipariş detayları yüklenirken hata:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

// Live support data load fonksiyonu ekle
function loadLiveSupportData() {
    console.log('💬 Canlı destek ayarları yükleniyor...');

    // Mevcut ayarları yükle
    const settings = JSON.parse(localStorage.getItem('live-support-settings') || '{}');
    const isEnabled = settings.enabled || false;
    const onlineMessage = settings.onlineMessage || 'Şu anda çevrimiçiyiz! Size nasıl yardımcı olabiliriz?';
    const offlineMessage = settings.offlineMessage || 'Canlı destek şu anda çevrimdışı. Lütfen destek talebi oluşturun.';

    // Form elementlerini doldur
    const enabledCheckbox = document.getElementById('liveSupportEnabled');
    const onlineMessageInput = document.getElementById('liveSupportMessage');
    const offlineMessageInput = document.getElementById('liveSupportOfflineMessage');
    const statusIndicator = document.getElementById('liveSupportStatusIndicator');
    const supportSettings = document.getElementById('supportSettings');
    const preview = document.getElementById('liveSupportPreview');

    if (enabledCheckbox) {
        enabledCheckbox.checked = isEnabled;
        enabledCheckbox.addEventListener('change', function() {
            updateLiveSupportStatus(this.checked);
        });
    }

    if (onlineMessageInput) {
        onlineMessageInput.value = onlineMessage;
    }

    if (offlineMessageInput) {
        offlineMessageInput.value = offlineMessage;
    }

    // İlk durumu ayarla
    updateLiveSupportStatus(isEnabled);

    // Input değişikliklerini dinle
    if (onlineMessageInput) {
        onlineMessageInput.addEventListener('input', saveLiveSupportSettings);
    }
    if (offlineMessageInput) {
        offlineMessageInput.addEventListener('input', saveLiveSupportSettings);
    }

    console.log('✅ Canlı destek ayarları yüklendi:', { isEnabled, onlineMessage, offlineMessage });
}

function updateLiveSupportStatus(isEnabled) {
    const statusIndicator = document.getElementById('liveSupportStatusIndicator');
    const supportSettings = document.getElementById('supportSettings');
    const preview = document.getElementById('liveSupportPreview');

    if (statusIndicator) {
        const statusDot = statusIndicator.querySelector('.status-dot');
        const statusText = statusIndicator.querySelector('.status-text');

        if (isEnabled) {
            statusDot.className = 'status-dot online';
            statusText.textContent = 'Aktif';
        } else {
            statusDot.className = 'status-dot offline';
            statusText.textContent = 'Pasif';
        }
    }

    if (supportSettings) {
        supportSettings.style.display = isEnabled ? 'block' : 'none';
    }

    if (preview) {
        const chatButton = preview.querySelector('.preview-chat-button');
        const note = preview.querySelector('.preview-note');

        if (isEnabled) {
            chatButton.className = 'preview-chat-button active';
            chatButton.innerHTML = '<i class="fas fa-comments"></i><span>Canlı Destek (AKTİF)</span>';
            note.textContent = 'Canlı destek dashboard\'da görünür ve aktif';
        } else {
            chatButton.className = 'preview-chat-button disabled';
            chatButton.innerHTML = '<i class="fas fa-comments"></i><span>Canlı Destek (GİZLİ)</span>';
            note.textContent = 'Canlı destek şu anda dashboard\'da görünmüyor';
        }
    }

    // Ayarları kaydet
    saveLiveSupportSettings();

    // Dashboard'a bildir
    notifyDashboardLiveSupportChange(isEnabled);
}

function saveLiveSupportSettings() {
    const enabledCheckbox = document.getElementById('liveSupportEnabled');
    const onlineMessageInput = document.getElementById('liveSupportMessage');
    const offlineMessageInput = document.getElementById('liveSupportOfflineMessage');

    const settings = {
        enabled: enabledCheckbox ? enabledCheckbox.checked : false,
        onlineMessage: onlineMessageInput ? onlineMessageInput.value : '',
        offlineMessage: offlineMessageInput ? offlineMessageInput.value : '',
        lastUpdated: new Date().toISOString()
    };

    localStorage.setItem('live-support-settings', JSON.stringify(settings));

    // Dashboard'a real-time bildir
    notifyDashboardLiveSupportChange(settings.enabled);

    console.log('💾 Canlı destek ayarları kaydedildi:', settings);
}

function notifyDashboardLiveSupportChange(isEnabled) {
    // Dashboard için event trigger et
    const eventData = {
        enabled: isEnabled,
        timestamp: Date.now()
    };

    // Storage event ile dashboard'a bildir
    localStorage.setItem('live-support-status-change', JSON.stringify(eventData));

    // Custom event dispatch et
    window.dispatchEvent(new CustomEvent('liveSupportSettingsUpdated', { 
        detail: eventData 
    }));

    console.log('📡 Dashboard\'a canlı destek durumu bildirildi:', isEnabled);
}

// SEO Data Functions
function loadSeoData() {
    console.log('🔍 SEO verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-seo-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        setValue('meta-title', data.metaTitle || 'Revumesh - E-ticaret Başarısı');
        setValue('meta-description', data.metaDescription || 'Etsy, eBay ve Fiverr\'da satışlarınızı artırın!');
    }
}

// Delivery Data Functions
function loadDeliveryData() {
    console.log('🚚 Teslimat yönetimi verileri yükleniyor...');

    const deliveryOptionsGrid = document.getElementById('deliveryOptionsGrid');
    if (!deliveryOptionsGrid) return;

    // Default delivery options
    const defaultDeliveryOptions = [
        {
            id: 1,
            duration: '24 Saat',
            price: 20,
            description: 'Express teslimat',
            isDefault: false,
            active: true
        },
        {
            id: 2,
            duration: '3 Gün',
            price: 0,
            description: 'Standart teslimat',
            isDefault: true,
            active: true
        }
    ];

    // Load saved delivery options or use defaults
    const savedDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const deliveryOptions = savedDeliveryOptions ? JSON.parse(savedDeliveryOptions) : defaultDeliveryOptions;

    // Save defaults if no saved data
    if (!savedDeliveryOptions) {
        localStorage.setItem('admin-delivery-data', JSON.stringify(defaultDeliveryOptions));
    }

    displayDeliveryOptions(deliveryOptions);
}

// Save Function
function setupSaveFunction() {
    const saveBtn = document.getElementById('save-btn');

    if (saveBtn) {
        console.log('💾 Save fonksiyonu kuruluyor...');

        saveBtn.addEventListener('click', function(e) {
            e.preventDefault();
            saveAdminData();
        });
    }
}

function saveAdminData() {
    const saveBtn = document.getElementById('save-btn');
    if (!saveBtn) return;

    console.log('💾 Veriler kaydediliyor...');

    // Show loading state
    saveBtn.classList.add('loading');
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Collect form data
    const adminData = {
        hero: {
            title: getValue('hero-title'),
            description: getValue('hero-description')
        },
        site: {
            title: getValue('site-title'),
            description: getValue('site-description')
        },
        contact: {
            email: getValue('contact-email'),
            phone: getValue('contact-phone')
        },
        seo: {
            metaTitle: getValue('meta-title'),
            metaDescription: getValue('meta-description')
        },
        liveSupport: saveLiveSupportData(),
        lastUpdated: new Date().toISOString()
    };

    // Simulate saving process
    setTimeout(() => {
        try {
            localStorage.setItem('admin-content-data', JSON.stringify(adminData));
            localStorage.setItem('admin-settings-data', JSON.stringify(adminData.contact));
            localStorage.setItem('admin-seo-data', JSON.stringify(adminData.seo));

            // Success state
            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Başarıyla Kaydedildi!';
            saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            saveBtn.disabled = false;

            showAlert('Tüm değişiklikler başarıyla kaydedildi! 🎉', 'success');

            console.log('✅ Veriler başarıyla kaydedildi');

            // Reset button after 3 seconds
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
            }, 3000);

        } catch (error) {
            console.error('❌ Kaydetme hatası:', error);

            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Hata Oluştu!';
            saveBtn.style.background = 'linear-gradient(135deg, #dc3545, #c82333)';
            saveBtn.disabled = false;

            showAlert('Kaydetme sırasında bir hata oluştu! Lütfen tekrar deneyin.', 'error');

            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
            }, 3000);
        }
    }, 2000);
}

// Shipping status helper functions
function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': '🔸 Henüz Kargoya Verilmedi',
        'preparing': '📦 Hazırlanıyor',
        'shipped': '🚚 Kargoya Verildi',
        'in_transit': '🛣️ Dağıtımda',
        'delivered': '✅ Teslim Edildi'
    };
    return statusMap[status] || '❓ Bilinmiyor';
}

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'not-shipped',
        'preparing': 'preparing',
        'shipped': 'shipped',
        'in_transit': 'in-transit',
        'delivered': 'delivered'
    };
    return classMap[status] || 'unknown';
}

// Utility Functions
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function getValue(id) {
    const element = document.getElementById(id);
    if (element) {
        return element.value || '';
    }
    return '';
}

function setValue(id, value) {
    const element = document.getElementById(id);
    if (element && value !== undefined && value !== null) {
        element.value = value;
    }
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Beklemede',
        'processing': 'İşlemde',
        'completed': 'Tamamlandı',
        'cancelled': 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getStatusClass(status) {
    const classMap = {
        'pending': 'pending',
        'processing': 'processing',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return classMap[status] || 'pending';
}

function getPlatformIcon(platform) {
    const iconMap = {
        'etsy': 'fas fa-shopping-bag',
        'ebay': 'fas fa-gavel',
        'fiverr': 'fas fa-briefcase'
    };
    return iconMap[platform] || 'fas fa-shopping-cart';
}

function formatOrderDate(dateString) {
    if (!dateString) return 'Bilinmiyor';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showAlert(message, type = 'success') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;

    const icon = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle';
    alert.innerHTML = `<i class="${icon}"></i> ${message}`;

    // Add to content area
    const contentArea = document.querySelector('.dashboard-content');
    if (contentArea) {
        contentArea.insertBefore(alert, contentArea.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);

        console.log(`📢 Alert gösterildi: ${type} - ${message}`);
    }
}

// Action Functions
async function viewUserDetails(userId) {
    try {
        // Fetch user details from API
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Kullanıcı verileri alınamadı');
        }

        const data = await response.json();
        const users = data.users || [];

        // Find user by ID (convert both to string for comparison)
        const user = users.find(u => 
            String(u.id) === String(userId) || 
            u.email === userId
        );

        if (!user) {
            showAlert('Kullanıcı bulunamadı!', 'error');
            return;
        }

        // Show user details modal
        showUserDetailsModal(user);

    } catch (error) {
        console.error('❌ Kullanıcı detayları yüklenirken hata:', error);
        showAlert('Kullanıcı detayları yüklenirken hata oluştu: ' + error.message, 'error');
        return;
    }
}

function closeUserDetailsModal() {
    const modal = document.getElementById('userDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function editUser(userId) {
    console.log('✏️ Kullanıcı düzenleme:', userId);

    const modalHTML = `
        <div class="edit-user-modal-overlay" id="editUserModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="edit-user-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 500px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0;">👤 Kullanıcı Düzenle</h3>
                    <button onclick="closeEditUserModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="editUserForm">
                        <div class="form-group">
                            <label>Ad Soyad</label>
                            <input type="text" class="form-control" id="editUserName" placeholder="Kullanıcı adı">
                        </div>
                        <div class="form-group">
                            <label>E-posta</label>
                            <input type="email" class="form-control" id="editUserEmail" placeholder="E-posta adresi">
                        </div>
                        <div class="form-group">
                            <label>Telefon</label>
                            <input type="tel" class="form-control" id="editUserPhone" placeholder="Telefon numarası">
                        </div>
                        <div class="form-group">
                            <label>Plan</label>
                            <select class="form-control" id="editUserPlan">
                                <option value="basic">Basic</option>
                                <option value="pro">Pro</option>
                                <option value="premium">Premium</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Durum</label>
                            <select class="form-control" id="editUserStatus">
                                <option value="active">Aktif</option>
                                <option value="pending">Onay Bekliyor</option>
                                <option value="inactive">Pasif</option>
                            </select>
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem;">
                            <button type="button" class="btn btn-outline" onclick="closeEditUserModal()">İptal</button>
                            <button type="submit" class="btn btn-primary">Kaydet</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('editUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveUserChanges(userId);
    });
}

function closeEditUserModal() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.remove();
    }
}

function saveUserChanges(userId) {
    console.log('💾 Kullanıcı değişiklikleri kaydediliyor:', userId);
    showAlert('Kullanıcı bilgileri güncellendi!', 'success');
    closeEditUserModal();
    loadUsersData();
}

// Sipariş başlatma özel fonksiyonu
async function startOrderProcessing(orderId) {
    console.log('▶️ Sipariş başlatılıyor:', orderId);

    // Başlat butonunu bulup loading durumu göster
    const startButton = document.querySelector(`[onclick*="startOrderProcessing('${orderId}')"]`);
    if (startButton) {
        startButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Başlatılıyor...';
        startButton.disabled = true;
        startButton.style.opacity = '0.7';
    }

    // Hemen status'u processing olarak güncelle ve progress'i 15% yap
    console.log('🚀 Sipariş durumu processing olarak güncelleniyor...');
    updateOrderStatusLocal(orderId, 'processing', 15);

    // Baş başarı bildirimi göster
    showAlert(`🚀 Sipariş #${orderId} başarıyla başlatıldı! İşleme alınıyor...`, 'success');

    // Admin bildirimi ekle
    addAdminNotification(
        'order', 
        `✅ Sipariş #${orderId} başarıyla başlatıldı ve işleme alındı!`,
        orderId
    );

    // Hemen progress simülasyonu başlat
    console.log('📈 Progress simülasyonu hemen başlatılıyor...');
    startOrderProgressSimulation(orderId);

    // Dashboard'a anında progress güncellemesi gönder
    setTimeout(() => {
        localStorage.setItem('admin-progress-update', JSON.stringify({
            action: 'progress-update',
            orderId: orderId,
            progress: 15,
            status: 'processing',
            timestamp: Date.now()
        }));
    }, 100);

    try {
        // Backend API'ye başlatma isteği gönder (arka planda)
        const response = await fetch('/api/admin/orders/start', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                action: 'start_processing'
            })
        });

        if (response.ok) {
            const result = await response.json();
            console.log('✅ API yanıtı başarılı:', result);
        } else {
            console.log('⚠️ API hatası, local işlem devam ediyor');
        }

    } catch (error) {
        console.error('❌ Sipariş başlatma API hatası:', error);
        console.log('⚠️ Local işlem devam ediyor');
    }

    // UI'yi hemen yenile
    setTimeout(async () => {
        await loadOrdersData();
        console.log('📦 Admin panel sipariş listesi yenilendi');
    }, 300);
}

// Progress simülasyonu başlat
function startOrderProgressSimulation(orderId) {
    console.log(`📈 Sipariş ${orderId} için progress simülasyonu başlatılıyor...`);

    let currentProgress = 15; // Başlangıçta 15% olarak başla

    // İlk güncellemeyi hemen yap
    updateOrderProgressLocal(orderId, currentProgress, 'processing');

    const progressInterval = setInterval(() => {
        if (currentProgress < 100) {
            // Milestone bildirimleri
            const progressMilestone = Math.floor(currentProgress);
            if ([25, 50, 75].includes(progressMilestone)) {
                const milestoneMessages = {
                    25: 'Yorumlar hazırlanıyor',
                    50: 'Yorumlar aktif gönderiliyor', 
                    75: 'Son aşamada'
                };
                addAdminNotification('order', `📊 Sipariş #${orderId}: %${progressMilestone} tamamlandı - ${milestoneMessages[progressMilestone]}`, orderId);
            } else if (progressMilestone >= 100) {
                addAdminNotification('order', `🎉 Sipariş #${orderId}: Tamamlandı! Tüm yorumlar gönderildi`, orderId);
                clearInterval(progressInterval);
                showAlert(`🎉 Sipariş #${orderId} başarıyla tamamlandı!`, 'success');
            }

            // Admin panel UI'yi kontrollü yenile (yanıp sönmeyi önlemek için)
            if (currentSection === 'orders') {
                // Sadece önemli güncellemelerde UI'yi yenile
                const shouldRefreshUI = progressMilestone % 5 === 0 || progressMilestone >= 100;
                if (shouldRefreshUI) {
                    setTimeout(() => {
                        updateSingleOrderProgress(orderId, progressMilestone, 'processing');
                    }, 300);
                }
            }

        } else {
            clearInterval(progressInterval);
        }
    }, 1200 + Math.random() * 800); // 1.2-2.0 saniye arası daha hızlı güncelleme
}

// Progress güncelleme helper fonksiyonu
function updateOrderProgressLocal(orderId, progress, status) {
    // Backend API'ye progress güncellemeyi gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progress,
            status: status
        })
    }).catch(error => {
        console.log('⚠️ API progress güncelleme hatası:', error);
    });

    // Local storage güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    const userOrderIndex = userOrders.findIndex(order => order.id == orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].progress = progress;
        userOrders[userOrderIndex].status = status;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📊 User order ${orderId} progress: ${progress}%`);
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].progress = progress;
        adminOrders[adminOrderIndex].status = status;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📊 Admin order ${orderId} progress: ${progress}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Dashboard'a progress güncellemesi gönder
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    }));

    // Dashboard'a senkronizasyon sinyali gönder
    localStorage.setItem('admin-order-update', JSON.stringify({
        action: 'order-progress',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    }));
}

// Tek bir siparişin ilerlemesini güncellemek için yardımcı fonksiyon
function updateSingleOrderProgress(orderId, progress, status) {
    const orderCard = document.querySelector(`.order-card[data-order-id="${orderId}"]`);
    if (!orderCard) return;

    const statusClass = getStatusClass(status);
    const statusText = getStatusText(status);

    // Progress bar'ı güncelle
    const progressBarFill = orderCard.querySelector('.progress-fill');
    if (progressBarFill) {
        progressBarFill.style.width = `${progress}%`;
        progressBarFill.style.transition = 'width 0.3s ease';
    }

    // Progress metnini güncelle
    const progressTextElement = orderCard.querySelector('.order-progress .progress-info span:last-child');
    if (progressTextElement) {
        progressTextElement.textContent = `${progress}%`;
    }

    // Durum etiketini güncelle
    const statusBadge = orderCard.querySelector('.order-status');
    if (statusBadge) {
        statusBadge.textContent = statusText;
        statusBadge.className = `order-status ${statusClass}`; // Update classes
    }

    // İlerleme metnini güncelle
    const progressStatusText = orderCard.querySelector('.order-progress > div:last-child');
    if (progressStatusText) {
        progressStatusText.textContent = 
            (progress >= 100 ? '🎉 Sipariş tamamlandı!' :
             progress >= 75 ? '🔄 Son aşamada...' :
             progress >= 50 ? '⚡ Hızla ilerliyor...' :
             progress >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...');
    }

    console.log(`🎨 Sipariş ${orderId} UI güncellendi: progress=${progress}%, status=${status}`);
}

async function updateOrderStatus(orderId, newStatus) {
    console.log('🔄 Sipariş durumu güncelleniyor:', orderId, '->', newStatus);

    try {
        // Backend API'ye gönder
        const response = await fetch('/api/admin/orders/status', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                status: newStatus
            })
        });

        if (response.ok) {
            showAlert(`Sipariş durumu ${getStatusText(newStatus)} olarak güncellendi!`, 'success');

            // Dashboard'a güncelleme bildirimi gönder
            localStorage.setItem('admin-order-update', JSON.stringify({
                action: 'status-updated',
                orderId: orderId,
                newStatus: newStatus,
                timestamp: Date.now()
            }));

        } else {
            // Fallback: Local storage güncelle
            updateOrderStatusLocal(orderId, newStatus);
        }

        // Verileri yenile
        await loadOrdersData();

        // Modal'ı kapat (eğer açıksa)
        const modal = document.getElementById('orderDetailsModal');
        if (modal) {
            closeOrderDetailsModal();
        }

    } catch (error) {
        console.error('❌ Sipariş durum güncelleme hatası:', error);
        // Fallback: Local storage güncelle
        updateOrderStatusLocal(orderId, newStatus);
    }
}

function updateOrderStatusLocal(orderId, newStatus, progress = null) {
    // Progress değerini hesapla
    let progressValue = progress;
    if (progressValue === null) {
        progressValue = newStatus === 'completed' ? 100 : 
                        newStatus === 'processing' ? 15 : 
                        newStatus === 'cancelled' ? 0 : 0;
    }

    console.log(`🔄 Sipariş ${orderId} güncelleniyor: status=${newStatus}, progress=${progressValue}%`);

    // Local storage'dan siparişleri al ve güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // User orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const userOrderIndex = userOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].status = newStatus;
        userOrders[userOrderIndex].progress = progressValue;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📦 User order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    // Admin orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].status = newStatus;
        adminOrders[adminOrderIndex].progress = progressValue;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📦 Admin order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Backend API'ye güncelleme gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progressValue,
            status: newStatus
        })
    }).catch(error => {
        console.log('⚠️ API güncelleme hatası:', error);
    });

    // Dashboard'a hemen güncelleme sinyali gönder
    const updateSignal = {
        action: 'progress-update',
        orderId: orderId,
        progress: progressValue,
        status: newStatus,
        timestamp: Date.now()
    };
    localStorage.setItem('admin-progress-update', JSON.stringify(updateSignal));

    // Hemen UI'yi yenile
    if (currentSection === 'orders') {
        setTimeout(() => {
            loadOrdersData();
        }, 100);
    }

    console.log(`✅ Sipariş ${orderId} başarıyla güncellendi!`);
}

function updateShippingInfo(orderId) {
    console.log('📦 Kargo bilgisi güncelleniyor:', orderId);

    // Sipariş bilgilerini al
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const allOrders = [...adminOrders, ...orders];
    const order = allOrders.find(o => o.id == orderId);

    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }

    const commentCount = order.commentCount || order.comment_count || 5;

    const modalHTML = `
        <div class="shipping-modal-overlay" id="shippingModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto;">
            <div class="shipping-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 800px; max-height: 95vh; overflow-y: auto; margin: 20px;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; flex-direction: column;">
                        <h3 style="color: #ffffff; margin: 0;">💬 Yorum Detayları (${commentCount} Yorum)</h3>
                        <p style="color: #a0a0a0; margin: 0.5rem 0 0 0; font-size: 0.9rem;">Bu sipariş için ${commentCount} adet yorum detayı girmeniz gerekiyor.</p>
                    </div>
                    <button onclick="closeShippingModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="commentDetailsForm">
                        <div class="comment-details-container" style="display: grid; gap: 2rem;">
                            ${generateCommentDetailsHTML(commentCount)}
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem; justify-content: flex-end; padding-top: 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4);">
                            <button type="button" class="btn btn-outline" onclick="closeShippingModal()">İptal</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i>
                                Tüm Detayları Kaydet
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('commentDetailsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveCommentDetails(orderId, commentCount);
    });
}

function generateCommentDetailsHTML(commentCount) {
    let html = '';
    for (let i = 1; i <= commentCount; i++) {
        html += `
            <div class="comment-detail-card" style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 1.5rem; border: 1px solid rgba(0, 212, 170, 0.2);">
                <h4 style="color: #00d4aa; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-comment"></i>
                    ${i}. Yorum Detayları
                </h4>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-receipt" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Order No</span>
                                <span style="color: #dc3545; font-size: 0.9rem; font-weight: 700;">*</span>
                            </div>
                            <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Müşteriye gösterilecek sipariş numarası</small>
                        </label>
                        <input type="text" id="orderNumber_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: none;" placeholder="örn: TR123456789" oninput="this.style.borderColor = this.value.trim() ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'; markFormChanged();">
                    </div>

                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-truck" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Takip No</span>
                            </div>
                            <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Kargo şirketi takip numarası</small>
                        </label>
                        <input type="text" id="trackingNumber_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: none;" placeholder="örn: 1234567890123" oninput="this.style.borderColor = this.value.trim() ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'; markFormChanged();">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-top: 1rem;">
                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-shipping-fast" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Durumu</span>
                            </div>
                        </label>
                        <select id="shippingStatus_${i}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;" onchange="this.style.borderColor = '#ffc107'; this.style.boxShadow = '0 0 0 3px rgba(255, 193, 7, 0.1)'; markFormChanged();">
                            <option value="not_shipped">🔸 Henüz Kargoya Verilmedi</option>
                            <option value="preparing">📦 Hazırlanıyor</option>
                            <option value="shipped" selected>🚚 Kargoya Verildi</option>
                            <option value="in_transit">🛣️ Dağıtımda</option>
                            <option value="delivered">✅ Teslim Edildi</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-sticky-note" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Notları</span>
                                <span style="color: #a0a0a0; font-size: 0.8rem; opacity: 0.7; font-weight: 400;">(Opsiyonel)</span>
                            </div>
                        </label>
                        <textarea id="shippingNotes_${i}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; font-size: 1rem; min-height: 120px; resize: vertical; font-family: inherit; transition: all 0.3s ease; line-height: 1.5;" placeholder="Kargo ile ilgili notlar..."></textarea>
                    </div>
                </div>
            </div>
        `;
    }
    return html;
}

function saveCommentDetails(orderId, commentCount) {
    const commentDetails = [];

    // Her yorum için bilgileri topla
    for (let i = 1; i <= commentCount; i++) {
        const orderNumber = document.getElementById(`orderNumber_${i}`).value.trim();
        const trackingNumber = document.getElementById(`trackingNumber_${i}`).value.trim();
        const shippingStatus = document.getElementById(`shippingStatus_${i}`).value;
        const shippingNotes = document.getElementById(`shippingNotes_${i}`).value.trim();

        commentDetails.push({
            commentIndex: i,
            orderNumber: orderNumber || null,
            trackingNumber: trackingNumber || null,
            shippingStatus: shippingStatus,
            shippingNotes: shippingNotes || null
        });
    }

    console.log('📝 Yorum detayları kaydediliyor:', { orderId, commentDetails });

    // API endpoint'e gönder
    fetch('/api/admin/orders/manual-info-multiple', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('trustreviewz_token') || 'admin-token'}`
        },
        body: JSON.stringify({
            orderId: orderId,
            commentDetails: commentDetails
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(data.message, 'success');
            console.log('✅ Yorum detayları başarıyla kaydedildi');

            // Modal'ı kapat
            closeShippingModal();

            // Siparişleri yeniden yükle
            loadOrdersData();
        } else {
            throw new Error(data.error || 'Kaydetme başarısız');
        }
    })
    .catch(error => {
        console.error('❌ Yorum detayları kaydetme hatası:', error);
        showAlert('Yorum detayları kaydedilirken hata oluştu: ' + error.message, 'error');
    });
}

function closeShippingModal() {
    const modal = document.getElementById('shippingModal');
    if (modal) {
        modal.remove();
    }
}

async function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    try {
        // API'den sipariş detaylarını al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('Sipariş verileri alınamadı');
        }

        const data = await response.json();
        const orders = data.orders || [];

        // Sipariş ID'sine göre bul
        const order = orders.find(o => 
            String(o.id) === String(orderId) || 
            o.id === parseInt(orderId)
        );

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş detayları modalını göster
        showOrderDetailsModal(order);

    } catch (error) {
        console.error('❌ Sipariş detayları yüklenirken hata:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

function showOrderDetailsModal(order) {
    // CSS Variables için fallback değerler
    const cssVars = `
        --primary-color: #00d4aa;
        --card-bg: #1a1b2e;
        --border-color: rgba(51, 51, 68, 0.4);
        --text-primary: #ffffff;
        --text-secondary: #a0a0a0;
        --border-radius: 16px;
        --secondary-color: #00b894;
    `;

    const modalHTML = `
        <style>
            :root { ${cssVars} }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
        </style>
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 95%; max-width: 800px; max-height: 95vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 1.5rem 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.75rem; font-size: 1.25rem;">
                        <i class="fas fa-receipt" style="color: #00d4aa;"></i> 
                        Sipariş Detayları
                    </h3>
                    <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: 50%; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(220, 53, 69, 0.1)'; this.style.color='#dc3545';" onmouseout="this.style.background='none'; this.style.color='#a0a0a0';">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-details-grid" style="display: grid; gap: 1.5rem;">
                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-info-circle"></i> Genel Bilgiler
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem; align-items: center;">
                                    <strong style="color: var(--text-secondary);">Sipariş ID:</strong>
                                    <span style="color: var(--text-primary); font-family: monospace;">${order.id}</span>

                                    ${order.manual_order_number ? `
                                    <strong style="color: var(--text-secondary);">Order No:</strong>
                                    <span style="color: var(--primary-color); font-weight: 700; background: rgba(0, 212, 170, 0.1); padding: 0.25rem 0.5rem; border-radius: 4px;">${order.manual_order_number}</span>
                                    ` : ''}

                                    <strong style="color: var(--text-secondary);">Kullanıcı:</strong>
                                    <span style="color: var(--text-primary);">${order.user || 'Bilinmiyor'}</span>

                                    <strong style="color: var(--text-secondary);">Platform:</strong>
                                    <span style="color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="${getPlatformIcon(order.platform)}"></i>
                                        ${order.platform?.toUpperCase() || 'N/A'}
                                    </span>

                                    <strong style="color: var(--text-secondary);">Durum:</strong>
                                    <span class="status ${getStatusClass(order.status)}">${getStatusText(order.status)}</span>

                                    <strong style="color: var(--text-secondary);">Tarih:</strong>
                                    <span style="color: var(--text-primary);">${formatOrderDate(order.created_at)}</span>
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shopping-cart"></i> Sipariş Detayları
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                    ${order.product_url ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Ürün URL:</strong>
                                        <div style="margin-top: 0.25rem;">
                                            <a href="${order.product_url}" target="_blank" style="color: var(--primary-color); text-decoration: none; word-break: break-all; font-size: 0.9rem;">
                                                ${order.product_url}
                                            </a>
                                        </div>
                                    </div>
                                    ` : ''}

                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                        <div>
                                            <strong style="color: var(--text-secondary);">Yorum Sayısı:</strong>
                                            <div style="color: var(--text-primary); font-size: 1.1rem; font-weight: 600;">${order.comment_count || 0} yorum</div>
                                        </div>

                                        <div>
                                            <strong style="color: var(--text-secondary);">Rating:</strong>
                                            <div style="color: var(--text-primary); font-size: 1.1rem;">
                                                ${'★'.repeat(order.rating || 0)}${'☆'.repeat(5 - (order.rating || 0))}
                                            </div>
                                        </div>

                                        <div>
                                            <strong style="color: var(--text-secondary);">Tutar:</strong>
                                            <div style="color: var(--primary-color); font-size: 1.2rem; font-weight: 700;">$${order.total_price || 0}</div>
                                        </div>
                                    </div>

                                    ${order.custom_comment ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Özel Yorum:</strong>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                            "${order.custom_comment}"
                                        </div>
                                    </div>
                                    ` : ''}

                                    ${order.keywords ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Anahtar Kelimeler:</strong>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem;">${order.keywords}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-chart-line"></i> İlerleme Durumu
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div class="progress-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <span style="color: var(--text-secondary);">İlerleme</span>
                                    <span style="color: var(--text-primary); font-weight: 600;">${order.progress || 0}%</span>
                                </div>
                                <div class="progress-bar" style="width: 100%; height: 12px; background: rgba(51, 51, 68, 0.4); border-radius: 6px; overflow: hidden;">
                                    <div class="progress-fill" style="width: ${order.progress || 0}%; height: 100%; background: linear-gradient(90deg, var(--primary-color), var(--secondary-color)); transition: width 0.3s ease;"></div>
                                </div>
                                <div style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                                    ${(order.progress || 0) >= 100 ? '🎉 Sipariş tamamlandı!' :
                                      (order.progress || 0) >= 75 ? '🔄 Son aşamada...' :
                                      (order.progress || 0) >= 50 ? '⚡ Hızla ilerliyor...' :
                                      (order.progress || 0) >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...'}
                                </div>
                            </div>
                        </div>

                        ${order.shipping_tracking_number || order.manual_order_number || order.shipping_notes ? `
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shipping-fast"></i> Kargo Takip
                            </h4>
                            <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; gap: 0.75rem;">
                                    ${order.manual_order_number ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Order No:</strong>
                                        <div style="color: #00d4aa; font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.manual_order_number}</div>
                                    </div>
                                    ` : ''}
                                    ${order.shipping_tracking_number ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Takip No:</strong>
                                        <div style="color: #00d4aa; font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.shipping_tracking_number}</div>
                                    </div>
                                    ` : ''}
                                    <div>
                                        <strong style="color: #a0a0a0;">Kargo Durumu:</strong>
                                        <div style="color: #ffffff; font-weight: 600;">${getShippingStatusText(order.shipping_status)}</div>
                                    </div>
                                    ${order.shipping_notes ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Notlar:</strong>
                                        <div style="color: #ffffff;">${order.shipping_notes}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color);">
                    <!-- Manual Order Info Section -->
                    <div class="manual-order-info" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #00d4aa; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.75rem; font-size: 1.2rem; font-weight: 700;">
                            <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white;">
                                <i class="fas fa-edit"></i>
                            </div>
                            Manuel Bilgi Girişi 
                            <span style="background: rgba(0, 212, 170, 0.15); color: #00d4aa; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.9rem; font-weight: 600;">
                                ${order.comment_count || 0} Yorum
                            </span>
                        </h4>

                        ${(() => {
                            const commentCount = order.comment_count || 0;
                            let manualInfoHTML = '';
                            let hasAnyInfo = false;
                            const commentDetails = []; // For saving

                            if (commentCount === 0) {
                                return `
                                <div style="text-align: center; padding: 3rem; background: linear-gradient(135deg, rgba(255, 193, 7, 0.08), rgba(255, 193, 7, 0.15)); border: 2px dashed rgba(255, 193, 7, 0.3); border-radius: 16px;">
                                    <div style="width: 100px; height: 100px; background: linear-gradient(135deg, rgba(255, 193, 7, 0.1), rgba(255, 193, 7, 0.2)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 2rem; border: 3px solid rgba(255, 193, 7, 0.3); animation: pulse 2s infinite;">
                                        <i class="fas fa-comment-slash" style="font-size: 2.5rem; color: #ffc107;"></i>
                                    </div>
                                    <h4 style="color: #ffffff; margin-bottom: 1rem; font-size: 1.3rem; font-weight: 600;">Henüz Yorum Bilgisi Yok</h4>
                                    <p style="color: #a0a0a0; margin: 0; line-height: 1.6; font-size: 1rem;">Bu sipariş için henüz yorum sayısı belirtilmemiş.<br>Sipariş başlatıldığında yorum detayları burada görünecek.</p>
                                </div>
                                `;
                            }

                            for (let i = 1; i <= commentCount; i++) {
                                const existingDetail = order.comment_details ? 
                                    order.comment_details.find(detail => detail.comment_index === i) : null;

                                const currentOrderNumber = existingDetail?.order_number || '';
                                const currentTrackingNumber = existingDetail?.tracking_number || '';
                                const currentShippingStatus = existingDetail?.shipping_status || 'not_shipped';
                                const currentShippingNotes = existingDetail?.shipping_notes || '';

                                if (currentOrderNumber || currentTrackingNumber || currentShippingNotes) {
                                    hasAnyInfo = true;
                                }

                                const hasData = currentOrderNumber || currentTrackingNumber;
                                const borderColor = hasData ? 'rgba(0, 212, 170, 0.4)' : 'rgba(51, 51, 68, 0.4)';
                                const bgColor = hasData ? 'rgba(0, 212, 170, 0.05)' : 'rgba(51, 51, 68, 0.15)';

                                manualInfoHTML += `
                                <div class="comment-manual-info" style="background: linear-gradient(135deg, ${bgColor}, rgba(51, 51, 68, 0.08)); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 2px solid ${borderColor}; position: relative; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);">
                                    <!-- Header Section -->
                                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 2rem; padding-bottom: 1.25rem; border-bottom: 2px solid rgba(255, 255, 255, 0.1);">
                                        <div style="display: flex; align-items: center; gap: 1rem;">
                                            <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 16px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.25rem; box-shadow: 0 6px 20px rgba(0, 212, 170, 0.25);">
                                                ${i}
                                            </div>
                                            <div>
                                                <h4 style="color: #ffffff; margin: 0; font-size: 1.2rem; font-weight: 700;">${i}. Yorum Bilgileri</h4>
                                                <span style="color: #a0a0a0; font-size: 0.9rem; display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
                                                    <i class="fas fa-comment" style="color: #00d4aa;"></i>
                                                    ${i}/${commentCount} - Yorum Detayı
                                                </span>
                                            </div>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                                            ${hasAnyInfo ? 
                                                `<div style="background: linear-gradient(135deg, rgba(40, 167, 69, 0.15), rgba(40, 167, 69, 0.25)); border: 2px solid rgba(40, 167, 69, 0.4); border-radius: 25px; padding: 0.5rem 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                                    <div style="width: 10px; height: 10px; background: #28a745; border-radius: 50%; animation: pulse 2s infinite;"></div>
                                                    <span style="color: #28a745; font-size: 0.8rem; font-weight: 700; text-transform: uppercase;">✓ Kaydedildi</span>
                                                </div>` : 
                                                `<div style="background: linear-gradient(135deg, rgba(255, 193, 7, 0.15), rgba(255, 193, 7, 0.25)); border: 2px solid rgba(255, 193, 7, 0.4); border-radius: 25px; padding: 0.5rem 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                                    <div style="width: 10px; height: 10px; background: #ffc107; border-radius: 50%; animation: pulse 2s infinite;"></div>
                                                    <span style="color: #ffc107; font-size: 0.8rem; font-weight: 700; text-transform: uppercase;">⏳ Bekliyor</span>
                                                </div>`
                                            }
                                        </div>
                                    </div>

                                    <!-- Form Fields -->
                                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                                        <div style="position: relative;">
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-receipt" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Order No</span>
                                                    <span style="color: #dc3545; font-size: 0.9rem; font-weight: 700;">*</span>
                                                </div>
                                                <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Müşteriye gösterilecek sipariş numarası</small>
                                            </label>
                                            <input type="text" id="manualOrderNumber_${order.id}_${i}" value="${currentOrderNumber}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid ${currentOrderNumber ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'}; border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: ${currentOrderNumber ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'};" placeholder="örn: TR123456789" oninput="this.style.borderColor = this.value.trim() ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'; markFormChanged();">
                                        </div>

                                        <div style="position: relative;">
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-truck" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Takip No</span>
                                                </div>
                                                <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Kargo şirketi takip numarası</small>
                                            </label>
                                            <input type="text" id="manualTrackingNumber_${order.id}_${i}" value="${currentTrackingNumber}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid ${currentTrackingNumber ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'}; border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: ${currentTrackingNumber ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'};" placeholder="örn: 1234567890123" oninput="this.style.borderColor = this.value.trim() ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'; markFormChanged();">
                                        </div>
                                    </div>

                                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 1.5rem;">
                                        <div>
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-shipping-fast" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Durumu</span>
                                                </div>
                                            </label>
                                            <select id="manualShippingStatus_${order.id}_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;" onchange="this.style.borderColor = '#ffc107'; this.style.boxShadow = '0 0 0 3px rgba(255, 193, 7, 0.1)'; markFormChanged();">
                                                <option value="not_shipped" ${currentShippingStatus === 'not_shipped' ? 'selected' : ''} style="background: #252640; color: #ffffff;">🔸 Henüz Kargoya Verilmedi</option>
                                                <option value="preparing" ${currentShippingStatus === 'preparing' ? 'selected' : ''} style="background: #252640; color: #ffffff;">📦 Hazırlanıyor</option>
                                                <option value="shipped" ${currentShippingStatus === 'shipped' ? 'selected' : ''} style="background: #252640; color: #ffffff;">🚚 Kargoya Verildi</option>
                                                <option value="in_transit" ${currentShippingStatus === 'in_transit' ? 'selected' : ''} style="background: #252640; color: #ffffff;">🛣️ Dağıtımda</option>
                                                <option value="delivered" ${currentShippingStatus === 'delivered' ? 'selected' : ''} style="background: #252640; color: #ffffff;">✅ Teslim Edildi</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-sticky-note" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Notları</span>
                                                    <span style="color: #a0a0a0; font-size: 0.8rem; opacity: 0.7; font-weight: 400;">(Opsiyonel)</span>
                                                </div>
                                            </label>
                                            <textarea id="manualShippingNotes_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; min-height: 120px; resize: vertical; font-family: inherit; transition: all 0.3s ease; line-height: 1.5;" placeholder="Kargo ile ilgili notlar...">${currentShippingNotes}</textarea>
                                        </div>
                                    </div>

                                    <!-- Progress Indicator -->
                                    <div style="margin-top: 1.5rem; padding-top: 1.25rem; border-top: 2px solid rgba(255, 255, 255, 0.1);">
                                        <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.9rem;">
                                            <div style="display: flex; align-items: center; gap: 0.75rem;">
                                                <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 6px; display: flex; align-items: center; justify-content: center;">
                                                    <i class="fas fa-info-circle" style="color: white; font-size: 0.75rem;"></i>
                                                </div>
                                                <span style="color: #ffffff; font-weight: 600;">Bu bilgiler müşteriye e-posta ile gönderilecek</span>
                                            </div>
                                            <div style="background: rgba(51, 51, 68, 0.3); padding: 0.5rem 1rem; border-radius: 20px; border: 1px solid rgba(51, 51, 68, 0.5);">
                                                <span style="color: #a0a0a0; font-size: 0.8rem; font-weight: 500;">
                                                    <i class="fas fa-clock" style="margin-right: 0.25rem;"></i>
                                                    Son güncelleme: ${new Date().toLocaleTimeString('tr-TR', {hour: '2-digit', minute: '2-digit'})}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                `;
                            }

                            return manualInfoHTML;
                        })()}

                        <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 6px; padding: 0.75rem; margin-top: 1rem;">
                            <div style="display: flex; align-items: center; gap: 0.5rem; color: var(--primary-color);">
                                <i class="fas fa-info-circle"></i>
                                <small style="color: var(--text-secondary); opacity: 0.7;">Müşteri her yorum için ayrı Order No ve Kargo Takip numarası görecektir</small>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                        <button id="saveManualInfo" data-order-id="${order.id}" class="btn btn-success" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-save"></i> Bilgileri Kaydet
                        </button>
                        ${order.status === 'pending' ? `
                        <button id="processOrder" data-order-id="${order.id}" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-play"></i> Başlat
                        </button>
                        ` : ''}
                        ${order.status === 'processing' ? `
                        <button id="completeOrder" data-order-id="${order.id}" class="btn btn-success" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-check"></i> Tamamla
                        </button>
                        ` : ''}
                        ${order.status === 'completed' ? `
                        <span style="color: #28a745; font-weight: 600; padding: 0.75rem 1rem; background: rgba(40, 167, 69, 0.1); border-radius: 8px;">
                            <i class="fas fa-check-circle"></i> Tamamlandı
                        </span>
                        ` : ''}
                        <button id="closeModal" class="btn btn-outline">Kapat</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Modal butonlarına event listener ekle
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        // Bilgileri Kaydet butonu
        const saveBtn = modal.querySelector('#saveManualInfo');
        if (saveBtn) {
            saveBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                saveManualOrderInfo(orderId);
            });
        }

        // İşleme Al butonu
        const processBtn = modal.querySelector('#processOrder');
        if (processBtn) {
            processBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                updateOrderStatus(orderId, 'processing');
            });
        }

        // Tamamla butonu
        const completeBtn = modal.querySelector('#completeOrder');
        if (completeBtn) {
            completeBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                updateOrderStatus(orderId, 'completed');
            });
        }

        // Kapat butonu
        const closeBtn = modal.querySelector('#closeModal');
        if (closeBtn) {
            closeBtn.addEventListener('click', function(e) {
                e.preventDefault();
                closeOrderDetailsModal();
            });
        }
    }
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function updateUserCount(count) {
    const userCountElement = document.getElementById('admin-total-users');
    if (userCountElement) {
        userCountElement.textContent = count;
    }
}

function showAddUserModal() {
    alert('Kullanıcı ekleme özelliği yakında aktif olacak!');
}

async function editUser(userId) {
    try {
        // Fetch user details from API
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Kullanıcı verileri alınamadı');
        }

        const data = await response.json();
        const users = data.users || [];

        // Find user by ID
        const user = users.find(u => 
            String(u.id) === String(userId) || 
            u.email === userId
        );

        if (!user) {
            showAlert('Kullanıcı bulunamadı!', 'error');
            return;
        }

        // Show edit user modal
        showEditUserModal(user);

    } catch (error) {
        console.error('❌ Kullanıcı düzenleme hatası:', error);
        showAlert('Kullanıcı bilgileri yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

function showEditUserModal(user) {
    const modalHTML = `
        <div class="edit-user-modal-overlay" id="editUserModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="edit-user-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                    <h3 style="color: var(--text-primary); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-user-edit"></i> Kullanıcı Düzenle
                    </h3>
                    <button onclick="closeEditUserModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <form id="editUserForm" class="modal-body" style="padding: 2rem;">
                    <div class="user-profile-section" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                        <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.5rem;">
                            ${(user.first_name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h4 style="color: var(--text-primary); margin: 0;">Kullanıcı ID: ${user.id}</h4>
                            <p style="color: var(--text-secondary); margin: 0.25rem 0 0 0;">Kayıt: ${user.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : 'Bilinmiyor'}</p>
                        </div>
                    </div>

                    <div class="form-grid" style="display: grid; gap: 1.5rem;">
                        <div class="form-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-user"></i> Kişisel Bilgiler
                            </h4>
                            <div style="display: grid; gap: 1rem;">
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Ad</label>
                                    <input type="text" id="editFirstName" value="${user.first_name || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Adı girin">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Soyad</label>
                                    <input type="text" id="editLastName" value="${user.last_name || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Soyadı girin">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">E-posta</label>
                                    <input type="email" id="editEmail" value="${user.email || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="E-posta adresi">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Telefon</label>
                                    <input type="tel" id="editPhone" value="${user.phone || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Telefon numarası">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-crown"></i> Hesap Ayarları
                            </h4>
                            <div style="display: grid; gap: 1rem;">
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Plan</label>
                                    <select id="editPlan" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;">
                                        <option value="Basic" ${user.plan === 'Basic' ? 'selected' : ''}>Basic</option>
                                        <option value="Pro" ${user.plan === 'Pro' ? 'selected' : ''}>Pro</option>
                                        <option value="Premium" ${user.plan === 'Premium' ? 'selected' : ''}>Premium</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Durum</label>
                                    <select id="editStatus" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;">
                                        <option value="active" ${user.status === 'active' ? 'selected' : ''}>Aktif</option>
                                        <option value="pending" ${user.status === 'pending' ? 'selected' : ''}>Onay Bekliyor</option>
                                        <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Pasif</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <input type="hidden" id="editUserId" value="${user.id}">
                </form>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color); display: flex; gap: 1rem; justify-content: flex-end;">
                    <button type="button" onclick="saveUserChanges()" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-save"></i> Değişiklikleri Kaydet
                    </button>
                    <button type="button" onclick="closeEditUserModal()" class="btn btn-outline">İptal</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Manuel sipariş bilgilerini kaydetme fonksiyonu
async function saveManualOrderInfo(orderId) {
    console.log(`💾 Manuel bilgiler kaydediliyor - Sipariş ID: ${orderId}`);

    // Önce siparişteki yorum sayısını al
    try {
        const response = await fetch('/api/admin/orders');
        const data = await response.json();
        const order = data.orders.find(o => String(o.id) === String(orderId));
        const commentCount = order?.comment_count || 0;

        if (commentCount === 0) {
            showAlert('Bu siparişte yorum bulunamadı!', 'error');
            return;
        }

        // Her yorum için bilgileri topla - sadece dolu alanları al
        const commentDetails = [];
        let hasAnyInfo = false;

        for (let i = 1; i <= commentCount; i++) {
            const orderNumberEl = document.getElementById(`manualOrderNumber_${orderId}_${i}`);
            const trackingNumberEl = document.getElementById(`manualTrackingNumber_${orderId}_${i}`);
            const shippingStatusEl = document.getElementById(`manualShippingStatus_${orderId}_${i}`);
            const shippingNotesEl = document.getElementById(`manualShippingNotes_${orderId}_${i}`);

            const orderNumber = orderNumberEl?.value?.trim() || '';
            const trackingNumber = trackingNumberEl?.value?.trim() || '';
            const shippingStatus = shippingStatusEl?.value || 'not_shipped';
            const shippingNotes = shippingNotesEl?.value?.trim() || '';

            console.log(`📝 ${i}. yorum verileri:`, {
                orderNumber,
                trackingNumber,
                shippingStatus,
                shippingNotes
            });

            // Sadece en az bir bilgi girilmişse ekle
            if (orderNumber || trackingNumber || shippingNotes) {
                hasAnyInfo = true;
                commentDetails.push({
                    commentIndex: i,
                    orderNumber: orderNumber || null,
                    trackingNumber: trackingNumber || null,
                    shippingStatus: shippingStatus,
                    shippingNotes: shippingNotes || null
                });
            }
        }

        if (!hasAnyInfo) {
            showAlert('En az bir yorum için bilgi girilmelidir!', 'error');
            return;
        }

        console.log(`📝 Kaydedilecek yorum sayısı: ${commentDetails.length}/${commentCount}`);

        const saveBtn = document.querySelector('#saveManualInfo');
        const originalText = saveBtn.innerHTML;

        // Show loading state
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
        saveBtn.disabled = true;

        try {
            // Backend API'ye manuel bilgileri gönder
            const apiResponse = await fetch('/api/admin/orders/manual-info-multiple', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    orderId,
                    commentDetails
                })
            });

            if (apiResponse.ok) {
                const result = await apiResponse.json();
                console.log('✅ API yanıtı:', result);

                showAlert(`📝 ${commentDetails.length} yorum için bilgiler başarıyla kaydedildi!`, 'success');

                // Orders listesini güncelle - sadece gerekirse
                await loadOrdersData();

                // Modal'ı kapat
                setTimeout(() => {
                    closeOrderDetailsModal();
                }, 1500);

                // Dashboard senkronizasyonu
                localStorage.setItem('admin-order-update', JSON.stringify({
                    action: 'manual-info-updated',
                    orderId: orderId,
                    commentDetails: commentDetails,
                    timestamp: Date.now()
                }));

            } else {
                const errorData = await apiResponse.json();
                throw new Error(errorData.error || 'API hatası');
            }

        } catch (apiError) {
            console.error('❌ API hatası:', apiError);

            // Fallback: localStorage güncelle
            const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            const orderIndex = orders.findIndex(o => String(o.id) === String(orderId));

            if (orderIndex !== -1) {
                // Manuel bilgileri orders objesine comment_details olarak kaydet
                orders[orderIndex].comment_details = commentDetails;
                orders[orderIndex].updated_at = new Date().toISOString();

                localStorage.setItem('userOrders', JSON.stringify(orders));
                console.log('✅ Fallback: localStorage güncellendi');

                showAlert(`📝 ${commentDetails.length} yorum için bilgiler kaydedildi! (Local)`, 'success');

                await loadOrdersData();

                setTimeout(() => {
                    closeOrderDetailsModal();
                }, 1500);
            }
        }

        // Reset button state
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;

    } catch (error) {
        console.error('❌ Genel hata:', error);
        showAlert('Bilgiler kaydedilirken bir hata oluştu: ' + error.message, 'error');

        // Reset button
        const saveBtn = document.querySelector('#saveManualInfo');
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Bilgileri Kaydet';
            saveBtn.disabled = false;
        }
    }
}

function respondToChat(chatId) {
    console.log('💬 Chat yanıtı:', chatId);
    showAlert('Chat özelliği geliştirme aşamasında!', 'info');
}

function viewTicket(ticketId) {
    console.log('🎫 Ticket görüntüleme:', ticketId);
    showAlert('Ticket detayları özelliği geliştirme aşamasında!', 'info');
}

async function viewTicketDetails(ticketId) {
    console.log('🔍 Ticket detayları görüntüleniyor:', ticketId);

    try {
        // Ticket'ı bul
        let tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        let ticket = tickets.find(t => t.id === ticketId);

        if (!ticket) {
            // API'den dene
            try {
                const response = await fetch(`/api/support/tickets/${ticketId}`);
                if (response.ok) {
                    const data = await response.json();
                    ticket = data.ticket;
                }
            } catch (apiError) {
                console.log('API ticket bulunamadı');
            }
        }

        if (!ticket) {
            showAlert('Ticket bulunamadı!', 'error');
            return;
        }

        showTicketDetailsModal(ticket);

    } catch (error) {
        console.error('Ticket detayları yükleme hatası:', error);
        showAlert('Ticket detayları yüklenirken hata oluştu', 'error');
    }
}

function showTicketDetailsModal(ticket) {
    const createdDate = new Date(ticket.created_at || ticket.createdAt).toLocaleDateString('tr-TR');
    const statusText = ticket.status === 'open' ? 'Açık' : 
                      ticket.status === 'in_progress' ? 'İncelemede' : 
                      ticket.status === 'resolved' ? 'Çözüldü' : 'Kapalı';
    const statusClass = ticket.status === 'open' ? 'open' : 
                       ticket.status === 'resolved' ? 'resolved' : 'closed';

    const priorityText = {
        'low': 'Düşük',
        'medium': 'Orta', 
        'high': 'Yüksek',
        'urgent': 'Acil'
    }[ticket.priority] || 'Orta';

    const categoryText = {
        'teknik': 'Teknik Sorun',
        'siparis': 'Sipariş İşlemleri',
        'odeme': 'Ödeme Sorunları',
        'hesap': 'Hesap Yönetimi',
        'genel': 'Genel Bilgi',
        'diger': 'Diğer'
    }[ticket.category] || ticket.category;

    const modalHTML = `
        <div class="ticket-details-modal-overlay" id="ticketDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="ticket-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 700px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-ticket-alt"></i> Ticket Detayları
                    </h3>
                    <button onclick="closeTicketDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="ticket-info-grid" style="display: grid; gap: 1.5rem;">
                        <div class="ticket-header-section" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                                <div>
                                    <h4 style="color: #ffffff; margin: 0 0 0.5rem 0;">Ticket #${ticket.id}</h4>
                                    <h2 style="color: #00d4aa; margin: 0; font-size: 1.25rem;">${ticket.subject}</h2>
                                </div>
                                <span class="ticket-status ${statusClass}" style="padding: 0.5rem 1rem; border-radius: 20px; font-weight: 600; ${statusClass === 'open' ? 'background: rgba(40, 167, 69, 0.2); color: #28a745;' : statusClass === 'resolved' ? 'background: rgba(0, 212, 170, 0.2); color: #00d4aa;' : 'background: rgba(108, 117, 125, 0.2); color: #6c757d;'}">${statusText}</span>
                            </div>

                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; font-size: 0.9rem;">
                                <div>
                                    <strong style="color: #a0a0a0;">Kategori:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${categoryText}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Öncelik:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${priorityText}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Tarih:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${createdDate}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Kullanıcı:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${ticket.user_name || 'Kullanıcı'}</div>
                                    <div style="color: #a0a0a0; font-size: 0.8rem;">${ticket.user_email || ''}</div>
                                </div>
                            </div>
                        </div>

                        <div class="ticket-message-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem;">Kullanıcı Mesajı</h4>
                            <div style="background: rgba(51, 51, 68, 0.3); padding: 1.5rem; border-radius: 8px; border-left: 4px solid #00d4aa;">
                                <p style="color: #ffffff; line-height: 1.6; margin: 0; white-space: pre-wrap;">${ticket.message}</p>
                            </div>
                        </div>

                        <div class="admin-response-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem;">Admin Yanıtı</h4>
                            <div style="background: rgba(51, 51, 68, 0.2); border-radius: 8px; padding: 1rem;">
                                <textarea id="adminResponse_${ticket.id}" style="width: 100%; min-height: 150px; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; padding: 1rem; resize: vertical;" placeholder="Kullanıcıya yanıtınızı yazın...">${ticket.admin_response || ''}</textarea>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4); display: flex; gap: 1rem; justify-content: flex-end;">
                    ${ticket.status === 'open' ? `
                        <button onclick="updateTicketStatus('${ticket.id}', 'in_progress')" class="btn btn-outline">
                            <i class="fas fa-clock"></i> İncelemede İşaretle
                        </button>
                        <button onclick="sendTicketResponse('${ticket.id}')" class="btn btn-primary">
                            <i class="fas fa-reply"></i> Yanıtla ve Çöz
                        </button>
                    ` : `
                        <button onclick="updateTicketStatus('${ticket.id}', 'open')" class="btn btn-outline">
                            <i class="fas fa-undo"></i> Tekrar Aç
                        </button>
                    `}
                    <button onclick="closeTicketDetailsModal()" class="btn btn-outline">Kapat</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeTicketDetailsModal() {
    const modal = document.getElementById('ticketDetailsModal');
    if (modal) {
        modal.remove();
    }
}

async function sendTicketResponse(ticketId) {
    const responseText = document.getElementById(`adminResponse_${ticketId}`).value.trim();

    if (!responseText) {
        showAlert('Lütfen yanıt mesajı yazın!', 'error');
        return;
    }

    try {
        // API'ye yanıt gönder
        const response = await fetch('/api/support/tickets/respond', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ticketId: ticketId,
                response: responseText,
                status: 'resolved'
            })
        });

        let success = false;

        if (response.ok) {
            success = true;
        } else {
            // Fallback: localStorage güncelle
            const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex !== -1) {
                tickets[ticketIndex].admin_response = responseText;
                tickets[ticketIndex].status = 'resolved';
                tickets[ticketIndex].resolved_at = new Date().toISOString();
                localStorage.setItem('supportTickets', JSON.stringify(tickets));
                success = true;
            }
        }

        if (success) {
            showAlert('✅ Yanıt başarıyla gönderildi ve ticket çözüldü!', 'success');
            closeTicketDetailsModal();
            await loadTicketsData(); // Refresh ticket list
        } else {
            throw new Error('Yanıt gönderilemedi');
        }

    } catch (error) {
        console.error('Ticket yanıt hatası:', error);
        showAlert('Yanıt gönderilirken hata oluştu: ' + error.message, 'error');
    }
}

async function updateTicketStatus(ticketId, newStatus) {
    try {
        // API güncelle
        const response = await fetch('/api/support/tickets/status', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ticketId: ticketId,
                status: newStatus
            })
        });

        let success = false;

        if (response.ok) {
            success = true;
        } else {
            // Fallback: localStorage güncelle
            const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex !== -1) {
                tickets[ticketIndex].status = newStatus;
                localStorage.setItem('supportTickets', JSON.stringify(tickets));
                success = true;
            }
        }

        if (success) {
            const statusText = newStatus === 'open' ? 'açık' : 
                              newStatus === 'in_progress' ? 'incelemede' : 'çözülmüş';
            showAlert(`✅ Ticket durumu ${statusText} olarak güncellendi!`, 'success');
            closeTicketDetailsModal();
            await loadTicketsData(); // Refresh ticket list
        } else {
            throw new Error('Durum güncellenemedi');
        }

    } catch (error) {
        console.error('Ticket durum güncelleme hatası:', error);
        showAlert('Durum güncellenirken hata oluştu: ' + error.message, 'error');
    }
}

function respondToTicket(ticketId) {
    console.log('🎫 Ticket yanıtı:', ticketId);
    viewTicketDetails(ticketId);
}

async function resolveTicket(ticketId) {
    if (confirm('Bu ticket\'ı çözülmüş olarak işaretlemek istediğinizden emin misiniz?')) {
        await updateTicketStatus(ticketId, 'resolved');
    }
}

// Session timeout check (24 hours)
setInterval(() => {
    const loginTime = localStorage.getItem('admin-login-time');
    const isLoggedIn = localStorage.getItem('admin-logged-in');

    if (loginTime && isLoggedIn === 'true') {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const loginDate = new Date(loginTime);

        if (loginDate < twentyFourHoursAgo) {
            console.log('⏰ Session timeout!');
            showAlert('Oturumunuz güvenlik nedeniyle sonlandırıldı. Lütfen tekrar giriş yapın.', 'error');
            setTimeout(() => {
                adminLogout();
            }, 2000);
        }
    }
}, 60000); // Check every minute

// Initialize when document is ready
// Form değişiklik işaretleme
function markFormChanged() {
    formChanged = true;
    console.log('📝 Form değişikliği tespit edildi');

    // Save butonunu vurgula
    const saveBtn = document.querySelector('#saveManualInfo');
    if (saveBtn && !saveBtn.disabled) {
        saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Değişiklikleri Kaydet (*)';
    }
}

// Admin debug ve test fonksiyonları
function toggleAdminDebug() {
    const currentMode = localStorage.getItem('admin-debug') === 'true';
    localStorage.setItem('admin-debug', !currentMode);
    console.log(`🧪 Admin debug modu: ${!currentMode ? 'AÇIK' : 'KAPALI'}`);
    location.reload();
}

function testAdminSync() {
    console.log('🧪 Admin senkronizasyon testi başlatılıyor...');

    // Test progress güncellemesi
    const testOrderId = 'test_' + Date.now();
    const testProgress = Math.floor(Math.random() * 100);

    // Dashboard'a progress güncellemesi gönder
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        orderId: testOrderId,
        progress: testProgress,
        status: 'processing',
        timestamp: Date.now()
    }));

    console.log(`✅ Test progress güncellemesi gönderildi: Sipariş ${testOrderId} - %${testProgress}`);

    // Test bildirimi
    addAdminNotification('order', `🧪 Test: Sipariş ${testOrderId} %${testProgress} tamamlandı`, testOrderId);
}

function getSyncStats() {
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const adminCache = JSON.parse(localStorage.getItem('admin-orders-cache') || '[]');

    const stats = {
        userOrders: orders.length,
        adminOrders: adminOrders.length,
        adminCache: adminCache.length,
        notifications: adminNotifications.length,
        lastSync: localStorage.getItem('last-admin-sync') || 'Henüz yok'
    };

    console.log('📊 Senkronizasyon İstatistikleri:', stats);
    return stats;
}

// Global erişim için
window.toggleAdminDebug = toggleAdminDebug;
window.testAdminSync = testAdminSync;
window.getSyncStats = getSyncStats;

console.log('📋 Admin panel JavaScript yüklendi');

// Migrate existing orders from localStorage to database
function migrateExistingOrders() {
    console.log('📦 Geçmiş siparişler migrate ediliyor...');

    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // Siparişleri birleştir ve deduplicate et
    const allOrders = [...adminOrders, ...userOrders];
    const uniqueOrders = allOrders.filter((order, index, self) => 
        index === self.findIndex(o => (o.id || o.timestamp) === (order.id || order.timestamp))
    );

    if (uniqueOrders.length > 0) {
        console.log(`📦 ${uniqueOrders.length} adet sipariş migrate edilecek`);

        // Backend API'ye migrate et
        fetch('/api/orders/migrate-existing', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orders: uniqueOrders
            })
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Migration failed');
        })
        .then(result => {
            console.log('✅ Siparişler migrate edildi:', result);
            localStorage.setItem('migration-completed', 'true');
        })
        .catch(error => {
            console.error('❌ Migration hatası:', error);
        });
    } else {
        console.log('📦 Migrate edilecek sipariş bulunamadı');
    }
}

// Function to view order details
async function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    try {
        // API'den sipariş detaylarını al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('Sipariş verileri alınamadı');
        }

        const data = await response.json();
        const orders = data.orders || [];

        // Sipariş ID'sine göre bul
        const order = orders.find(o => 
            String(o.id) === String(orderId) || 
            o.id === parseInt(orderId)
        );

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş detayları modalını göster
        showOrderDetailsModal(order);

    } catch (error) {
        console.error('❌ Sipariş detayları yüklenirken hata:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu: ' + error.message, 'error');
    }
}
<replit_final_file>// Live support data load fonksiyonu ekle
function loadLiveSupportData() {
    console.log('💬 Canlı destek ayarları yükleniyor...');

    // Mevcut ayarları yükle
    const settings = JSON.parse(localStorage.getItem('live-support-settings') || '{}');
    const isEnabled = settings.enabled || false;
    const onlineMessage = settings.onlineMessage || 'Şu anda çevrimiçiyiz! Size nasıl yardımcı olabiliriz?';
    const offlineMessage = settings.offlineMessage || 'Canlı destek şu anda çevrimdışı. Lütfen destek talebi oluşturun.';

    // Form elementlerini doldur
    const enabledCheckbox = document.getElementById('liveSupportEnabled');
    const onlineMessageInput = document.getElementById('liveSupportMessage');
    const offlineMessageInput = document.getElementById('liveSupportOfflineMessage');
    const statusIndicator = document.getElementById('liveSupportStatusIndicator');
    const supportSettings = document.getElementById('supportSettings');
    const preview = document.getElementById('liveSupportPreview');

    if (enabledCheckbox) {
        enabledCheckbox.checked = isEnabled;
        enabledCheckbox.addEventListener('change', function() {
            updateLiveSupportStatus(this.checked);
        });
    }

    if (onlineMessageInput) {
        onlineMessageInput.value = onlineMessage;
    }

    if (offlineMessageInput) {
        offlineMessageInput.value = offlineMessage;
    }

    // İlk durumu ayarla
    updateLiveSupportStatus(isEnabled);

    // Input değişikliklerini dinle
    if (onlineMessageInput) {
        onlineMessageInput.addEventListener('input', saveLiveSupportSettings);
    }
    if (offlineMessageInput) {
        offlineMessageInput.addEventListener('input', saveLiveSupportSettings);
    }

    console.log('✅ Canlı destek ayarları yüklendi:', { isEnabled, onlineMessage, offlineMessage });
}

function updateLiveSupportStatus(isEnabled) {
    const statusIndicator = document.getElementById('liveSupportStatusIndicator');
    const supportSettings = document.getElementById('supportSettings');
    const preview = document.getElementById('liveSupportPreview');

    if (statusIndicator) {
        const statusDot = statusIndicator.querySelector('.status-dot');
        const statusText = statusIndicator.querySelector('.status-text');

        if (isEnabled) {
            statusDot.className = 'status-dot online';
            statusText.textContent = 'Aktif';
        } else {
            statusDot.className = 'status-dot offline';
            statusText.textContent = 'Pasif';
        }
    }

    if (supportSettings) {
        supportSettings.style.display = isEnabled ? 'block' : 'none';
    }

    if (preview) {
        const chatButton = preview.querySelector('.preview-chat-button');
        const note = preview.querySelector('.preview-note');

        if (isEnabled) {
            chatButton.className = 'preview-chat-button active';
            chatButton.innerHTML = '<i class="fas fa-comments"></i><span>Canlı Destek (AKTİF)</span>';
            note.textContent = 'Canlı destek dashboard\'da görünür ve aktif';
        } else {
            chatButton.className = 'preview-chat-button disabled';
            chatButton.innerHTML = '<i class="fas fa-comments"></i><span>Canlı Destek (GİZLİ)</span>';
            note.textContent = 'Canlı destek şu anda dashboard\'da görünmüyor';
        }
    }

    // Ayarları kaydet
    saveLiveSupportSettings();

    // Dashboard'a bildir
    notifyDashboardLiveSupportChange(isEnabled);
}

function saveLiveSupportSettings() {
    const enabledCheckbox = document.getElementById('liveSupportEnabled');
    const onlineMessageInput = document.getElementById('liveSupportMessage');
    const offlineMessageInput = document.getElementById('liveSupportOfflineMessage');

    const settings = {
        enabled: enabledCheckbox ? enabledCheckbox.checked : false,
        onlineMessage: onlineMessageInput ? onlineMessageInput.value : '',
        offlineMessage: offlineMessageInput ? offlineMessageInput.value : '',
        lastUpdated: new Date().toISOString()
    };

    localStorage.setItem('live-support-settings', JSON.stringify(settings));

    // Dashboard'a real-time bildir
    notifyDashboardLiveSupportChange(settings.enabled);

    console.log('💾 Canlı destek ayarları kaydedildi:', settings);
}

function notifyDashboardLiveSupportChange(isEnabled) {
    // Dashboard için event trigger et
    const eventData = {
        enabled: isEnabled,
        timestamp: Date.now()
    };

    // Storage event ile dashboard'a bildir
    localStorage.setItem('live-support-status-change', JSON.stringify(eventData));

    // Custom event dispatch et
    window.dispatchEvent(new CustomEvent('liveSupportSettingsUpdated', { 
        detail: eventData 
    }));

    console.log('📡 Dashboard\'a canlı destek durumu bildirildi:', isEnabled);
}

// SEO Data Functions
function loadSeoData() {
    console.log('🔍 SEO verileri yükleniyor...');

    const savedData = localStorage.getItem('admin-seo-data');
    if (savedData) {
        const data = JSON.parse(savedData);

        setValue('meta-title', data.metaTitle || 'Revumesh - E-ticaret Başarısı');
        setValue('meta-description', data.metaDescription || 'Etsy, eBay ve Fiverr\'da satışlarınızı artırın!');
    }
}

// Delivery Data Functions
function loadDeliveryData() {
    console.log('🚚 Teslimat yönetimi verileri yükleniyor...');

    const deliveryOptionsGrid = document.getElementById('deliveryOptionsGrid');
    if (!deliveryOptionsGrid) return;

    // Default delivery options
    const defaultDeliveryOptions = [
        {
            id: 1,
            duration: '24 Saat',
            price: 20,
            description: 'Express teslimat',
            isDefault: false,
            active: true
        },
        {
            id: 2,
            duration: '3 Gün',
            price: 0,
            description: 'Standart teslimat',
            isDefault: true,
            active: true
        }
    ];

    // Load saved delivery options or use defaults
    const savedDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const deliveryOptions = savedDeliveryOptions ? JSON.parse(savedDeliveryOptions) : defaultDeliveryOptions;

    // Save defaults if no saved data
    if (!savedDeliveryOptions) {
        localStorage.setItem('admin-delivery-data', JSON.stringify(defaultDeliveryOptions));
    }

    displayDeliveryOptions(deliveryOptions);
}

// Save Function
function setupSaveFunction() {
    const saveBtn = document.getElementById('save-btn');

    if (saveBtn) {
        console.log('💾 Save fonksiyonu kuruluyor...');

        saveBtn.addEventListener('click', function(e) {
            e.preventDefault();
            saveAdminData();
        });
    }
}

function saveAdminData() {
    const saveBtn = document.getElementById('save-btn');
    if (!saveBtn) return;

    console.log('💾 Veriler kaydediliyor...');

    // Show loading state
    saveBtn.classList.add('loading');
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
    saveBtn.disabled = true;

    // Collect form data
    const adminData = {
        hero: {
            title: getValue('hero-title'),
            description: getValue('hero-description')
        },
        site: {
            title: getValue('site-title'),
            description: getValue('site-description')
        },
        contact: {
            email: getValue('contact-email'),
            phone: getValue('contact-phone')
        },
        seo: {
            metaTitle: getValue('meta-title'),
            metaDescription: getValue('meta-description')
        },
        liveSupport: saveLiveSupportData(),
        lastUpdated: new Date().toISOString()
    };

    // Simulate saving process
    setTimeout(() => {
        try {
            localStorage.setItem('admin-content-data', JSON.stringify(adminData));
            localStorage.setItem('admin-settings-data', JSON.stringify(adminData.contact));
            localStorage.setItem('admin-seo-data', JSON.stringify(adminData.seo));

            // Success state
            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-check"></i> Başarıyla Kaydedildi!';
            saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            saveBtn.disabled = false;

            showAlert('Tüm değişiklikler başarıyla kaydedildi! 🎉', 'success');

            console.log('✅ Veriler başarıyla kaydedildi');

            // Reset button after 3 seconds
            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
            }, 3000);

        } catch (error) {
            console.error('❌ Kaydetme hatası:', error);

            saveBtn.classList.remove('loading');
            saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Hata Oluştu!';
            saveBtn.style.background = 'linear-gradient(135deg, #dc3545, #c82333)';
            saveBtn.disabled = false;

            showAlert('Kaydetme sırasında bir hata oluştu! Lütfen tekrar deneyin.', 'error');

            setTimeout(() => {
                saveBtn.innerHTML = '<i class="fas fa-save"></i> Kaydet';
                saveBtn.style.background = '';
            }, 3000);
        }
    }, 2000);
}

// Shipping status helper functions
function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': '🔸 Henüz Kargoya Verilmedi',
        'preparing': '📦 Hazırlanıyor',
        'shipped': '🚚 Kargoya Verildi',
        'in_transit': '🛣️ Dağıtımda',
        'delivered': '✅ Teslim Edildi'
    };
    return statusMap[status] || '❓ Bilinmiyor';
}

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'not-shipped',
        'preparing': 'preparing',
        'shipped': 'shipped',
        'in_transit': 'in-transit',
        'delivered': 'delivered'
    };
    return classMap[status] || 'unknown';
}

// Utility Functions
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.textContent = value;
    }
}

function getValue(id) {
    const element = document.getElementById(id);
    if (element) {
        return element.value || '';
    }
    return '';
}

function setValue(id, value) {
    const element = document.getElementById(id);
    if (element && value !== undefined && value !== null) {
        element.value = value;
    }
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Beklemede',
        'processing': 'İşlemde',
        'completed': 'Tamamlandı',
        'cancelled': 'İptal Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getStatusClass(status) {
    const classMap = {
        'pending': 'pending',
        'processing': 'processing',
        'completed': 'completed',
        'cancelled': 'cancelled'
    };
    return classMap[status] || 'pending';
}

function getPlatformIcon(platform) {
    const iconMap = {
        'etsy': 'fas fa-shopping-bag',
        'ebay': 'fas fa-gavel',
        'fiverr': 'fas fa-briefcase'
    };
    return iconMap[platform] || 'fas fa-shopping-cart';
}

function formatOrderDate(dateString) {
    if (!dateString) return 'Bilinmiyor';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showAlert(message, type = 'success') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());

    // Create new alert
    const alert = document.createElement('div');
    alert.className = `alert ${type}`;

    const icon = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-triangle';
    alert.innerHTML = `<i class="${icon}"></i> ${message}`;

    // Add to content area
    const contentArea = document.querySelector('.dashboard-content');
    if (contentArea) {
        contentArea.insertBefore(alert, contentArea.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);

        console.log(`📢 Alert gösterildi: ${type} - ${message}`);
    }
}

// Action Functions
async function viewUserDetails(userId) {
    try {
        // Fetch user details from API
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Kullanıcı verileri alınamadı');
        }

        const data = await response.json();
        const users = data.users || [];

        // Find user by ID (convert both to string for comparison)
        const user = users.find(u => 
            String(u.id) === String(userId) || 
            u.email === userId
        );

        if (!user) {
            showAlert('Kullanıcı bulunamadı!', 'error');
            return;
        }

        // Show user details modal
        showUserDetailsModal(user);

    } catch (error) {
        console.error('❌ Kullanıcı detayları yüklenirken hata:', error);
        showAlert('Kullanıcı detayları yüklenirken hata oluştu: ' + error.message, 'error');
        return;
    }
}

function closeUserDetailsModal() {
    const modal = document.getElementById('userDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function editUser(userId) {
    console.log('✏️ Kullanıcı düzenleme:', userId);

    const modalHTML = `
        <div class="edit-user-modal-overlay" id="editUserModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="edit-user-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 500px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0;">👤 Kullanıcı Düzenle</h3>
                    <button onclick="closeEditUserModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="editUserForm">
                        <div class="form-group">
                            <label>Ad Soyad</label>
                            <input type="text" class="form-control" id="editUserName" placeholder="Kullanıcı adı">
                        </div>
                        <div class="form-group">
                            <label>E-posta</label>
                            <input type="email" class="form-control" id="editUserEmail" placeholder="E-posta adresi">
                        </div>
                        <div class="form-group">
                            <label>Telefon</label>
                            <input type="tel" class="form-control" id="editUserPhone" placeholder="Telefon numarası">
                        </div>
                        <div class="form-group">
                            <label>Plan</label>
                            <select class="form-control" id="editUserPlan">
                                <option value="basic">Basic</option>
                                <option value="pro">Pro</option>
                                <option value="premium">Premium</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Durum</label>
                            <select class="form-control" id="editUserStatus">
                                <option value="active">Aktif</option>
                                <option value="pending">Onay Bekliyor</option>
                                <option value="inactive">Pasif</option>
                            </select>
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem;">
                            <button type="button" class="btn btn-outline" onclick="closeEditUserModal()">İptal</button>
                            <button type="submit" class="btn btn-primary">Kaydet</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('editUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveUserChanges(userId);
    });
}

function closeEditUserModal() {
    const modal = document.getElementById('editUserModal');
    if (modal) {
        modal.remove();
    }
}

function saveUserChanges(userId) {
    console.log('💾 Kullanıcı değişiklikleri kaydediliyor:', userId);
    showAlert('Kullanıcı bilgileri güncellendi!', 'success');
    closeEditUserModal();
    loadUsersData();
}

// Sipariş başlatma özel fonksiyonu
async function startOrderProcessing(orderId) {
    console.log('▶️ Sipariş başlatılıyor:', orderId);

    // Başlat butonunu bulup loading durumu göster
    const startButton = document.querySelector(`[onclick*="startOrderProcessing('${orderId}')"]`);
    if (startButton) {
        startButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Başlatılıyor...';
        startButton.disabled = true;
        startButton.style.opacity = '0.7';
    }

    // Hemen status'u processing olarak güncelle ve progress'i 15% yap
    console.log('🚀 Sipariş durumu processing olarak güncelleniyor...');
    updateOrderStatusLocal(orderId, 'processing', 15);

    // Baş başarı bildirimi göster
    showAlert(`🚀 Sipariş #${orderId} başarıyla başlatıldı! İşleme alınıyor...`, 'success');

    // Admin bildirimi ekle
    addAdminNotification(
        'order', 
        `✅ Sipariş #${orderId} başarıyla başlatıldı ve işleme alındı!`,
        orderId
    );

    // Hemen progress simülasyonu başlat
    console.log('📈 Progress simülasyonu hemen başlatılıyor...');
    startOrderProgressSimulation(orderId);

    // Dashboard'a anında progress güncellemesi gönder
    setTimeout(() => {
        localStorage.setItem('admin-progress-update', JSON.stringify({
            action: 'progress-update',
            orderId: orderId,
            progress: 15,
            status: 'processing',
            timestamp: Date.now()
        }));
    }, 100);

    try {
        // Backend API'ye başlatma isteği gönder (arka planda)
        const response = await fetch('/api/admin/orders/start', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                action: 'start_processing'
            })
        });

        if (response.ok) {
            const result = await response.json();
            console.log('✅ API yanıtı başarılı:', result);
        } else {
            console.log('⚠️ API hatası, local işlem devam ediyor');
        }

    } catch (error) {
        console.error('❌ Sipariş başlatma API hatası:', error);
        console.log('⚠️ Local işlem devam ediyor');
    }

    // UI'yi hemen yenile
    setTimeout(async () => {
        await loadOrdersData();
        console.log('📦 Admin panel sipariş listesi yenilendi');
    }, 300);
}

// Progress simülasyonu başlat
function startOrderProgressSimulation(orderId) {
    console.log(`📈 Sipariş ${orderId} için progress simülasyonu başlatılıyor...`);

    let currentProgress = 15; // Başlangıçta 15% olarak başla

    // İlk güncellemeyi hemen yap
    updateOrderProgressLocal(orderId, currentProgress, 'processing');

    const progressInterval = setInterval(() => {
        if (currentProgress < 100) {
            // Milestone bildirimleri
            const progressMilestone = Math.floor(currentProgress);
            if ([25, 50, 75].includes(progressMilestone)) {
                const milestoneMessages = {
                    25: 'Yorumlar hazırlanıyor',
                    50: 'Yorumlar aktif gönderiliyor', 
                    75: 'Son aşamada'
                };
                addAdminNotification('order', `📊 Sipariş #${orderId}: %${progressMilestone} tamamlandı - ${milestoneMessages[progressMilestone]}`, orderId);
            } else if (progressMilestone >= 100) {
                addAdminNotification('order', `🎉 Sipariş #${orderId}: Tamamlandı! Tüm yorumlar gönderildi`, orderId);
                clearInterval(progressInterval);
                showAlert(`🎉 Sipariş #${orderId} başarıyla tamamlandı!`, 'success');
            }

            // Admin panel UI'yi kontrollü yenile (yanıp sönmeyi önlemek için)
            if (currentSection === 'orders') {
                // Sadece önemli güncellemelerde UI'yi yenile
                const shouldRefreshUI = progressMilestone % 5 === 0 || progressMilestone >= 100;
                if (shouldRefreshUI) {
                    setTimeout(() => {
                        updateSingleOrderProgress(orderId, progressMilestone, 'processing');
                    }, 300);
                }
            }

        } else {
            clearInterval(progressInterval);
        }
    }, 1200 + Math.random() * 800); // 1.2-2.0 saniye arası daha hızlı güncelleme
}

// Progress güncelleme helper fonksiyonu
function updateOrderProgressLocal(orderId, progress, status) {
    // Backend API'ye progress güncellemeyi gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progress,
            status: status
        })
    }).catch(error => {
        console.log('⚠️ API progress güncelleme hatası:', error);
    });

    // Local storage güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    const userOrderIndex = userOrders.findIndex(order => order.id == orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].progress = progress;
        userOrders[userOrderIndex].status = status;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📊 User order ${orderId} progress: ${progress}%`);
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].progress = progress;
        adminOrders[adminOrderIndex].status = status;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📊 Admin order ${orderId} progress: ${progress}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Dashboard'a progress güncellemesi gönder
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    }));

    // Dashboard'a senkronizasyon sinyali gönder
    localStorage.setItem('admin-order-update', JSON.stringify({
        action: 'order-progress',
        orderId: orderId,
        progress: progress,
        status: status,
        timestamp: Date.now()
    }));
}

// Tek bir siparişin ilerlemesini güncellemek için yardımcı fonksiyon
function updateSingleOrderProgress(orderId, progress, status) {
    const orderCard = document.querySelector(`.order-card[data-order-id="${orderId}"]`);
    if (!orderCard) return;

    const statusClass = getStatusClass(status);
    const statusText = getStatusText(status);

    // Progress bar'ı güncelle
    const progressBarFill = orderCard.querySelector('.progress-fill');
    if (progressBarFill) {
        progressBarFill.style.width = `${progress}%`;
        progressBarFill.style.transition = 'width 0.3s ease';
    }

    // Progress metnini güncelle
    const progressTextElement = orderCard.querySelector('.order-progress .progress-info span:last-child');
    if (progressTextElement) {
        progressTextElement.textContent = `${progress}%`;
    }

    // Durum etiketini güncelle
    const statusBadge = orderCard.querySelector('.order-status');
    if (statusBadge) {
        statusBadge.textContent = statusText;
        statusBadge.className = `order-status ${statusClass}`; // Update classes
    }

    // İlerleme metnini güncelle
    const progressStatusText = orderCard.querySelector('.order-progress > div:last-child');
    if (progressStatusText) {
        progressStatusText.textContent = 
            (progress >= 100 ? '🎉 Sipariş tamamlandı!' :
             progress >= 75 ? '🔄 Son aşamada...' :
             progress >= 50 ? '⚡ Hızla ilerliyor...' :
             progress >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...');
    }

    console.log(`🎨 Sipariş ${orderId} UI güncellendi: progress=${progress}%, status=${status}`);
}

async function updateOrderStatus(orderId, newStatus) {
    console.log('🔄 Sipariş durumu güncelleniyor:', orderId, '->', newStatus);

    try {
        // Backend API'ye gönder
        const response = await fetch('/api/admin/orders/status', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orderId: orderId,
                status: newStatus
            })
        });

        if (response.ok) {
            showAlert(`Sipariş durumu ${getStatusText(newStatus)} olarak güncellendi!`, 'success');

            // Dashboard'a güncelleme bildirimi gönder
            localStorage.setItem('admin-order-update', JSON.stringify({
                action: 'status-updated',
                orderId: orderId,
                newStatus: newStatus,
                timestamp: Date.now()
            }));

        } else {
            // Fallback: Local storage güncelle
            updateOrderStatusLocal(orderId, newStatus);
        }

        // Verileri yenile
        await loadOrdersData();

        // Modal'ı kapat (eğer açıksa)
        const modal = document.getElementById('orderDetailsModal');
        if (modal) {
            closeOrderDetailsModal();
        }

    } catch (error) {
        console.error('❌ Sipariş durum güncelleme hatası:', error);
        // Fallback: Local storage güncelle
        updateOrderStatusLocal(orderId, newStatus);
    }
}

function updateOrderStatusLocal(orderId, newStatus, progress = null) {
    // Progress değerini hesapla
    let progressValue = progress;
    if (progressValue === null) {
        progressValue = newStatus === 'completed' ? 100 : 
                        newStatus === 'processing' ? 15 : 
                        newStatus === 'cancelled' ? 0 : 0;
    }

    console.log(`🔄 Sipariş ${orderId} güncelleniyor: status=${newStatus}, progress=${progressValue}%`);

    // Local storage'dan siparişleri al ve güncelle
    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // User orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const userOrderIndex = userOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (userOrderIndex !== -1) {
        userOrders[userOrderIndex].status = newStatus;
        userOrders[userOrderIndex].progress = progressValue;
        userOrders[userOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('userOrders', JSON.stringify(userOrders));
        console.log(`📦 User order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ User order ${orderId} bulunamadı`);
    }

    // Admin orders'ı güncelle (ID karşılaştırmasını daha esnek yap)
    const adminOrderIndex = adminOrders.findIndex(order => order.id == orderId || order.id === orderId);
    if (adminOrderIndex !== -1) {
        adminOrders[adminOrderIndex].status = newStatus;
        adminOrders[adminOrderIndex].progress = progressValue;
        adminOrders[adminOrderIndex].updated_at = new Date().toISOString();
        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));
        console.log(`📦 Admin order ${orderId} güncellendi: status=${newStatus}, progress=${progressValue}%`);
    } else {
        console.log(`⚠️ Admin order ${orderId} bulunamadı`);
    }

    // Backend API'ye güncelleme gönder
    fetch('/api/admin/orders/progress', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            orderId: orderId,
            progress: progressValue,
            status: newStatus
        })
    }).catch(error => {
        console.log('⚠️ API güncelleme hatası:', error);
    });

    // Dashboard'a hemen güncelleme sinyali gönder
    const updateSignal = {
        action: 'progress-update',
        orderId: orderId,
        progress: progressValue,
        status: newStatus,
        timestamp: Date.now()
    };
    localStorage.setItem('admin-progress-update', JSON.stringify(updateSignal));

    // Hemen UI'yi yenile
    if (currentSection === 'orders') {
        setTimeout(() => {
            loadOrdersData();
        }, 100);
    }

    console.log(`✅ Sipariş ${orderId} başarıyla güncellendi!`);
}

function updateShippingInfo(orderId) {
    console.log('📦 Kargo bilgisi güncelleniyor:', orderId);

    // Sipariş bilgilerini al
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const allOrders = [...adminOrders, ...orders];
    const order = allOrders.find(o => o.id == orderId);

    if (!order) {
        showAlert('Sipariş bulunamadı!', 'error');
        return;
    }

    const commentCount = order.commentCount || order.comment_count || 5;

    const modalHTML = `
        <div class="shipping-modal-overlay" id="shippingModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto;">
            <div class="shipping-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 800px; max-height: 95vh; overflow-y: auto; margin: 20px;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; flex-direction: column;">
                        <h3 style="color: #ffffff; margin: 0;">💬 Yorum Detayları (${commentCount} Yorum)</h3>
                        <p style="color: #a0a0a0; margin: 0.5rem 0 0 0; font-size: 0.9rem;">Bu sipariş için ${commentCount} adet yorum detayı girmeniz gerekiyor.</p>
                    </div>
                    <button onclick="closeShippingModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="commentDetailsForm">
                        <div class="comment-details-container" style="display: grid; gap: 2rem;">
                            ${generateCommentDetailsHTML(commentCount)}
                        </div>
                        <div style="display: flex; gap: 12px; margin-top: 2rem; justify-content: flex-end; padding-top: 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4);">
                            <button type="button" class="btn btn-outline" onclick="closeShippingModal()">İptal</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i>
                                Tüm Detayları Kaydet
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('commentDetailsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveCommentDetails(orderId, commentCount);
    });
}

function generateCommentDetailsHTML(commentCount) {
    let html = '';
    for (let i = 1; i <= commentCount; i++) {
        html += `
            <div class="comment-detail-card" style="background: rgba(51, 51, 68, 0.3); border-radius: 12px; padding: 1.5rem; border: 1px solid rgba(0, 212, 170, 0.2);">
                <h4 style="color: #00d4aa; margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-comment"></i>
                    ${i}. Yorum Detayları
                </h4>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem;">
                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-receipt" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Order No</span>
                                <span style="color: #dc3545; font-size: 0.9rem; font-weight: 700;">*</span>
                            </div>
                            <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Müşteriye gösterilecek sipariş numarası</small>
                        </label>
                        <input type="text" id="orderNumber_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: none;" placeholder="örn: TR123456789" oninput="this.style.borderColor = this.value.trim() ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'; markFormChanged();">
                    </div>

                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-truck" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Takip No</span>
                            </div>
                            <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Kargo şirketi takip numarası</small>
                        </label>
                        <input type="text" id="trackingNumber_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: none;" placeholder="örn: 1234567890123" oninput="this.style.borderColor = this.value.trim() ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'; markFormChanged();">
                    </div>
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-top: 1rem;">
                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-shipping-fast" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Durumu</span>
                            </div>
                        </label>
                        <select id="shippingStatus_${i}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;" onchange="this.style.borderColor = '#ffc107'; this.style.boxShadow = '0 0 0 3px rgba(255, 193, 7, 0.1)'; markFormChanged();">
                            <option value="not_shipped">🔸 Henüz Kargoya Verilmedi</option>
                            <option value="preparing">📦 Hazırlanıyor</option>
                            <option value="shipped" selected>🚚 Kargoya Verildi</option>
                            <option value="in_transit">🛣️ Dağıtımda</option>
                            <option value="delivered">✅ Teslim Edildi</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600; font-size: 0.95rem;">
                            <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                    <i class="fas fa-sticky-note" style="color: white; font-size: 0.8rem;"></i>
                                </div>
                                <span style="color: #ffffff; font-weight: 700;">Kargo Notları</span>
                                <span style="color: #a0a0a0; font-size: 0.8rem; opacity: 0.7; font-weight: 400;">(Opsiyonel)</span>
                            </div>
                        </label>
                        <textarea id="shippingNotes_${i}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; font-size: 1rem; min-height: 120px; resize: vertical; font-family: inherit; transition: all 0.3s ease; line-height: 1.5;" placeholder="Kargo ile ilgili notlar..."></textarea>
                    </div>
                </div>
            </div>
        `;
    }
    return html;
}

function saveCommentDetails(orderId, commentCount) {
    const commentDetails = [];

    // Her yorum için bilgileri topla
    for (let i = 1; i <= commentCount; i++) {
        const orderNumber = document.getElementById(`orderNumber_${i}`).value.trim();
        const trackingNumber = document.getElementById(`trackingNumber_${i}`).value.trim();
        const shippingStatus = document.getElementById(`shippingStatus_${i}`).value;
        const shippingNotes = document.getElementById(`shippingNotes_${i}`).value.trim();

        commentDetails.push({
            commentIndex: i,
            orderNumber: orderNumber || null,
            trackingNumber: trackingNumber || null,
            shippingStatus: shippingStatus,
            shippingNotes: shippingNotes || null
        });
    }

    console.log('📝 Yorum detayları kaydediliyor:', { orderId, commentDetails });

    // API endpoint'e gönder
    fetch('/api/admin/orders/manual-info-multiple', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('trustreviewz_token') || 'admin-token'}`
        },
        body: JSON.stringify({
            orderId: orderId,
            commentDetails: commentDetails
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(data.message, 'success');
            console.log('✅ Yorum detayları başarıyla kaydedildi');

            // Modal'ı kapat
            closeShippingModal();

            // Siparişleri yeniden yükle
            loadOrdersData();
        } else {
            throw new Error(data.error || 'Kaydetme başarısız');
        }
    })
    .catch(error => {
        console.error('❌ Yorum detayları kaydetme hatası:', error);
        showAlert('Yorum detayları kaydedilirken hata oluştu: ' + error.message, 'error');
    });
}

function closeShippingModal() {
    const modal = document.getElementById('shippingModal');
    if (modal) {
        modal.remove();
    }
}

async function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    try {
        // API'den sipariş detaylarını al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('Sipariş verileri alınamadı');
        }

        const data = await response.json();
        const orders = data.orders || [];

        // Sipariş ID'sine göre bul
        const order = orders.find(o => 
            String(o.id) === String(orderId) || 
            o.id === parseInt(orderId)
        );

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş detayları modalını göster
        showOrderDetailsModal(order);

    } catch (error) {
        console.error('❌ Sipariş detayları yüklenirken hata:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

function showOrderDetailsModal(order) {
    // CSS Variables için fallback değerler
    const cssVars = `
        --primary-color: #00d4aa;
        --card-bg: #1a1b2e;
        --border-color: rgba(51, 51, 68, 0.4);
        --text-primary: #ffffff;
        --text-secondary: #a0a0a0;
        --border-radius: 16px;
        --secondary-color: #00b894;
    `;

    const modalHTML = `
        <style>
            :root { ${cssVars} }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
        </style>
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 95%; max-width: 800px; max-height: 95vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 1.5rem 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.75rem; font-size: 1.25rem;">
                        <i class="fas fa-receipt" style="color: #00d4aa;"></i> 
                        Sipariş Detayları
                    </h3>
                    <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: 50%; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(220, 53, 69, 0.1)'; this.style.color='#dc3545';" onmouseout="this.style.background='none'; this.style.color='#a0a0a0';">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-details-grid" style="display: grid; gap: 1.5rem;">
                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-info-circle"></i> Genel Bilgiler
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem; align-items: center;">
                                    <strong style="color: var(--text-secondary);">Sipariş ID:</strong>
                                    <span style="color: var(--text-primary); font-family: monospace;">${order.id}</span>

                                    ${order.manual_order_number ? `
                                    <strong style="color: var(--text-secondary);">Order No:</strong>
                                    <span style="color: var(--primary-color); font-weight: 700; background: rgba(0, 212, 170, 0.1); padding: 0.25rem 0.5rem; border-radius: 4px;">${order.manual_order_number}</span>
                                    ` : ''}

                                    <strong style="color: var(--text-secondary);">Kullanıcı:</strong>
                                    <span style="color: var(--text-primary);">${order.user || 'Bilinmiyor'}</span>

                                    <strong style="color: var(--text-secondary);">Platform:</strong>
                                    <span style="color: var(--text-primary); display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="${getPlatformIcon(order.platform)}"></i>
                                        ${order.platform?.toUpperCase() || 'N/A'}
                                    </span>

                                    <strong style="color: var(--text-secondary);">Durum:</strong>
                                    <span class="status ${getStatusClass(order.status)}">${getStatusText(order.status)}</span>

                                    <strong style="color: var(--text-secondary);">Tarih:</strong>
                                    <span style="color: var(--text-primary);">${formatOrderDate(order.created_at)}</span>
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shopping-cart"></i> Sipariş Detayları
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                    ${order.product_url ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Ürün URL:</strong>
                                        <div style="margin-top: 0.25rem;">
                                            <a href="${order.product_url}" target="_blank" style="color: var(--primary-color); text-decoration: none; word-break: break-all; font-size: 0.9rem;">
                                                ${order.product_url}
                                            </a>
                                        </div>
                                    </div>
                                    ` : ''}

                                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                        <div>
                                            <strong style="color: var(--text-secondary);">Yorum Sayısı:</strong>
                                            <div style="color: var(--text-primary); font-size: 1.1rem; font-weight: 600;">${order.comment_count || 0} yorum</div>
                                        </div>

                                        <div>
                                            <strong style="color: var(--text-secondary);">Rating:</strong>
                                            <div style="color: var(--text-primary); font-size: 1.1rem;">
                                                ${'★'.repeat(order.rating || 0)}${'☆'.repeat(5 - (order.rating || 0))}
                                            </div>
                                        </div>

                                        <div>
                                            <strong style="color: var(--text-secondary);">Tutar:</strong>
                                            <div style="color: var(--primary-color); font-size: 1.2rem; font-weight: 700;">$${order.total_price || 0}</div>
                                        </div>
                                    </div>

                                    ${order.custom_comment ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Özel Yorum:</strong>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                            "${order.custom_comment}"
                                        </div>
                                    </div>
                                    ` : ''}

                                    ${order.keywords ? `
                                    <div>
                                        <strong style="color: var(--text-secondary);">Anahtar Kelimeler:</strong>
                                        <div style="color: var(--text-primary); margin-top: 0.25rem;">${order.keywords}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>

                        <div class="detail-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-chart-line"></i> İlerleme Durumu
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div class="progress-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <span style="color: var(--text-secondary);">İlerleme</span>
                                    <span style="color: var(--text-primary); font-weight: 600;">${order.progress || 0}%</span>
                                </div>
                                <div class="progress-bar" style="width: 100%; height: 12px; background: rgba(51, 51, 68, 0.4); border-radius: 6px; overflow: hidden;">
                                    <div class="progress-fill" style="width: ${order.progress || 0}%; height: 100%; background: linear-gradient(90deg, var(--primary-color), var(--secondary-color)); transition: width 0.3s ease;"></div>
                                </div>
                                <div style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">
                                    ${(order.progress || 0) >= 100 ? '🎉 Sipariş tamamlandı!' :
                                      (order.progress || 0) >= 75 ? '🔄 Son aşamada...' :
                                      (order.progress || 0) >= 50 ? '⚡ Hızla ilerliyor...' :
                                      (order.progress || 0) >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı, işleme alınacak...'}
                                </div>
                            </div>
                        </div>

                        ${order.shipping_tracking_number || order.manual_order_number || order.shipping_notes ? `
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-shipping-fast"></i> Kargo Takip
                            </h4>
                            <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; gap: 0.75rem;">
                                    ${order.manual_order_number ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Order No:</strong>
                                        <div style="color: #00d4aa; font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.manual_order_number}</div>
                                    </div>
                                    ` : ''}
                                    ${order.shipping_tracking_number ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Takip No:</strong>
                                        <div style="color: #00d4aa; font-family: monospace; font-size: 1.1rem; font-weight: 600;">${order.shipping_tracking_number}</div>
                                    </div>
                                    ` : ''}
                                    <div>
                                        <strong style="color: #a0a0a0;">Kargo Durumu:</strong>
                                        <div style="color: #ffffff; font-weight: 600;">${getShippingStatusText(order.shipping_status)}</div>
                                    </div>
                                    ${order.shipping_notes ? `
                                    <div>
                                        <strong style="color: #a0a0a0;">Notlar:</strong>
                                        <div style="color: #ffffff;">${order.shipping_notes}</div>
                                    </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color);">
                    <!-- Manual Order Info Section -->
                    <div class="manual-order-info" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                        <h4 style="color: #00d4aa; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.75rem; font-size: 1.2rem; font-weight: 700;">
                            <div style="width: 40px; height: 40px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white;">
                                <i class="fas fa-edit"></i>
                            </div>
                            Manuel Bilgi Girişi 
                            <span style="background: rgba(0, 212, 170, 0.15); color: #00d4aa; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.9rem; font-weight: 600;">
                                ${order.comment_count || 0} Yorum
                            </span>
                        </h4>

                        ${(() => {
                            const commentCount = order.comment_count || 0;
                            let manualInfoHTML = '';
                            let hasAnyInfo = false;
                            const commentDetails = []; // For saving

                            if (commentCount === 0) {
                                return `
                                <div style="text-align: center; padding: 3rem; background: linear-gradient(135deg, rgba(255, 193, 7, 0.08), rgba(255, 193, 7, 0.15)); border: 2px dashed rgba(255, 193, 7, 0.3); border-radius: 16px;">
                                    <div style="width: 100px; height: 100px; background: linear-gradient(135deg, rgba(255, 193, 7, 0.1), rgba(255, 193, 7, 0.2)); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 2rem; border: 3px solid rgba(255, 193, 7, 0.3); animation: pulse 2s infinite;">
                                        <i class="fas fa-comment-slash" style="font-size: 2.5rem; color: #ffc107;"></i>
                                    </div>
                                    <h4 style="color: #ffffff; margin-bottom: 1rem; font-size: 1.3rem; font-weight: 600;">Henüz Yorum Bilgisi Yok</h4>
                                    <p style="color: #a0a0a0; margin: 0; line-height: 1.6; font-size: 1rem;">Bu sipariş için henüz yorum sayısı belirtilmemiş.<br>Sipariş başlatıldığında yorum detayları burada görünecek.</p>
                                </div>
                                `;
                            }

                            for (let i = 1; i <= commentCount; i++) {
                                const existingDetail = order.comment_details ? 
                                    order.comment_details.find(detail => detail.comment_index === i) : null;

                                const currentOrderNumber = existingDetail?.order_number || '';
                                const currentTrackingNumber = existingDetail?.tracking_number || '';
                                const currentShippingStatus = existingDetail?.shipping_status || 'not_shipped';
                                const currentShippingNotes = existingDetail?.shipping_notes || '';

                                if (currentOrderNumber || currentTrackingNumber || currentShippingNotes) {
                                    hasAnyInfo = true;
                                }

                                const hasData = currentOrderNumber || currentTrackingNumber;
                                const borderColor = hasData ? 'rgba(0, 212, 170, 0.4)' : 'rgba(51, 51, 68, 0.4)';
                                const bgColor = hasData ? 'rgba(0, 212, 170, 0.05)' : 'rgba(51, 51, 68, 0.15)';

                                manualInfoHTML += `
                                <div class="comment-manual-info" style="background: linear-gradient(135deg, ${bgColor}, rgba(51, 51, 68, 0.08)); border-radius: 16px; padding: 2rem; margin-bottom: 2rem; border: 2px solid ${borderColor}; position: relative; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);">
                                    <!-- Header Section -->
                                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 2rem; padding-bottom: 1.25rem; border-bottom: 2px solid rgba(255, 255, 255, 0.1);">
                                        <div style="display: flex; align-items: center; gap: 1rem;">
                                            <div style="width: 50px; height: 50px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 16px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.25rem; box-shadow: 0 6px 20px rgba(0, 212, 170, 0.25);">
                                                ${i}
                                            </div>
                                            <div>
                                                <h4 style="color: #ffffff; margin: 0; font-size: 1.2rem; font-weight: 700;">${i}. Yorum Bilgileri</h4>
                                                <span style="color: #a0a0a0; font-size: 0.9rem; display: flex; align-items: center; gap: 0.5rem; margin-top: 0.25rem;">
                                                    <i class="fas fa-comment" style="color: #00d4aa;"></i>
                                                    ${i}/${commentCount} - Yorum Detayı
                                                </span>
                                            </div>
                                        </div>
                                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                                            ${hasAnyInfo ? 
                                                `<div style="background: linear-gradient(135deg, rgba(40, 167, 69, 0.15), rgba(40, 167, 69, 0.25)); border: 2px solid rgba(40, 167, 69, 0.4); border-radius: 25px; padding: 0.5rem 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                                    <div style="width: 10px; height: 10px; background: #28a745; border-radius: 50%; animation: pulse 2s infinite;"></div>
                                                    <span style="color: #28a745; font-size: 0.8rem; font-weight: 700; text-transform: uppercase;">✓ Kaydedildi</span>
                                                </div>` : 
                                                `<div style="background: linear-gradient(135deg, rgba(255, 193, 7, 0.15), rgba(255, 193, 7, 0.25)); border: 2px solid rgba(255, 193, 7, 0.4); border-radius: 25px; padding: 0.5rem 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                                    <div style="width: 10px; height: 10px; background: #ffc107; border-radius: 50%; animation: pulse 2s infinite;"></div>
                                                    <span style="color: #ffc107; font-size: 0.8rem; font-weight: 700; text-transform: uppercase;">⏳ Bekliyor</span>
                                                </div>`
                                            }
                                        </div>
                                    </div>

                                    <!-- Form Fields -->
                                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                                        <div style="position: relative;">
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-receipt" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Order No</span>
                                                    <span style="color: #dc3545; font-size: 0.9rem; font-weight: 700;">*</span>
                                                </div>
                                                <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Müşteriye gösterilecek sipariş numarası</small>
                                            </label>
                                            <input type="text" id="manualOrderNumber_${order.id}_${i}" value="${currentOrderNumber}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid ${currentOrderNumber ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'}; border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: ${currentOrderNumber ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'};" placeholder="örn: TR123456789" oninput="this.style.borderColor = this.value.trim() ? '#00d4aa' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(0, 212, 170, 0.1)' : 'none'; markFormChanged();">
                                        </div>

                                        <div style="position: relative;">
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #17a2b8, #138496); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-truck" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Takip No</span>
                                                </div>
                                                <small style="color: #a0a0a0; opacity: 0.8; line-height: 1.4;">Kargo şirketi takip numarası</small>
                                            </label>
                                            <input type="text" id="manualTrackingNumber_${order.id}_${i}" value="${currentTrackingNumber}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid ${currentTrackingNumber ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'}; border-radius: 12px; color: #ffffff; font-size: 1rem; font-family: 'Courier New', monospace; transition: all 0.3s ease; box-shadow: ${currentTrackingNumber ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'};" placeholder="örn: 1234567890123" oninput="this.style.borderColor = this.value.trim() ? '#17a2b8' : 'rgba(51, 51, 68, 0.6)'; this.style.boxShadow = this.value.trim() ? '0 0 0 3px rgba(23, 162, 184, 0.1)' : 'none'; markFormChanged();">
                                        </div>
                                    </div>

                                    <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 1.5rem;">
                                        <div>
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-shipping-fast" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Durumu</span>
                                                </div>
                                            </label>
                                            <select id="manualShippingStatus_${order.id}_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;" onchange="this.style.borderColor = '#ffc107'; this.style.boxShadow = '0 0 0 3px rgba(255, 193, 7, 0.1)'; markFormChanged();">
                                                <option value="not_shipped">🔸 Henüz Kargoya Verilmedi</option>
                                                <option value="preparing">📦 Hazırlanıyor</option>
                                                <option value="shipped" selected>🚚 Kargoya Verildi</option>
                                                <option value="in_transit">🛣️ Dağıtımda</option>
                                                <option value="delivered">✅ Teslim Edildi</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.75rem; font-weight: 600; font-size: 0.95rem;">
                                                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                                                    <div style="width: 30px; height: 30px; background: linear-gradient(135deg, #6c757d, #5a6268); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
                                                        <i class="fas fa-sticky-note" style="color: white; font-size: 0.8rem;"></i>
                                                    </div>
                                                    <span style="color: #ffffff; font-weight: 700;">Kargo Notları</span>
                                                    <span style="color: #a0a0a0; font-size: 0.8rem; opacity: 0.7; font-weight: 400;">(Opsiyonel)</span>
                                                </div>
                                            </label>
                                            <textarea id="manualShippingNotes_${i}" style="width: 100%; padding: 1.25rem; background: rgba(51, 51, 68, 0.3); border: 2px solid rgba(51, 51, 68, 0.6); border-radius: 12px; color: #ffffff; font-size: 1rem; min-height: 120px; resize: vertical; font-family: inherit; transition: all 0.3s ease; line-height: 1.5;" placeholder="Kargo ile ilgili notlar..."></textarea>
                                        </div>
                                    </div>
                                </div>
                                `;
                            }

                            return manualInfoHTML;
                        })()}

                        <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 6px; padding: 0.75rem; margin-top: 1rem;">
                            <div style="display: flex; align-items: center; gap: 0.5rem; color: var(--primary-color);">
                                <i class="fas fa-info-circle"></i>
                                <small style="color: var(--text-secondary); opacity: 0.7;">Müşteri her yorum için ayrı Order No ve Kargo Takip numarası görecektir</small>
                            </div>
                        </div>
                    </div>

                    <!-- Action Buttons -->
                    <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                        <button id="saveManualInfo" data-order-id="${order.id}" class="btn btn-success" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-save"></i> Bilgileri Kaydet
                        </button>
                        ${order.status === 'pending' ? `
                        <button id="processOrder" data-order-id="${order.id}" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-play"></i> Başlat
                        </button>
                        ` : ''}
                        ${order.status === 'processing' ? `
                        <button id="completeOrder" data-order-id="${order.id}" class="btn btn-success" style="display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-check"></i> Tamamla
                        </button>
                        ` : ''}
                        ${order.status === 'completed' ? `
                        <span style="color: #28a745; font-weight: 600; padding: 0.75rem 1rem; background: rgba(40, 167, 69, 0.1); border-radius: 8px;">
                            <i class="fas fa-check-circle"></i> Tamamlandı
                        </span>
                        ` : ''}
                        <button id="closeModal" class="btn btn-outline">Kapat</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Modal butonlarına event listener ekle
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        // Bilgileri Kaydet butonu
        const saveBtn = modal.querySelector('#saveManualInfo');
        if (saveBtn) {
            saveBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                saveManualOrderInfo(orderId);
            });
        }

        // İşleme Al butonu
        const processBtn = modal.querySelector('#processOrder');
        if (processBtn) {
            processBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                updateOrderStatus(orderId, 'processing');
            });
        }

        // Tamamla butonu
        const completeBtn = modal.querySelector('#completeOrder');
        if (completeBtn) {
            completeBtn.addEventListener('click', function(e) {
                e.preventDefault();
                const orderId = this.getAttribute('data-order-id');
                updateOrderStatus(orderId, 'completed');
            });
        }

        // Kapat butonu
        const closeBtn = modal.querySelector('#closeModal');
        if (closeBtn) {
            closeBtn.addEventListener('click', function(e) {
                e.preventDefault();
                closeOrderDetailsModal();
            });
        }
    }
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

function updateUserCount(count) {
    const userCountElement = document.getElementById('admin-total-users');
    if (userCountElement) {
        userCountElement.textContent = count;
    }
}

function showAddUserModal() {
    alert('Kullanıcı ekleme özelliği yakında aktif olacak!');
}

async function editUser(userId) {
    try {
        // Fetch user details from API
        const response = await fetch('/api/admin/users');
        if (!response.ok) {
            throw new Error('Kullanıcı verileri alınamadı');
        }

        const data = await response.json();
        const users = data.users || [];

        // Find user by ID
        const user = users.find(u => 
            String(u.id) === String(userId) || 
            u.email === userId
        );

        if (!user) {
            showAlert('Kullanıcı bulunamadı!', 'error');
            return;
        }

        // Show edit user modal
        showEditUserModal(user);

    } catch (error) {
        console.error('❌ Kullanıcı düzenleme hatası:', error);
        showAlert('Kullanıcı bilgileri yüklenirken hata oluştu: ' + error.message, 'error');
    }
}

function showEditUserModal(user) {
    const modalHTML = `
        <div class="edit-user-modal-overlay" id="editUserModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="edit-user-modal" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 2px solid var(--border-color); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                    <h3 style="color: var(--text-primary); margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-user-edit"></i> Kullanıcı Düzenle
                    </h3>
                    <button onclick="closeEditUserModal()" style="background: none; border: none; color: var(--text-secondary); font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <form id="editUserForm" class="modal-body" style="padding: 2rem;">
                    <div class="user-profile-section" style="display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; padding: 1rem; background: rgba(0, 212, 170, 0.05); border-radius: 8px;">
                        <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #00d4aa, #00b894); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.5rem;">
                            ${(user.first_name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h4 style="color: var(--text-primary); margin: 0;">Kullanıcı ID: ${user.id}</h4>
                            <p style="color: var(--text-secondary); margin: 0.25rem 0 0 0;">Kayıt: ${user.created_at ? new Date(user.created_at).toLocaleDateString('tr-TR') : 'Bilinmiyor'}</p>
                        </div>
                    </div>

                    <div class="form-grid" style="display: grid; gap: 1.5rem;">
                        <div class="form-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-user"></i> Kişisel Bilgiler
                            </h4>
                            <div style="display: grid; gap: 1rem;">
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Ad</label>
                                    <input type="text" id="editFirstName" value="${user.first_name || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Adı girin">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Soyad</label>
                                    <input type="text" id="editLastName" value="${user.last_name || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Soyadı girin">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">E-posta</label>
                                    <input type="email" id="editEmail" value="${user.email || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="E-posta adresi">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Telefon</label>
                                    <input type="tel" id="editPhone" value="${user.phone || ''}" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;" placeholder="Telefon numarası">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h4 style="color: var(--primary-color); margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-crown"></i> Hesap Ayarları
                            </h4>
                            <div style="display: grid; gap: 1rem;">
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Plan</label>
                                    <select id="editPlan" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;">
                                        <option value="Basic" ${user.plan === 'Basic' ? 'selected' : ''}>Basic</option>
                                        <option value="Pro" ${user.plan === 'Pro' ? 'selected' : ''}>Pro</option>
                                        <option value="Premium" ${user.plan === 'Premium' ? 'selected' : ''}>Premium</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label style="display: block; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600;">Durum</label>
                                    <select id="editStatus" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid var(--border-color); border-radius: 8px; color: var(--text-primary); font-size: 1rem;">
                                        <option value="active" ${user.status === 'active' ? 'selected' : ''}>Aktif</option>
                                        <option value="pending" ${user.status === 'pending' ? 'selected' : ''}>Onay Bekliyor</option>
                                        <option value="inactive" ${user.status === 'inactive' ? 'selected' : ''}>Pasif</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <input type="hidden" id="editUserId" value="${user.id}">
                </form>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid var(--border-color); display: flex; gap: 1rem; justify-content: flex-end;">
                    <button type="button" onclick="saveUserChanges()" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-save"></i> Değişiklikleri Kaydet
                    </button>
                    <button type="button" onclick="closeEditUserModal()" class="btn btn-outline">İptal</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Manuel sipariş bilgilerini kaydetme fonksiyonu
async function saveManualOrderInfo(orderId) {
    console.log(`💾 Manuel bilgiler kaydediliyor - Sipariş ID: ${orderId}`);

    // Önce siparişteki yorum sayısını al
    try {
        const response = await fetch('/api/admin/orders');
        const data = await response.json();
        const order = data.orders.find(o => String(o.id) === String(orderId));
        const commentCount = order?.comment_count || 0;

        if (commentCount === 0) {
            showAlert('Bu siparişte yorum bulunamadı!', 'error');
            return;
        }

        // Her yorum için bilgileri topla - sadece dolu alanları al
        const commentDetails = [];
        let hasAnyInfo = false;

        for (let i = 1; i <= commentCount; i++) {
            const orderNumberEl = document.getElementById(`manualOrderNumber_${orderId}_${i}`);
            const trackingNumberEl = document.getElementById(`manualTrackingNumber_${orderId}_${i}`);
            const shippingStatusEl = document.getElementById(`manualShippingStatus_${orderId}_${i}`);
            const shippingNotesEl = document.getElementById(`manualShippingNotes_${orderId}_${i}`);

            const orderNumber = orderNumberEl?.value?.trim() || '';
            const trackingNumber = trackingNumberEl?.value?.trim() || '';
            const shippingStatus = shippingStatusEl?.value || 'not_shipped';
            const shippingNotes = shippingNotesEl?.value?.trim() || '';

            console.log(`📝 ${i}. yorum verileri:`, {
                orderNumber,
                trackingNumber,
                shippingStatus,
                shippingNotes
            });

            // Sadece en az bir bilgi girilmişse ekle
            if (orderNumber || trackingNumber || shippingNotes) {
                hasAnyInfo = true;
                commentDetails.push({
                    commentIndex: i,
                    orderNumber: orderNumber || null,
                    trackingNumber: trackingNumber || null,
                    shippingStatus: shippingStatus,
                    shippingNotes: shippingNotes || null
                });
            }
        }

        if (!hasAnyInfo) {
            showAlert('En az bir yorum için bilgi girilmelidir!', 'error');
            return;
        }

        console.log(`📝 Kaydedilecek yorum sayısı: ${commentDetails.length}/${commentCount}`);

        const saveBtn = document.querySelector('#saveManualInfo');
        const originalText = saveBtn.innerHTML;

        // Show loading state
        saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';
        saveBtn.disabled = true;

        try {
            // Backend API'ye manuel bilgileri gönder
            const apiResponse = await fetch('/api/admin/orders/manual-info-multiple', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    orderId,
                    commentDetails
                })
            });

            if (apiResponse.ok) {
                const result = await apiResponse.json();
                console.log('✅ API yanıtı:', result);

                showAlert(`📝 ${commentDetails.length} yorum için bilgiler başarıyla kaydedildi!`, 'success');

                // Orders listesini güncelle - sadece gerekirse
                await loadOrdersData();

                // Modal'ı kapat
                setTimeout(() => {
                    closeOrderDetailsModal();
                }, 1500);

                // Dashboard senkronizasyonu
                localStorage.setItem('admin-order-update', JSON.stringify({
                    action: 'manual-info-updated',
                    orderId: orderId,
                    commentDetails: commentDetails,
                    timestamp: Date.now()
                }));

            } else {
                const errorData = await apiResponse.json();
                throw new Error(errorData.error || 'API hatası');
            }

        } catch (apiError) {
            console.error('❌ API hatası:', apiError);

            // Fallback: localStorage güncelle
            const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
            const orderIndex = orders.findIndex(o => String(o.id) === String(orderId));

            if (orderIndex !== -1) {
                // Manuel bilgileri orders objesine comment_details olarak kaydet
                orders[orderIndex].comment_details = commentDetails;
                orders[orderIndex].updated_at = new Date().toISOString();

                localStorage.setItem('userOrders', JSON.stringify(orders));
                console.log('✅ Fallback: localStorage güncellendi');

                showAlert(`📝 ${commentDetails.length} yorum için bilgiler kaydedildi! (Local)`, 'success');

                await loadOrdersData();

                setTimeout(() => {
                    closeOrderDetailsModal();
                }, 1500);
            }
        }

        // Reset button state
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;

    } catch (error) {
        console.error('❌ Genel hata:', error);
        showAlert('Bilgiler kaydedilirken bir hata oluştu: ' + error.message, 'error');

        // Reset button
        const saveBtn = document.querySelector('#saveManualInfo');
        if (saveBtn) {
            saveBtn.innerHTML = '<i class="fas fa-save"></i> Bilgileri Kaydet';
            saveBtn.disabled = false;
        }
    }
}

function respondToChat(chatId) {
    console.log('💬 Chat yanıtı:', chatId);
    showAlert('Chat özelliği geliştirme aşamasında!', 'info');
}

function viewTicket(ticketId) {
    console.log('🎫 Ticket görüntüleme:', ticketId);
    showAlert('Ticket detayları özelliği geliştirme aşamasında!', 'info');
}

async function viewTicketDetails(ticketId) {
    console.log('🔍 Ticket detayları görüntüleniyor:', ticketId);

    try {
        // Ticket'ı bul
        let tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        let ticket = tickets.find(t => t.id === ticketId);

        if (!ticket) {
            // API'den dene
            try {
                const response = await fetch(`/api/support/tickets/${ticketId}`);
                if (response.ok) {
                    const data = await response.json();
                    ticket = data.ticket;
                }
            } catch (apiError) {
                console.log('API ticket bulunamadı');
            }
        }

        if (!ticket) {
            showAlert('Ticket bulunamadı!', 'error');
            return;
        }

        showTicketDetailsModal(ticket);

    } catch (error) {
        console.error('Ticket detayları yükleme hatası:', error);
        showAlert('Ticket detayları yüklenirken hata oluştu', 'error');
    }
}

function showTicketDetailsModal(ticket) {
    const createdDate = new Date(ticket.created_at || ticket.createdAt).toLocaleDateString('tr-TR');
    const statusText = ticket.status === 'open' ? 'Açık' : 
                      ticket.status === 'in_progress' ? 'İncelemede' : 
                      ticket.status === 'resolved' ? 'Çözüldü' : 'Kapalı';
    const statusClass = ticket.status === 'open' ? 'open' : 
                       ticket.status === 'resolved' ? 'resolved' : 'closed';

    const priorityText = {
        'low': 'Düşük',
        'medium': 'Orta', 
        'high': 'Yüksek',
        'urgent': 'Acil'
    }[ticket.priority] || 'Orta';

    const categoryText = {
        'teknik': 'Teknik Sorun',
        'siparis': 'Sipariş İşlemleri',
        'odeme': 'Ödeme Sorunları',
        'hesap': 'Hesap Yönetimi',
        'genel': 'Genel Bilgi',
        'diger': 'Diğer'
    }[ticket.category] || ticket.category;

    const modalHTML = `
        <div class="ticket-details-modal-overlay" id="ticketDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="ticket-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 700px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-ticket-alt"></i> Ticket Detayları
                    </h3>
                    <button onclick="closeTicketDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="modal-body" style="padding: 2rem;">
                    <div class="ticket-info-grid" style="display: grid; gap: 1.5rem;">
                        <div class="ticket-header-section" style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1.5rem;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                                <div>
                                    <h4 style="color: #ffffff; margin: 0 0 0.5rem 0;">Ticket #${ticket.id}</h4>
                                    <h2 style="color: #00d4aa; margin: 0; font-size: 1.25rem;">${ticket.subject}</h2>
                                </div>
                                <span class="ticket-status ${statusClass}" style="padding: 0.5rem 1rem; border-radius: 20px; font-weight: 600; ${statusClass === 'open' ? 'background: rgba(40, 167, 69, 0.2); color: #28a745;' : statusClass === 'resolved' ? 'background: rgba(0, 212, 170, 0.2); color: #00d4aa;' : 'background: rgba(108, 117, 125, 0.2); color: #6c757d;'}">${statusText}</span>
                            </div>

                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; font-size: 0.9rem;">
                                <div>
                                    <strong style="color: #a0a0a0;">Kategori:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${categoryText}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Öncelik:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${priorityText}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Tarih:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${createdDate}</div>
                                </div>
                                <div>
                                    <strong style="color: #a0a0a0;">Kullanıcı:</strong>
                                    <div style="color: #ffffff; margin-top: 0.25rem;">${ticket.user_name || 'Kullanıcı'}</div>
                                    <div style="color: #a0a0a0; font-size: 0.8rem;">${ticket.user_email || ''}</div>
                                </div>
                            </div>
                        </div>

                        <div class="ticket-message-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem;">Kullanıcı Mesajı</h4>
                            <div style="background: rgba(51, 51, 68, 0.3); padding: 1.5rem; border-radius: 8px; border-left: 4px solid #00d4aa;">
                                <p style="color: #ffffff; line-height: 1.6; margin: 0; white-space: pre-wrap;">${ticket.message}</p>
                            </div>
                        </div>

                        <div class="admin-response-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem;">Admin Yanıtı</h4>
                            <div style="background: rgba(51, 51, 68, 0.2); border-radius: 8px; padding: 1rem;">
                                <textarea id="adminResponse_${ticket.id}" style="width: 100%; min-height: 150px; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; padding: 1rem; resize: vertical;" placeholder="Kullanıcıya yanıtınızı yazın...">${ticket.admin_response || ''}</textarea>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4); display: flex; gap: 1rem; justify-content: flex-end;">
                    ${ticket.status === 'open' ? `
                        <button onclick="updateTicketStatus('${ticket.id}', 'in_progress')" class="btn btn-outline">
                            <i class="fas fa-clock"></i> İncelemede İşaretle
                        </button>
                        <button onclick="sendTicketResponse('${ticket.id}')" class="btn btn-primary">
                            <i class="fas fa-reply"></i> Yanıtla ve Çöz
                        </button>
                    ` : `
                        <button onclick="updateTicketStatus('${ticket.id}', 'open')" class="btn btn-outline">
                            <i class="fas fa-undo"></i> Tekrar Aç
                        </button>
                    `}
                    <button onclick="closeTicketDetailsModal()" class="btn btn-outline">Kapat</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeTicketDetailsModal() {
    const modal = document.getElementById('ticketDetailsModal');
    if (modal) {
        modal.remove();
    }
}

async function sendTicketResponse(ticketId) {
    const responseText = document.getElementById(`adminResponse_${ticketId}`).value.trim();

    if (!responseText) {
        showAlert('Lütfen yanıt mesajı yazın!', 'error');
        return;
    }

    try {
        // API'ye yanıt gönder
        const response = await fetch('/api/support/tickets/respond', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ticketId: ticketId,
                response: responseText,
                status: 'resolved'
            })
        });

        let success = false;

        if (response.ok) {
            success = true;
        } else {
            // Fallback: localStorage güncelle
            const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex !== -1) {
                tickets[ticketIndex].admin_response = responseText;
                tickets[ticketIndex].status = 'resolved';
                tickets[ticketIndex].resolved_at = new Date().toISOString();
                localStorage.setItem('supportTickets', JSON.stringify(tickets));
                success = true;
            }
        }

        if (success) {
            showAlert('✅ Yanıt başarıyla gönderildi ve ticket çözüldü!', 'success');
            closeTicketDetailsModal();
            await loadTicketsData(); // Refresh ticket list
        } else {
            throw new Error('Yanıt gönderilemedi');
        }

    } catch (error) {
        console.error('Ticket yanıt hatası:', error);
        showAlert('Yanıt gönderilirken hata oluştu: ' + error.message, 'error');
    }
}

async function updateTicketStatus(ticketId, newStatus) {
    try {
        // API güncelle
        const response = await fetch('/api/support/tickets/status', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                ticketId: ticketId,
                status: newStatus
            })
        });

        let success = false;

        if (response.ok) {
            success = true;
        } else {
            // Fallback: localStorage güncelle
            const tickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
            const ticketIndex = tickets.findIndex(t => t.id === ticketId);

            if (ticketIndex !== -1) {
                tickets[ticketIndex].status = newStatus;
                localStorage.setItem('supportTickets', JSON.stringify(tickets));
                success = true;
            }
        }

        if (success) {
            const statusText = newStatus === 'open' ? 'açık' : 
                              newStatus === 'in_progress' ? 'incelemede' : 'çözülmüş';
            showAlert(`✅ Ticket durumu ${statusText} olarak güncellendi!`, 'success');
            closeTicketDetailsModal();
            await loadTicketsData(); // Refresh ticket list
        } else {
            throw new Error('Durum güncellenemedi');
        }

    } catch (error) {
        console.error('Ticket durum güncelleme hatası:', error);
        showAlert('Durum güncellenirken hata oluştu: ' + error.message, 'error');
    }
}

function respondToTicket(ticketId) {
    console.log('🎫 Ticket yanıtı:', ticketId);
    viewTicketDetails(ticketId);
}

async function resolveTicket(ticketId) {
    if (confirm('Bu ticket\'ı çözülmüş olarak işaretlemek istediğinizden emin misiniz?')) {
        await updateTicketStatus(ticketId, 'resolved');
    }
}

// Session timeout check (24 hours)
setInterval(() => {
    const loginTime = localStorage.getItem('admin-login-time');
    const isLoggedIn = localStorage.getItem('admin-logged-in');

    if (loginTime && isLoggedIn === 'true') {
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const loginDate = new Date(loginTime);

        if (loginDate < twentyFourHoursAgo) {
            console.log('⏰ Session timeout!');
            showAlert('Oturumunuz güvenlik nedeniyle sonlandırıldı. Lütfen tekrar giriş yapın.', 'error');
            setTimeout(() => {
                adminLogout();
            }, 2000);
        }
    }
}, 60000); // Check every minute

// Initialize when document is ready
// Form değişiklik işaretleme
function markFormChanged() {
    formChanged = true;
    console.log('📝 Form değişikliği tespit edildi');

    // Save butonunu vurgula
    const saveBtn = document.querySelector('#saveManualInfo');
    if (saveBtn && !saveBtn.disabled) {
        saveBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Değişiklikleri Kaydet (*)';
    }
}

// Admin debug ve test fonksiyonları
function toggleAdminDebug() {
    const currentMode = localStorage.getItem('admin-debug') === 'true';
    localStorage.setItem('admin-debug', !currentMode);
    console.log(`🧪 Admin debug modu: ${!currentMode ? 'AÇIK' : 'KAPALI'}`);
    location.reload();
}

function testAdminSync() {
    console.log('🧪 Admin senkronizasyon testi başlatılıyor...');

    // Test progress güncellemesi
    const testOrderId = 'test_' + Date.now();
    const testProgress = Math.floor(Math.random() * 100);

    // Dashboard'a progress güncellemesi gönder
    localStorage.setItem('admin-progress-update', JSON.stringify({
        action: 'progress-update',
        orderId: testOrderId,
        progress: testProgress,
        status: 'processing',
        timestamp: Date.now()
    }));

    console.log(`✅ Test progress güncellemesi gönderildi: Sipariş ${testOrderId} - %${testProgress}`);

    // Test bildirimi
    addAdminNotification('order', `🧪 Test: Sipariş ${testOrderId} %${testProgress} tamamlandı`, testOrderId);
}

function getSyncStats() {
    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');
    const adminCache = JSON.parse(localStorage.getItem('admin-orders-cache') || '[]');

    const stats = {
        userOrders: orders.length,
        adminOrders: adminOrders.length,
        adminCache: adminCache.length,
        notifications: adminNotifications.length,
        lastSync: localStorage.getItem('last-admin-sync') || 'Henüz yok'
    };

    console.log('📊 Senkronizasyon İstatistikleri:', stats);
    return stats;
}

// Global erişim için
window.toggleAdminDebug = toggleAdminDebug;
window.testAdminSync = testAdminSync;
window.getSyncStats = getSyncStats;

console.log('📋 Admin panel JavaScript yüklendi');

// Migrate existing orders from localStorage to database
function migrateExistingOrders() {
    console.log('📦 Geçmiş siparişler migrate ediliyor...');

    const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
    const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

    // Siparişleri birleştir ve deduplicate et
    const allOrders = [...adminOrders, ...userOrders];
    const uniqueOrders = allOrders.filter((order, index, self) => 
        index === self.findIndex(o => (o.id || o.timestamp) === (order.id || order.timestamp))
    );

    if (uniqueOrders.length > 0) {
        console.log(`📦 ${uniqueOrders.length} adet sipariş migrate edilecek`);

        // Backend API'ye migrate et
        fetch('/api/orders/migrate-existing', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                orders: uniqueOrders
            })
        })
        .then(response => {
            if (response.ok) {
                return response.json();
            }
            throw new Error('Migration failed');
        })
        .then(result => {
            console.log('✅ Siparişler migrate edildi:', result);
            localStorage.setItem('migration-completed', 'true');
        })
        .catch(error => {
            console.error('❌ Migration hatası:', error);
        });
    } else {
        console.log('📦 Migrate edilecek sipariş bulunamadı');
    }
}

// Function to view order details
async function viewOrderDetails(orderId) {
    console.log(`🔍 Sipariş detayları görüntüleniyor, ID: ${orderId}`);

    try {
        // API'den sipariş detaylarını al
        const response = await fetch('/api/admin/orders');
        if (!response.ok) {
            throw new Error('Sipariş verileri alınamadı');
        }

        const data = await response.json();
        const orders = data.orders || [];

        // Sipariş ID'sine göre bul
        const order = orders.find(o => 
            String(o.id) === String(orderId) || 
            o.id === parseInt(orderId)
        );

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş detayları modalını göster
        showOrderDetailsModal(order);

    } catch (error) {
        console.error('❌ Sipariş detayları yüklenirken hata:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu: ' + error.message, 'error');
    }
}