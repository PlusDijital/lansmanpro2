// Dashboard.js - Kullanıcı Dashboard Yönetimi

// Configuration
const CONFIG = {
    API_BASE_URL: window.location.hostname.includes('replit.dev')
        ? '/api'
        : window.location.protocol + '//' + window.location.hostname + ':8080/api', // Changed port to 8080 as per common practice and potential server setup
    TOKEN_KEY: 'trustreviewz_token',
    USER_KEY: 'trustreviewz_user'
};

// Global değişkenler
let currentSection = 'rating-maker';
let selectedPlatform = null;
let selectedRating = 5;
let selectedDelivery = '3days';
let uploadedPhotos = [];

// Global initialization flag
let dashboardInitialized = false;

// DOM yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function() {
    if (dashboardInitialized) {
        console.log('⚠️ Dashboard zaten initialize edilmiş, tekrar çalışmıyor');
        return;
    }

    console.log('🚀 Dashboard yükleniyor...');
    dashboardInitialized = true;

    // Check authentication on page load
    const token = localStorage.getItem('trustreviewz_token');
    if (!token) {
        console.log('No auth token found, redirecting to login');
        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
        return;
    }

    // Verify token is valid
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp && payload.exp * 1000 < Date.now()) {
            console.log('Token expired, redirecting to login');
            localStorage.removeItem('trustreviewz_token');
            localStorage.removeItem('trustreviewz_user');
            window.location.href = 'auth.html';
            return;
        }
    } catch (error) {
        console.error('Invalid token format:', error);
        localStorage.removeItem('trustreviewz_token');
        localStorage.removeItem('trustreviewz_user');
        window.location.href = 'auth.html';
        return;
    }

    // Sayfa yüklenme animasyonu
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);

    // Tüm başlangıç fonksiyonlarını çalıştır
    try {
        initializeDashboard();
        initializeSidebar();
        initializeNavigation();
        initializeRatingMaker();
        initializePlatformChart();
        initializeSearch();
        initializeMobileNavigation();
        initializeNotifications();
        updateDashboardStats();
        updateSpentBudget();

        // Real-time güncellemeleri başlat
        initializeRealTimeOrderUpdates();

        // Test bildirim butonunu
        setTimeout(() => {
            const testBtn = document.querySelector('.notification-btn');
            if (testBtn) {
                console.log('🔔 Bildirim butonu test ediliyor...');
                console.log('Button element:', testBtn);
                console.log('Button onclick:', testBtn.onclick);
                console.log('Button click listeners:', testBtn);

                // Manual test
                testBtn.style.border = '2px solid red';
                setTimeout(() => {
                    testBtn.style.border = '';
                }, 2000);
            }
        }, 2000);

        // Wait for DOM to be fully loaded before initializing navigation
        setTimeout(() => {
            // Varsayılan olarak rating-maker bölümünü göster ve navigasyonu ayarla
            showSection('rating-maker'); // Rating maker'ı varsayılan olarak göster

            // Sol panelde rating-maker'ı aktif et
            const navItems = document.querySelectorAll('.nav-item');
            navItems.forEach(item => item.classList.remove('active'));
            const ratingMakerNavItem = document.querySelector('.nav-item[data-section="rating-maker"]');
            if (ratingMakerNavItem) {
                ratingMakerNavItem.classList.add('active');
            }

            // Mobil navigasyonu da güncelle
            const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
            mobileNavItems.forEach(item => item.classList.remove('active'));
            const ratingMakerMobileNavItem = document.querySelector('.mobile-nav-item[data-section="rating-maker"]');
            if (ratingMakerMobileNavItem) {
                ratingMakerMobileNavItem.classList.add('active');
            }

            console.log('✅ Navigation initialized with rating-maker as default');
        }, 500);

        // Hoş geldin mesajı ve bildirimleri
        setTimeout(() => {
            showAlert('Hoş geldiniz! Dashboard\'a başarıyla giriş yaptınız.', 'success');
            addWelcomeNotification();
        }, 1000);

        console.log('✅ Dashboard başarıyla yüklendi');
    } catch (error) {
        console.error('❌ Dashboard yüklenirken hata:', error);
        showAlert('Dashboard yüklenirken bir hata oluştu', 'error');
    }

    // Listen for live support settings updates
    window.addEventListener('liveSupportSettingsUpdated', function(event) {
        updateLiveSupportUI(event.detail);
    });

    // Storage event listener for cross-tab communication
    window.addEventListener('storage', function(e) {
        if (e.key === 'live-support-status-change') {
            try {
                const statusData = JSON.parse(e.newValue);
                updateLiveSupportUI(statusData);
                console.log('📡 Admin panelden canlı destek durumu güncellendi:', statusData.enabled);
            } catch (error) {
                console.error('Live support status parse error:', error);
            }
        }
    });

    // Load initial live support settings
    loadLiveSupportSettings();
});

// Admin panel senkronizasyonu
function initializeAdminSync() {
    console.log('📡 Admin panel senkronizasyonu başlatılıyor...');

    // Admin panel ile localStorage sync
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-orders-sync') {
            try {
                const syncData = JSON.parse(e.newValue || '{}');
                if (syncData.action === 'orders-updated') {
                    console.log('📦 Admin panelden sipariş güncellemesi alındı');
                    updateOrdersDisplay();
                    updateDashboardStats();
                }
            } catch (error) {
                console.error('Admin sync error:', error);
            }
        }
    });
}

// Dashboard başlatma
function initializeDashboard() {
    console.log('🚀 Dashboard başlatılıyor...');

    try {
        // Admin panel ile senkronizasyonu başlat
        initializeAdminSync();

        // Charts'ı başlat (eğer canvas elementleri varsa)
        setTimeout(() => {
            try {
                initializeCharts();
            } catch (chartError) {
                console.error('📊 Chart başlatma hatası:', chartError);
            }
        }, 1000);
    } catch (error) {
        console.error('❌ Dashboard başlatma hatası:', error);
        showAlert('Dashboard başlatılırken bir hata oluştu', 'error');
    }
}

// Charts initialization
function initializeCharts() {
    console.log('📊 Chart initialization kontrol ediliyor...');

    // Sales chart
    const salesCanvas = document.getElementById('salesChart');
    if (salesCanvas) {
        console.log('✅ Sales chart canvas found');
        // Chart kodu buraya eklenebilir
    }

    // Platform chart
    const platformCanvas = document.getElementById('platformChart');
    if (platformCanvas) {
        console.log('✅ Platform chart canvas found');
        // Chart kodu buraya eklenebilir
    }

    // Chart elementleri bulunamadıysa sessizce devam et
    if (!salesCanvas && !platformCanvas) {
        console.log('📊 Chart elementleri bulunamadı, atlanıyor');
    }
}

// Sidebar yönetimi
function initializeSidebar() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.getElementById('sidebar');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            toggleSidebar();
        });
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            toggleMobileSidebar();
        });
    }

    // Sidebar dışına tıklanınca kapat (mobil)
    if (sidebar) {
        document.addEventListener('click', function(e) {
            if (window.innerWidth <= 1024) {
                if (!sidebar.contains(e.target) && mobileMenuBtn && !mobileMenuBtn.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            }
        });
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const mainContent = document.querySelector('.main-content');

    if (sidebar && mainContent) {
        sidebar.classList.toggle('collapsed');
        mainContent.classList.toggle('expanded');
    }
}

function toggleMobileSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// Navigasyon yönetimi
function initializeNavigation() {
    console.log('🧭 Initializing navigation...');

    const navItems = document.querySelectorAll('.nav-item');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    const quickActionBtns = document.querySelectorAll('.quick-action-btn');

    console.log('Found nav items:', navItems.length);
    console.log('Found mobile nav items:', mobileNavItems.length);
    console.log('Found quick action buttons:', quickActionBtns.length);

    // Sidebar navigasyon
    navItems.forEach((item, index) => {
        const sectionName = item.getAttribute('data-section');
        console.log(`Setting up nav item ${index + 1}:`, sectionName);

        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionName = this.getAttribute('data-section');
            console.log('🖱️ Nav item clicked:', sectionName);

            if (sectionName) {
                showSection(sectionName);
                updateActiveNavItem(this, navItems);

                // Sidebar navigasyonunu da güncelle
                const targetMobileNavItem = document.querySelector(`.mobile-nav-item[data-section="${sectionName}"]`);
                if (targetMobileNavItem) {
                    updateActiveNavItem(targetMobileNavItem, mobileNavItems);
                }

                // Mobil sidebar'ı kapat
                const sidebar = document.querySelector('.sidebar');
                if (sidebar && window.innerWidth <= 1024) {
                    sidebar.classList.remove('active');
                }
            }
        });
    });

    // Mobil navigasyon
    mobileNavItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);
                updateActiveNavItem(this, mobileNavItems);
            }
        });
    });

    // Hızlı işlem butonları
    quickActionBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionName = this.getAttribute('data-section');
            if (sectionName) {
                showSection(sectionName);

                // Sidebar navigasyonunu da güncelle
                const targetNavItem = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
                if (targetNavItem) {
                    updateActiveNavItem(targetNavItem, navItems);
                }

                // Mobil navigasyonu da güncelle
                const targetMobileNavItem = document.querySelector(`.mobile-nav-item[data-section="${sectionName}"]`);
                if (targetMobileNavItem) {
                    updateActiveNavItem(targetMobileNavItem, mobileNavItems);
                }
            }
        });
    });

    // "Yeni Sipariş Ver" butonları için özel event listener
    const newOrderButtons = document.querySelectorAll('button[data-section="rating-maker"]');
    newOrderButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            showSection('rating-maker');

            // Navigasyon güncelle
            updateActiveNavItem(document.querySelector('.nav-item[data-section="rating-maker"]'), navItems);
            updateActiveNavItem(document.querySelector('.mobile-nav-item[data-section="rating-maker"]'), mobileNavItems);

            console.log('✅ Yeni sipariş bölümüne yönlendirildi');
        });
    });

    // Ticket oluşturma butonu için event listener
    const createTicketButton = document.getElementById('createTicketBtn');
    if (createTicketButton) {
        createTicketButton.addEventListener('click', function(e) {
            e.preventDefault();
            createSupportTicket();
            console.log('🎟️ Ticket oluşturma butonu tıklandı');
        });
    }
}

function showSection(sectionName) {
    console.log('🔄 Section changing to:', sectionName);

    // Mevcut aktif bölümü gizle
    const currentActiveSection = document.querySelector('.content-section.active');
    if (currentActiveSection) {
        currentActiveSection.classList.remove('active');
        console.log('📤 Hiding section:', currentActiveSection.id);
    }

    // Yeni bölümü göster
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
        targetSection.style.display = 'block'; // Force display
        currentSection = sectionName;

        // Sayfa başlığını güncelle
        updatePageTitle(sectionName);

        // Bölüm özel işlemlerini çalıştır
        handleSectionSpecificTasks(sectionName);

        console.log('✅ Section changed successfully to:', sectionName);
    } else {
        console.error('❌ Target section not found:', sectionName);
        // List all available sections for debugging
        const allSections = document.querySelectorAll('.content-section');
        console.log('Available sections:', Array.from(allSections).map(s => s.id));
    }
}

function updateActiveNavItem(activeItem, allItems) {
    allItems.forEach(item => item.classList.remove('active'));
    activeItem.classList.add('active');
}

function updatePageTitle(sectionName) {
    const pageTitle = document.querySelector('.page-title');
    const titles = {
        'dashboard': 'Ana Sayfa',
        'rating-maker': 'Yorum & Rating Yap',
        'reviews': 'Yorum Yönetimi',
        'orders': 'Siparişlerim',
        'profile': 'Profil Ayarları',
        'support': 'Destek Merkezi',
        'tickets': 'Destek Taleplerim'
    };

    if (pageTitle && titles[sectionName]) {
        pageTitle.textContent = titles[sectionName];
    }
}

function handleSectionSpecificTasks(sectionName) {
    switch(sectionName) {
        case 'dashboard':
            updateDashboardStats();
            break;
        case 'rating-maker':
            resetRatingForm();
            break;
        case 'orders':
            loadOrdersData();
            break;
        case 'profile':
            loadProfileData();
            break;
        case 'support':
            loadSupportData();
            break;
        case 'tickets':
            loadTickets();
            break;
    }
}

// Rating Maker bölümü
function initializeRatingMaker() {
    initializePlatformSelector();
    initializeRatingSelector();
    initializePhotoUpload();
    initializeDeliveryOptions();
    setupPriceCalculator();
    initializeSubmitButton();
    initializeProductFetcher();
}

function initializeProductFetcher() {
    const productUrlInput = document.getElementById('productUrl');
    const fetchProductBtn = document.getElementById('fetchProductBtn');
    const productInfoPreview = document.getElementById('productInfoPreview');

    if (productUrlInput && fetchProductBtn && productInfoPreview) {
        productUrlInput.addEventListener('input', function() {
            const url = this.value.trim();

            if (url) {
                autoSelectPlatform(url);
            }

            const shouldShowButton = selectedPlatform && url.length > 10;
            fetchProductBtn.style.display = shouldShowButton ? 'block' : 'none';

            if (url.length > 10 && !selectedPlatform) {
                showAlert('Lütfen önce platform seçin veya desteklenen bir URL girin!', 'warning');
            }

            productInfoPreview.style.display = 'none';
            productInfoPreview.innerHTML = '';
        });

        fetchProductBtn.addEventListener('click', async function() {
            await fetchProductInfo();
        });

        productUrlInput.addEventListener('keypress', async function(e) {
            if (e.key === 'Enter' && selectedPlatform && this.value.trim()) {
                e.preventDefault();
                await fetchProductInfo();
            }
        });
    }

    async function fetchProductInfo() {
        const url = productUrlInput.value.trim();

        if (!url) {
            showAlert('Lütfen ürün URL\'si girin!', 'warning');
            productUrlInput.focus();
            return;
        }

        if (!selectedPlatform) {
            showAlert('Lütfen platform seçin!', 'warning');
            return;
        }

        if (!isValidUrl(url, selectedPlatform)) {
            showAlert(`Geçerli bir ${selectedPlatform.toUpperCase()} URL\'si girin!`, 'error');
            return;
        }

        fetchProductBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Çekiliyor...';
        fetchProductBtn.disabled = true;
        productInfoPreview.innerHTML = `
            <div style="text-align: center; padding: 20px; background: rgba(0, 212, 170, 0.1); border-radius: 8px;">
                <i class="fas fa-spinner fa-spin" style="font-size: 24px; color: var(--primary-color); margin-bottom: 10px;"></i>
                <p style="color: var(--primary-color); margin: 0; font-weight: 600;">Ürün bilgileri ${selectedPlatform.toUpperCase()}'den çekiliyor...</p>
                <small style="color: var(--text-secondary);">Bu işlem birkaç saniye sürebilir</small>
            </div>
        `;
        productInfoPreview.style.display = 'block';

        try {
            console.log('🔄 API isteği gönderiliyor:', { url, platform: selectedPlatform });

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);

            const response = await fetch('/api/products/fetch', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('trustreviewz_token')}`
                },
                body: JSON.stringify({ url: url, platform: selectedPlatform }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);
            console.log('📡 API yanıtı alındı, status:', response.status);

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Sunucu hatası' }));
                // API Key sorunu kontrolü
                if (errorData.error && (errorData.error.includes('API bilgileri eksik') || errorData.error.includes('Invalid Merchant'))) {
                    throw new Error('❌ Cryptomus API hatası! Merchant UUID geçersiz. Lütfen Secrets aracında doğru CRYPTOMUS_MERCHANT_ID (UUID formatında) ayarlayın.');
                }
                throw new Error(errorData.message || `HTTP ${response.status} hatası`);
            }

            const productData = await response.json();
            console.log('✅ Ürün bilgileri alındı:', productData);

            if (!productData.success) {
                throw new Error(productData.message || 'Ürün bilgileri alınamadı');
            }

            displayProductInfo(productData);
            showAlert('✅ Ürün bilgileri başarıyla çekildi!', 'success');

        } catch (error) {
            console.error('❌ Ürün çekme hatası:', error);

            let errorMessage = 'Ürün bilgileri alınamadı';
            if (error.name === 'AbortError') {
                errorMessage = 'İstek zaman aşımına uğradı. Lütfen tekrar deneyin.';
            } else if (error.message) {
                errorMessage = error.message;
            }

            showAlert(`❌ ${errorMessage}`, 'error');
            productInfoPreview.innerHTML = `
                <div style="text-align: center; padding: 20px; background: rgba(220, 53, 69, 0.1); border: 1px solid rgba(220, 53, 69, 0.3); border-radius: 8px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 24px; color: #dc3545; margin-bottom: 10px;"></i>
                    <p style="color: #dc3545; margin: 0; font-weight: 600;">${errorMessage}</p>
                    <small style="color: var(--text-secondary);">Farklı bir URL deneyin veya destek ile iletişime geçin</small>
                </div>
            `;
        } finally {
            fetchProductBtn.innerHTML = '<i class="fas fa-search"></i> Bilgi Çek';
            fetchProductBtn.disabled = false;
        }
    }

    function autoSelectPlatform(url) {
        const platformOptions = document.querySelectorAll('.platform-option');

        if (url.includes('etsy.com')) {
            selectPlatformOption('etsy', platformOptions);
        } else if (url.includes('ebay.com')) {
            selectPlatformOption('ebay', platformOptions);
        } else if (url.includes('fiverr.com')) {
            selectPlatformOption('fiverr', platformOptions);
        }
    }

    function selectPlatformOption(platform, platformOptions) {
        platformOptions.forEach(opt => opt.classList.remove('active'));
        const targetOption = document.querySelector(`.platform-option[data-platform="${platform}"]`);
        if (targetOption) {
            targetOption.classList.add('active');
            selectedPlatform = platform;
            console.log('🌐 Platform otomatik seçildi:', platform);
        }
    }

    function isValidUrl(url, platform) {
        const patterns = {
            'etsy': /etsy\.com\/listing\/\d+/,
            'ebay': /ebay\.com\/itm\/\d+/,
            'fiverr': /fiverr\.com\/[^\/]+\/[^\/]+/
        };

        return patterns[platform] ? patterns[platform].test(url) : false;
    }
}

function initializePlatformSelector() {
    const platformOptions = document.querySelectorAll('.platform-option');
    const productUrlInput = document.getElementById('productUrl');

    platformOptions.forEach(option => {
        option.addEventListener('click', function() {
            platformOptions.forEach(opt => opt.classList.remove('active'));
            this.classList.add('active');
            selectedPlatform = this.getAttribute('data-platform');

            if (productUrlInput) {
                updateUrlPlaceholder(selectedPlatform, productUrlInput);
            }

            showFetchButton();
            console.log('🌐 Platform seçildi:', selectedPlatform);
            updatePrice();
        });
    });

    if (productUrlInput) {
        productUrlInput.addEventListener('input', function() {
            showFetchButton();
        });
    }
}

function showFetchButton() {
    const fetchProductBtn = document.getElementById('fetchProductBtn');
    const productUrlInput = document.getElementById('productUrl');

    if (fetchProductBtn && productUrlInput) {
        const hasUrl = productUrlInput.value.trim().length > 10;
        const hasPlatform = selectedPlatform !== null;

        if (hasUrl && hasPlatform) {
            fetchProductBtn.style.display = 'block';
            fetchProductBtn.innerHTML = '<i class="fas fa-search"></i> Bilgi Çek';
        } else {
            fetchProductBtn.style.display = 'none';
        }
    }
}

function updateUrlPlaceholder(platform, inputElement) {
    const placeholders = {
        'etsy': 'https://www.etsy.com/listing/123456789/urun-adi',
        'ebay': 'https://www.ebay.com/itm/123456789012',
        'fiverr': 'https://www.fiverr.com/kullanici-adi/hizmet-adi'
    };

    if (placeholders[platform]) {
        inputElement.placeholder = placeholders[platform];
        console.log(`📝 ${platform.toUpperCase()} için URL formatı güncellendi`);
    }
}

function initializeRatingSelector() {
    const stars = document.querySelectorAll('.star-rating i');
    const ratingText = document.querySelector('.rating-text');

    stars.forEach((star, index) => {
        star.addEventListener('click', function() {
            selectedRating = index + 1;
            updateStarDisplay();
            updatePrice();
        });

        star.addEventListener('mouseenter', function() {
            highlightStars(index + 1);
        });
    });

    const starRating = document.querySelector('.star-rating');
    if (starRating) {
        starRating.addEventListener('mouseleave', function() {
            updateStarDisplay();
        });
    }

    function highlightStars(rating) {
        stars.forEach((star, index) => {
            if (index < rating) {
                star.classList.add('active');
            } else {
                star.classList.remove('active');
            }
        });
    }

    function updateStarDisplay() {
        highlightStars(selectedRating);
        if (ratingText) {
            ratingText.textContent = `${selectedRating} Yıldız`;
        }
    }

    updateStarDisplay();
}

function initializePhotoUpload() {
    const photoUploadArea = document.getElementById('photoUploadArea');
    const photoInput = document.getElementById('photoInput');
    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');

    if (photoUploadArea && photoInput) {
        photoUploadArea.addEventListener('click', function() {
            photoInput.click();
        });

        photoInput.addEventListener('change', function() {
            handleFileSelection(this.files);
        });

        photoUploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('dragover');
        });

        photoUploadArea.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
        });

        photoUploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
            handleFileSelection(e.dataTransfer.files);
        });
    }

    function handleFileSelection(files) {
        Array.from(files).forEach(file => {
            if (file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
                addPhotoToUpload(file);
            } else {
                showAlert('Geçersiz dosya formatı veya boyutu (Max 5MB, sadece resim)', 'error');
            }
        });
    }

    function addPhotoToUpload(file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const photoId = Date.now().toString();
            uploadedPhotos.push({
                id: photoId,
                file: file,
                url: e.target.result
            });

            displayUploadedPhoto(photoId, e.target.result);
        };
        reader.readAsDataURL(file);
    }

    function displayUploadedPhoto(photoId, url) {
        if (uploadedPhotosContainer) {
            const photoElement = document.createElement('div');
            photoElement.className = 'photo-item';
            photoElement.setAttribute('data-photo-id', photoId);

            photoElement.innerHTML = `
                <img src="${url}" alt="Uploaded photo">
                <button class="photo-remove" onclick="removePhoto('${photoId}')">
                    <i class="fas fa-times"></i>
                </button>
            `;

            uploadedPhotosContainer.appendChild(photoElement);
        }
    }
}

function removePhoto(photoId) {
    uploadedPhotos = uploadedPhotos.filter(photo => photo.id !== photoId);

    const photoElement = document.querySelector(`[data-photo-id="${photoId}"]`);
    if (photoElement) {
        photoElement.remove();
    }
}

function initializeDeliveryOptions() {
    // Load delivery options from admin settings
    loadDeliveryOptions();

    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');

    deliveryOptions.forEach(option => {
        option.addEventListener('change', function() {
            selectedDelivery = this.value;
            updatePrice();
        });
    });
}

function loadDeliveryOptions() {
    const deliveryContainer = document.querySelector('.delivery-options');
    if (!deliveryContainer) return;

    // Get delivery options from admin panel
    const adminDeliveryOptions = localStorage.getItem('admin-delivery-data');
    const dashboardDeliveryOptions = localStorage.getItem('dashboard-delivery-options');

    let deliveryOptions = [];

    if (dashboardDeliveryOptions) {
        deliveryOptions = JSON.parse(dashboardDeliveryOptions);
    } else if (adminDeliveryOptions) {
        // Fallback to admin delivery options if dashboard options not set
        const allOptions = JSON.parse(adminDeliveryOptions);
        deliveryOptions = allOptions.filter(opt => opt.active);
    } else {
        // Default delivery options if none exist
        deliveryOptions = [
            { id: 1, duration: '24 Saat', price: 20, description: 'Express teslimat', isDefault: false, active: true },
            { id: 2, duration: '3 Gün', price: 0, description: 'Standart teslimat', isDefault: true, active: true }
        ];
    }

    // Clear existing options
    deliveryContainer.innerHTML = '';

    // Add options from delivery settings
    deliveryOptions.forEach((option, index) => {
        const deliveryDiv = document.createElement('div');
        deliveryDiv.className = 'delivery-option';

        const optionValue = option.duration.toLowerCase().includes('24') || option.duration.toLowerCase().includes('saat') ? '24h' : '3days';
        const isChecked = option.isDefault || (index === 0 && !deliveryOptions.some(opt => opt.isDefault));

        const priceText = option.price > 0 ? `+$${option.price}` : option.description;

        deliveryDiv.innerHTML = `
            <input type="radio" name="delivery" value="${optionValue}" id="delivery${option.id}" ${isChecked ? 'checked' : ''}>
            <label for="delivery${option.id}">${option.duration}</label>
            <span class="delivery-price">${priceText}</span>
        `;

        deliveryContainer.appendChild(deliveryDiv);

        if (isChecked) {
            selectedDelivery = optionValue;
        }
    });

    console.log('🚚 Dashboard teslimat seçenekleri güncellendi:', deliveryOptions.length, 'seçenek yüklendi');
}

// Package price calculation and UI update
function setupPriceCalculator() {
    const commentCountSelect = document.getElementById('commentCount');

    if (commentCountSelect) {
        // Load packages from admin settings
        loadPackageOptions();

        commentCountSelect.addEventListener('change', function() {
            updatePrice();
        });
    }

    updatePrice();
}

function loadPackageOptions() {
    const commentCountSelect = document.getElementById('commentCount');
    if (!commentCountSelect) return;

    // Get packages from admin panel
    const adminPackages = localStorage.getItem('admin-packages-data');
    const dashboardPackages = localStorage.getItem('dashboard-packages');

    let packages = [];

    if (dashboardPackages) {
        packages = JSON.parse(dashboardPackages);
    } else if (adminPackages) {
        // Fallback to admin packages if dashboard packages not set
        const allPackages = JSON.parse(adminPackages);
        packages = allPackages.filter(pkg => pkg.active);
    } else {
        // Default packages if none exist
        packages = [
            { id: 1, count: 5, price: 40, discount: 0 },
            { id: 2, count: 10, price: 80, discount: 0 },
            { id: 3, count: 15, price: 114, originalPrice: 120, discount: 5 },
            { id: 4, count: 20, price: 160, discount: 0 },
            { id: 5, count: 25, price: 180, originalPrice: 200, discount: 10 },
            { id: 6, count: 30, price: 204, originalPrice: 240, discount: 15 }
        ];
    }

    // Clear existing options
    commentCountSelect.innerHTML = '';

    // Add options from packages
    packages.forEach((pkg, index) => {
        const option = document.createElement('option');
        option.value = pkg.count;
        option.setAttribute('data-price', pkg.price);
        option.setAttribute('data-original-price', pkg.originalPrice || pkg.price);
        option.setAttribute('data-discount', pkg.discount);

        let optionText = `${pkg.count} Yorum - $${pkg.price}`;

        if (pkg.discount > 0) {
            optionText += ` (%${pkg.discount} İndirim: $${pkg.originalPrice})`;
        }

        option.textContent = optionText;

        // Select first option by default
        if (index === 0) {
            option.selected = true;
        }

        commentCountSelect.appendChild(option);
    });

    console.log('📦 Dashboard paket seçenekleri güncellendi:', packages.length, 'paket yüklendi');
}

// Listen for package updates from admin panel
window.addEventListener('packagesUpdated', function(event) {
    console.log('📦 Admin panelden paket güncellemesi alındı');
    loadPackageOptions();
    updatePrice();
});

// Listen for delivery options updates from admin panel
window.addEventListener('deliveryOptionsUpdated', function(event) {
    console.log('🚚 Admin panelden teslimat seçenekleri güncellemesi alındı');
    loadDeliveryOptions();
    updatePrice();
});


function updatePrice() {
    const commentCountSelect = document.getElementById('commentCount');
    if (!commentCountSelect) return;

    const selectedOption = commentCountSelect.options[commentCountSelect.selectedIndex];
    if (!selectedOption) return;

    const commentCount = parseInt(selectedOption.value);
    const packagePrice = parseFloat(selectedOption.getAttribute('data-price'));
    const originalPrice = parseFloat(selectedOption.getAttribute('data-original-price'));
    const discountPercent = parseInt(selectedOption.getAttribute('data-discount')) || 0;

    let basePrice = packagePrice;
    let discountAmount = 0;

    if (discountPercent > 0 && originalPrice > packagePrice) {
        discountAmount = originalPrice - packagePrice;
    }

    const deliveryRadios = document.querySelectorAll('input[name="delivery"]:checked');
    const selectedDelivery = deliveryRadios[0]?.value || '3days';

    // Get delivery price from admin settings
    let deliveryPrice = 0;
    const adminDeliveryOptions = localStorage.getItem('admin-delivery-data');
    if (adminDeliveryOptions) {
        const deliveryOptions = JSON.parse(adminDeliveryOptions);
        const selectedDeliveryOption = deliveryOptions.find(opt => {
            const optionValue = opt.duration.toLowerCase().includes('24') || opt.duration.toLowerCase().includes('saat') ? '24h' : '3days';
            return optionValue === selectedDelivery && opt.active;
        });
        deliveryPrice = selectedDeliveryOption ? selectedDeliveryOption.price : 0;
    } else {
        // Fallback to default pricing
        deliveryPrice = selectedDelivery === '24h' ? 20 : 0;
    }

    const totalPrice = basePrice + deliveryPrice;

    const basePriceElement = document.getElementById('basePrice');
    const deliveryPriceElement = document.getElementById('deliveryPrice');
    const totalPriceElement = document.getElementById('totalPrice');
    const discountElement = document.getElementById('discountPrice');
    const discountRowElement = document.getElementById('discountRow');

    if (basePriceElement) {
        if (discountPercent > 0 && originalPrice > packagePrice) {
            basePriceElement.innerHTML = `<span style="text-decoration: line-through; color: #a0a0a0;">$${originalPrice}</span> $${basePrice}`;
        } else {
            basePriceElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${(basePrice / commentCount).toFixed(2)}) - $${basePrice}`;
        }
    }

    if (discountElement && discountRowElement) {
        if (discountPercent > 0 && discountAmount > 0) {
            discountElement.textContent = `-$${discountAmount} (%${discountPercent} indirim)`;
            discountRowElement.style.display = 'flex';
        } else {
            discountRowElement.style.display = 'none';
        }
    }

    if (deliveryPriceElement) {
        deliveryPriceElement.textContent = `$${deliveryPrice}`;
    }

    if (totalPriceElement) {
        totalPriceElement.textContent = `$${totalPrice}`;
    }
}

function initializeSubmitButton() {
    const submitBtn = document.querySelector('.rating-submit-btn');
    if (submitBtn) {
        submitBtn.addEventListener('click', async function(e) {
            e.preventDefault();
            await handleOrderSubmission();
        });
    }
}

async function handleOrderSubmission() {
    const productUrl = document.getElementById('productUrl')?.value?.trim();
    const customComment = document.getElementById('customComment')?.value?.trim();
    const keywords = document.getElementById('keywords')?.value?.trim();
    const commentCount = document.getElementById('commentCount')?.value;
    const deliveryOption = document.querySelector('input[name="delivery"]:checked')?.value;

    if (!selectedPlatform) {
        showAlert('Lütfen bir platform seçin!', 'error');
        return;
    }

    if (!productUrl) {
        showAlert('Lütfen ürün URL\'si girin!', 'error');
        return;
    }

    if (!customComment) {
        showAlert('Lütfen bir yorum yazın!', 'error');
        return;
    }

    const submitBtn = document.querySelector('.rating-submit-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sipariş Oluşturuluyor...';
    submitBtn.disabled = true;

    try {
        const totalPrice = document.getElementById('totalPrice')?.textContent?.replace('$', '') || '0';
        const token = localStorage.getItem('trustreviewz_token');

        if (!token) {
            throw new Error('Oturum süresi dolmuş, lütfen tekrar giriş yapın');
        }

        const orderData = {
            platform: selectedPlatform,
            productUrl: productUrl,
            commentCount: parseInt(commentCount),
            rating: selectedRating,
            customComment: customComment,
            keywords: keywords || '',
            deliveryOption: deliveryOption,
            totalPrice: parseFloat(totalPrice)
        };

        console.log('📦 API\'ye sipariş gönderiliyor:', orderData);

        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderData)
        }).catch(error => {
            console.error('Network error:', error);
            throw new Error('Ağ bağlantısı hatası: ' + error.message);
        });

        console.log('📦 API Response Status:', response.status);

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'Bilinmeyen hata' }));
            throw new Error(errorData.error || `HTTP ${response.status} hatası`);
        }

        const result = await response.json();
        console.log('✅ Sipariş API\'den başarılı:', result);

        const userData = getUserData();

        const localOrder = {
            id: result.order.id,
            platform: selectedPlatform,
            productUrl: productUrl,
            customComment: customComment,
            keywords: keywords,
            commentCount: parseInt(commentCount),
            rating: selectedRating,
            delivery: deliveryOption,
            totalPrice: totalPrice,
            status: 'pending',
            createdAt: result.order.created_at,
            progress: 0,
            user_id: result.order.user_id,
            user: result.order.user || userData.name,
            userEmail: result.order.user_email || userData.email,
            email: userData.email
        };

        const userOrders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        userOrders.unshift(localOrder);
        localStorage.setItem('userOrders', JSON.stringify(userOrders));

        await syncOrderToAdmin(localOrder);

        // Sipariş bildirimi ekle
        addOrderNotification(localOrder);

        showAlert('Sipariş başarıyla oluşturuldu! 🎉', 'success');
        showPaymentWhatsAppPopup(localOrder, totalPrice);

        updateOrdersDisplay();
        updateSpentBudget();
        resetRatingForm();

        setTimeout(() => {
            showSection('orders');
            updateNavigation('orders');
            showAlert('Siparişinizi "Siparişlerim" bölümünde görüntüleyebilirsiniz!', 'info');
        }, 2000);

    } catch (error) {
        console.error('❌ Sipariş oluşturma hatası:', error);

        if (error.message.includes('Oturum')) {
            showAlert('Oturum süresi dolmuş. Ana sayfaya yönlendiriliyorsunuz...', 'error');
            setTimeout(() => {
                window.location.href = 'auth.html?force=true';
            }, 2000);
        } else {
            showAlert('Sipariş oluşturulamadı: ' + error.message, 'error');
        }
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

// Admin paneline sipariş senkronizasyon fonksiyonu
async function syncOrderToAdmin(orderData) {
    try {
        console.log('🔄 Sipariş admin paneline senkronize ediliyor:', orderData.id);

        const adminOrders = JSON.parse(localStorage.getItem('admin-orders') || '[]');

        const existingOrderIndex = adminOrders.findIndex(order => order.id === orderData.id);

        if (existingOrderIndex !== -1) {
            adminOrders[existingOrderIndex] = { ...adminOrders[existingOrderIndex], ...orderData };
        } else {
            adminOrders.unshift(orderData);
        }

        localStorage.setItem('admin-orders', JSON.stringify(adminOrders));

        const syncSignal = {
            action: 'order-created',
            order: orderData,
            timestamp: Date.now()
        };
        localStorage.setItem('admin-order-sync', JSON.stringify(syncSignal));

        console.log('✅ Sipariş admin paneline senkronize edildi');

    } catch (error) {
        console.error('❌ Admin senkronizasyon hatası:', error);
    }
}


function updateNavigation(sectionName) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    const targetNavItem = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
    if (targetNavItem) {
        targetNavItem.classList.add('active');
    }

    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');
    mobileNavItems.forEach(item => item.classList.remove('active'));
    const targetMobileNavItem = document.querySelector(`.mobile-nav-item[data-section="${sectionName}"]`);
    if (targetMobileNavItem) {
        targetMobileNavItem.classList.add('active');
    }
}

function resetRatingForm() {
    const productUrl = document.getElementById('productUrl');
    const customComment = document.getElementById('customComment');
    const keywords = document.getElementById('keywords');
    const commentCount = document.getElementById('commentCount');
    const productInfoPreview = document.getElementById('productInfoPreview');
    const fetchProductBtn = document.getElementById('fetchProductBtn');

    if (productUrl) productUrl.value = '';
    if (customComment) customComment.value = '';
    if (keywords) keywords.value = '';
    if (commentCount) commentCount.selectedIndex = 0;

    const platformOptions = document.querySelectorAll('.platform-option');
    platformOptions.forEach(option => option.classList.remove('active'));
    selectedPlatform = null;

    if (fetchProductBtn) {
        fetchProductBtn.style.display = 'none';
    }

    if (productInfoPreview) {
        productInfoPreview.style.display = 'none';
        productInfoPreview.innerHTML = '';
    }

    selectedRating = 5;
    const stars = document.querySelectorAll('.star-rating i');
    stars.forEach((star, index) => {
        if (index < 5) {
            star.classList.add('active');
        } else {
            star.classList.remove('active');
        }
    });
    const ratingText = document.querySelector('.rating-text');
    if (ratingText) ratingText.textContent = '5 Yıldız';

    const deliveryRadios = document.querySelectorAll('input[name="delivery"]');
    deliveryRadios.forEach(radio => {
        if (radio.value === '3days') {
            radio.checked = true;
        } else {
            radio.checked = false;
        }
    });
    selectedDelivery = '3days';

    const uploadedPhotosContainer = document.getElementById('uploadedPhotos');
    if (uploadedPhotosContainer) {
        uploadedPhotosContainer.innerHTML = '';
    }
    uploadedPhotos = [];

    updatePrice();
}

function initializePlatformChart() {
    const ctx = document.getElementById('platformChart');
    if (ctx && typeof Chart !== 'undefined') {
        try {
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
            console.log('✅ Platform chart başarıyla oluşturuldu');
        } catch (error) {
            console.log('📊 Platform chart oluşturulamadı (normal - element yok)');
        }
    } else {
        console.log('📊 Platform chart elementi bulunamadı (normal)');
    }
}

function initializeSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            console.log('🔍 Arama yapılıyor:', searchTerm);
        });
    }
}

function initializeMobileNavigation() {
    console.log('📱 Mobil navigasyon hazır');
}

function updateDashboardStats() {
    console.log('📊 Dashboard istatistikleri güncelleniyor...');
    updateSpentBudget();
}

function updateSpentBudget() {
    try {
        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');

        if (!Array.isArray(orders)) {
            console.warn('⚠️ Orders verisi array değil, boş array kullanılıyor');
            localStorage.setItem('userOrders', JSON.stringify([]));
            updateStatCard(1, 0, 'Toplam Yorumlar', 'fas fa-comment');
            updateStatCard(2, '0.0', 'Ortalama Rating', 'fas fa-star');
            updateStatCard(3, '$0', 'Bu Ay Harcanan', 'fas fa-credit-card');
            return;
        }

        let totalSpent = 0;
        let totalComments = 0;
        let completedOrders = 0;
        let pendingOrders = 0;
        let totalProducts = 0;
        let allTimeComments = 0;

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const platforms = { etsy: 0, ebay: 0, fiverr: 0 };

        orders.forEach((order, index) => {
            try {
                if (!order || typeof order !== 'object') {
                    console.warn(`⚠️ Geçersiz sipariş verisi index ${index}:`, order);
                    return;
                }

                const orderDate = new Date(order.createdAt || order.timestamp || Date.now());
                const price = parseFloat(order.totalPrice || 0);
                const comments = parseInt(order.commentCount || 0);

                if (order.platform && platforms.hasOwnProperty(order.platform)) {
                    platforms[order.platform]++;
                }

                if (order.status === 'completed') completedOrders++;
                if (order.status === 'pending' || order.status === 'processing') pendingOrders++;

                totalProducts++;
                allTimeComments += comments;

                if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
                    totalSpent += price;
                    totalComments += comments;
                }

            } catch (orderError) {
                console.error(`❌ Sipariş ${index} işleme hatası:`, orderError, order);
            }
        });

        updateStatCard(1, allTimeComments, 'Toplam Yorumlar', 'fas fa-comment');
        updateStatCard(2, calculateAverageRating(orders).toFixed(1), 'Ortalama Rating', 'fas fa-star');
        updateStatCard(3, `$${totalSpent.toFixed(0)}`, 'Bu Ay Harcanan', 'fas fa-credit-card');

        addDashboardStats({
            totalProducts,
            completedOrders,
            pendingOrders,
            platforms,
            totalSpent: orders.reduce((sum, order) => sum + parseFloat(order.totalPrice || 0), 0)
        });

        console.log('💰 Dashboard istatistikleri güncellendi:', {
            totalSpent,
            allTimeComments,
            totalProducts,
            completedOrders,
            pendingOrders
        });

    } catch (error) {
        console.error('❌ Budget güncelleme hatası:', error);
        updateStatCard(1, 0, 'Toplam Yorumlar', 'fas fa-comment');
        updateStatCard(2, '0.0', 'Ortalama Rating', 'fas fa-star');
        updateStatCard(3, '$0', 'Bu Ay Harcanan', 'fas fa-credit-card');
    }
}

function updateStatCard(index, value, label, icon) {
    try {
        const statCard = document.querySelector(`.stat-card:nth-child(${index})`);
        if (statCard) {
            const numberEl = statCard.querySelector('.stat-number');
            const labelEl = statCard.querySelector('.stat-label');
            const iconEl = statCard.querySelector('.stat-icon i');

            if (numberEl) numberEl.textContent = value || '0';
            if (labelEl) labelEl.textContent = label || '';
            if (iconEl) iconEl.className = icon || 'fas fa-question';
        } else {
            console.warn(`⚠️ Stat card bulunamadı: ${index}`);
        }
    } catch (error) {
        console.error(`❌ Stat card ${index} güncelleme hatası:`, error);
    }
}

function calculateAverageRating(orders) {
    if (orders.length === 0) return 0;
    const totalRating = orders.reduce((sum, order) => sum + (parseFloat(order.rating || 5)), 0);
    return totalRating / orders.length;
}

function addDashboardStats(stats) {
    const dashboardSection = document.getElementById('dashboard');
    if (!dashboardSection) return;

    let existingExtra = dashboardSection.querySelector('.extra-stats-grid');
    if (existingExtra) existingExtra.remove();

    let existingPlatform = dashboardSection.querySelector('.platform-summary');
    if (existingPlatform) existingPlatform.remove();

    const extraStatsHTML = `
        <div class="extra-stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0;">
            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-comment"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.allTimeComments}</h3>
                    <p class="stat-label">Toplam Yorumlar</p>
                    <span class="stat-change neutral">Tüm zamanlar</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-star"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${calculateAverageRating(JSON.parse(localStorage.getItem('userOrders') || '[]')).toFixed(1)}</h3>
                    <p class="stat-label">Ortalama Rating</p>
                    <span class="stat-change positive">+${calculateAverageRating(JSON.parse(localStorage.getItem('userOrders') || '[]')).toFixed(1)}</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-credit-card"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">$${stats.totalSpent.toFixed(0)}</h3>
                    <p class="stat-label">Bu Ay Harcanan</p>
                    <span class="stat-change positive">Tüm zamanlar</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-box"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.totalProducts}</h3>
                    <p class="stat-label">Toplam Sipariş</p>
                    <span class="stat-change neutral">Tüm zamanlar</span>
                </div>
            </div>
        </div>

        <div class="platform-summary" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 24px; margin: 20px 0;">
            <h3 style="color: #ffffff; margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-chart-pie" style="color: #00d4aa;"></i>
                Platform Dağılımı
            </h3>
            <div style="background: rgba(0, 212, 170, 0.1); border-radius: 12px; padding: 20px;">
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; margin-bottom: 16px;">
                    <div style="background: rgba(255, 165, 0, 0.1); border: 1px solid rgba(255, 165, 0, 0.3); border-radius: 8px; padding: 12px; text-align: center;">
                        <i class="fas fa-shopping-bag" style="font-size: 24px; color: #ffa500; margin-bottom: 8px;"></i>
                        <div style="color: #ffffff; font-weight: 700; font-size: 18px;">${stats.platforms.etsy || 0}</div>
                        <div style="color: #ffa500; font-size: 12px; font-weight: 600;">Etsy Siparişi</div>
                    </div>
                    <div style="background: rgba(0, 123, 255, 0.1); border: 1px solid rgba(0, 123, 255, 0.3); border-radius: 8px; padding: 12px; text-align: center;">
                        <i class="fas fa-gavel" style="font-size: 24px; color: #007bff; margin-bottom: 8px;"></i>
                        <div style="color: #ffffff; font-weight: 700; font-size: 18px;">${stats.platforms.ebay || 0}</div>
                        <div style="color: #007bff; font-size: 12px; font-weight: 600;">eBay Siparişi</div>
                    </div>
                    <div style="background: rgba(40, 167, 69, 0.1); border: 1px solid rgba(40, 167, 69, 0.3); border-radius: 8px; padding: 12px; text-align: center;">
                        <i class="fas fa-briefcase" style="font-size: 24px; color: #28a745; margin-bottom: 8px;"></i>
                        <div style="color: #ffffff; font-weight: 700; font-size: 18px;">${stats.platforms.fiverr || 0}</div>
                        <div style="color: #28a745; font-size: 12px; font-weight: 600;">Fiverr Siparişi</div>
                    </div>
                </div>
                <div style="text-align: center; color: #a0a0a0; font-size: 13px; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 12px;">
                    <i class="fas fa-info-circle" style="margin-right: 6px;"></i>
                    Toplam ${(stats.platforms.etsy || 0) + (stats.platforms.ebay || 0) + (stats.platforms.fiverr || 0)} platform siparişi
                </div>
            </div>
        </div>
    `;

    const statsGrid = dashboardSection.querySelector('.stats-grid');
    if (statsGrid) {
        statsGrid.insertAdjacentHTML('afterend', extraStatsHTML);
    }
}

function loadOrdersData() {
    console.log('📦 Sipariş verileri yükleniyor...');
    updateOrdersDisplay();

    // "Yeni Sipariş Ver" butonlarını yeniden bağla
    setTimeout(() => {
        const newOrderButtons = document.querySelectorAll('button[data-section="rating-maker"]');
        newOrderButtons.forEach(btn => {
            // Önceki event listener'ları temizle
            btn.removeEventListener('click', handleNewOrderClick);
            btn.addEventListener('click', handleNewOrderClick);
        });
    }, 100);
}

function handleNewOrderClick(e) {
    e.preventDefault();
    e.stopPropagation();

    console.log('🆕 Yeni sipariş butonu tıklandı');

    // Rating maker bölümüne geç
    showSection('rating-maker');

    // Navigasyonu güncelle
    const navItems = document.querySelectorAll('.nav-item');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item');

    navItems.forEach(item => item.classList.remove('active'));
    mobileNavItems.forEach(item => item.classList.remove('active'));

    const ratingMakerNav = document.querySelector('.nav-item[data-section="rating-maker"]');
    const ratingMakerMobileNav = document.querySelector('.mobile-nav-item[data-section="rating-maker"]');

    if (ratingMakerNav) ratingMakerNav.classList.add('active');
    if (ratingMakerMobileNav) ratingMakerMobileNav.classList.add('active');

    // Sayfa başlığını güncelle
    const pageTitle = document.querySelector('.page-title');
    if (pageTitle) pageTitle.textContent = 'Yorum & Rating Yap';

    console.log('✅ Rating maker bölümüne başarıyla yönlendirildi');
}

function updateOrdersDisplay() {
    try {
        let orders = [];
        try {
            const ordersData = localStorage.getItem('userOrders');
            if (ordersData && ordersData !== 'null' && ordersData !== 'undefined') {
                orders = JSON.parse(ordersData);
                if (!Array.isArray(orders)) {
                    console.warn('⚠️ Orders verisi array değil, boş array kullanılıyor');
                    orders = [];
                    localStorage.setItem('userOrders', JSON.stringify([]));
                }
            }
        } catch (parseError) {
            console.error('❌ Orders parse hatası:', parseError);
            orders = [];
            localStorage.setItem('userOrders', JSON.stringify([]));
        }

        const ordersContainer = document.querySelector('.orders-container');
        const emptyOrders = document.querySelector('.empty-orders');

        if (orders.length === 0) {
            if (emptyOrders) emptyOrders.style.display = 'block';
            if (ordersContainer) ordersContainer.innerHTML = '';
            return;
        }

        if (emptyOrders) emptyOrders.style.display = 'none';

        const userData = getUserData();

        let ordersHTML = '';
        orders.forEach(order => {
            const orderId = order.id || 'Sipariş #' + Date.now();
            const statusText = getStatusText(order.status || 'pending');
            const statusClass = getStatusClass(order.status || 'pending');
            const platformIcon = getPlatformIcon(order.platform || 'etsy');
            const orderDate = new Date(order.createdAt).toLocaleDateString('tr-TR');
            const progress = order.progress !== undefined ? order.progress : 0;

            const orderUser = order.user || order.userEmail?.split('@')[0] || userData.name || 'Kullanıcı';
            const orderUserEmail = order.userEmail || order.email || userData.email || 'Email bulunamadı';

            ordersHTML += `
                <div class="order-card" data-order-id="${orderId}">
                    <div class="order-header">
                        <div class="order-info">
                            <h4>Sipariş ${orderId}</h4>
                            <div class="order-user-info" style="margin: 0.5rem 0; padding: 0.5rem; background: rgba(0, 212, 170, 0.05); border-radius: 6px;">
                                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                                    <i class="fas fa-user" style="color: #00d4aa; font-size: 0.8rem;"></i>
                                    <span style="color: #ffffff; font-weight: 600; font-size: 0.9rem;">${orderUser}</span>
                                </div>
                                ${orderUserEmail ? `
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <i class="fas fa-envelope" style="color: #a0a0a0; font-size: 0.7rem;"></i>
                                    <span style="color: #a0a0a0; font-size: 0.8rem;">${orderUserEmail}</span>
                                </div>
                                ` : ''}
                            </div>
                            <div class="order-platform">
                                <i class="${platformIcon}"></i>
                                <span>${order.platform.toUpperCase()}</span>
                            </div>
                        </div>
                        <div class="order-status">
                            <span class="status ${statusClass}">${statusText}</span>
                        </div>
                    </div>

                    <div class="order-details">
                        <div class="order-detail-row">
                            <span class="detail-label">Ürün URL:</span>
                            <span class="detail-value">${order.productUrl}</span>
                        </div>
                        <div class="order-detail-row">
                            <span class="detail-label">Yorum Sayısı:</span>
                            <span class="detail-value">${order.commentCount || order.comment_count || 0} yorum</span>
                        </div>
                        <div class="order-detail-row">
                            <span class="detail-label">Rating:</span>
                            <span class="detail-value">${order.rating} yıldız</span>
                        </div>
                        <div class="order-detail-row">
                            <span class="detail-label">Teslimat:</span>
                            <span class="detail-value">${getDeliveryText(order.delivery)}</span>
                        </div>
                        <div class="order-detail-row">
                            <span class="detail-label">Tutar:</span>
                            <span class="detail-value">$${order.totalPrice}</span>
                        </div>
                        <div class="order-detail-row">
                            <span class="detail-label">Tarih:</span>
                            <span class="detail-value">${orderDate}</span>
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

                    <div class="order-actions">
                        <button class="btn-details" data-order-id="${order.id}" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; transition: all 0.3s ease; text-decoration: none; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                            <i class="fas fa-eye"></i>
                            Detaylar
                        </button>
                        <button class="btn-download-report btn-outline btn-small" data-order-id="${order.id}">
                            <i class="fas fa-download"></i>
                            Rapor
                        </button>
                    </div>
                </div>
            `;
        });

        if (ordersContainer) {
            ordersContainer.innerHTML = ordersHTML;

            // Add event listeners for order action buttons
            const detailButtons = ordersContainer.querySelectorAll('.btn-details');
            const downloadButtons = ordersContainer.querySelectorAll('.btn-download-report');

            detailButtons.forEach(btn => {
                const orderId = btn.getAttribute('data-order-id');
                console.log('🔗 Event listener ekleniyor, Order ID:', orderId);
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('🖱️ Detay butonu tıklandı, Order ID:', orderId);
                    viewOrderDetails(orderId);
                });
            });

            downloadButtons.forEach(btn => {
                const orderId = btn.getAttribute('data-order-id');
                btn.addEventListener('click', function() {
                    downloadOrderReport(orderId);
                });
            });
        }

        updateOrderStats(orders);
    } catch (error) {
        console.error('❌ Sipariş görüntüleme hatası:', error);
        showAlert('Siparişler yüklenirken hata oluştu', 'error');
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

function getDeliveryText(delivery) {
    const deliveryMap = {
        '24h': '24 Saat (Express)',
        '3days': '3 Gün (Standart)'
    };
    return deliveryMap[delivery] || 'Standart';
}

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

function updateOrderStats(orders) {
    const total = orders.length;
    const processing = orders.filter(o => o.status === 'processing').length;
    const completed = orders.filter(o => o.status === 'completed').length;
    const cancelled = orders.filter(o => o.status === 'cancelled').length;

    const statCards = document.querySelectorAll('.order-stat-card h3');
    if (statCards[0]) statCards[0].textContent = total;
    if (statCards[1]) statCards[1].textContent = processing;
    if (statCards[2]) statCards[2].textContent = completed;
    if (statCards[3]) statCards[3].textContent = cancelled;
}

function viewOrderDetails(orderId) {
    console.log('🔍 Sipariş detayı görüntüleniyor:', orderId);

    try {
        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        console.log('📦 Mevcut siparişler:', orders.map(o => ({ id: o.id, type: typeof o.id })));
        console.log('🔎 Aranan sipariş ID:', orderId, 'type:', typeof orderId);
        
        // ID'leri string olarak karşılaştır
        const order = orders.find(o => String(o.id) === String(orderId));

        if (!order) {
            console.error('❌ Sipariş bulunamadı! Aranan ID:', orderId);
            console.error('❌ Mevcut sipariş ID\'leri:', orders.map(o => o.id));
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        console.log('✅ Sipariş bulundu:', order);
        showOrderDetailsModal(order);
    } catch (error) {
        console.error('❌ Sipariş detayı yükleme hatası:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu', 'error');
    }
}

function showOrderDetailsModal(order) {
    const modalHTML = `
        <style>
            @keyframes fadeIn {
                from { opacity: 0; transform: scale(0.9); }
                to { opacity: 1; transform: scale(1); }
            }
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.5; }
            }
        </style>
        <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 95%; max-width: 900px; max-height: 95vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 1.5rem 2rem; border-bottom: 2px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between; background: rgba(0, 212, 170, 0.05);">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.75rem; font-size: 1.25rem;">
                        <i class="fas fa-receipt" style="color: #00d4aa;"></i> 
                        Sipariş Detayları - #${order.id}
                    </h3>
                    <button class="order-details-close-btn" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer; padding: 0.5rem; border-radius: 50%; transition: all 0.3s ease;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <div class="order-details-grid" style="display: grid; gap: 1.5rem;">

                        <!-- Genel Bilgiler -->
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-info-circle"></i> Genel Bilgiler
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem; align-items: center;">
                                    <strong style="color: #a0a0a0;">Sipariş ID:</strong>
                                    <span style="color: #ffffff; font-family: monospace;">${order.id}</span>

                                    <strong style="color: #a0a0a0;">Platform:</strong>
                                    <span style="color: #ffffff; display: flex; align-items: center; gap: 0.5rem;">
                                        <i class="${getPlatformIcon(order.platform)}" style="color: #00d4aa;"></i>
                                        ${order.platform?.toUpperCase() || 'N/A'}
                                    </span>

                                    <strong style="color: #a0a0a0;">Durum:</strong>
                                    <span class="status ${getStatusClass(order.status)}" style="padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; font-weight: 600;">${getStatusText(order.status)}</span>

                                    <strong style="color: #a0a0a0;">Oluşturma Tarihi:</strong>
                                    <span style="color: #ffffff;">${new Date(order.createdAt).toLocaleString('tr-TR')}</span>

                                    <strong style="color: #a0a0a0;">Toplam Tutar:</strong>
                                    <span style="color: #00d4aa; font-weight: 700; font-size: 1.1rem;">$${order.totalPrice}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Ürün Bilgileri -->
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-box"></i> Ürün Bilgileri
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="margin-bottom: 1rem;">
                                    <strong style="color: #a0a0a0;">Ürün URL:</strong>
                                    <div style="margin-top: 0.5rem;">
                                        <a href="${order.productUrl}" target="_blank" style="color: #17a2b8; text-decoration: none; word-break: break-all; display: block; padding: 0.5rem; background: rgba(23, 162, 184, 0.1); border-radius: 4px; border: 1px solid rgba(23, 162, 184, 0.3);">
                                            ${order.productUrl}
                                        </a>
                                    </div>
                                </div>

                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                    <div>
                                        <strong style="color: #a0a0a0;">Yorum Sayısı:</strong>
                                        <div style="color: #ffffff; font-size: 1.1rem; font-weight: 600;">${order.commentCount || order.comment_count || 0} yorum</div>
                                    </div>

                                    <div>
                                        <strong style="color: #a0a0a0;">Rating:</strong>
                                        <div style="color: #ffffff; font-size: 1.1rem;">
                                            ${'★'.repeat(order.rating || 0)}${'☆'.repeat(5 - (order.rating || 0))} (${order.rating}/5)
                                        </div>
                                    </div>

                                    <div>
                                        <strong style="color: #a0a0a0;">Teslimat:</strong>
                                        <div style="color: #ffffff; font-weight: 600;">${getDeliveryText(order.delivery)}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Yorum Bilgileri -->
                        ${order.customComment ? `
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-comment"></i> Özel Yorum
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <p style="color: #ffffff; line-height: 1.6; margin: 0; font-style: italic;">
                                    "${order.customComment}"
                                </p>
                            </div>
                        </div>
                        ` : ''}

                        <!-- Anahtar Kelimeler -->
                        ${order.keywords ? `
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-tags"></i> Anahtar Kelimeler
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <p style="color: #ffffff; margin: 0;">${order.keywords}</p>
                            </div>
                        </div>
                        ` : ''}

                        <!-- İlerleme Durumu -->
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-chart-line"></i> İlerleme Durumu
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div class="progress-info" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                                    <span style="color: #a0a0a0;">İlerleme</span>
                                    <span style="color: #ffffff; font-weight: 600;">${order.progress || 0}%</span>
                                </div>
                                <div class="progress-bar" style="width: 100%; height: 12px; background: rgba(51, 51, 68, 0.4); border-radius: 6px; overflow: hidden;">
                                    <div class="progress-fill" style="width: ${order.progress || 0}%; height: 100%; background: linear-gradient(90deg, #00d4aa, #667eea); transition: width 0.3s ease;"></div>
                                </div>
                                <div style="margin-top: 0.5rem; color: #a0a0a0; font-size: 0.9rem;">
                                    ${(order.progress || 0) >= 100 ? '🎉 Sipariş tamamlandı!' :
                                      (order.progress || 0) >= 75 ? '🔄 Son aşamada...' :
                                      (order.progress || 0) >= 50 ? '⚡ Hızla ilerliyor...' :
                                      (order.progress || 0) >= 25 ? '🚀 İşlem başladı...' :
                                      '⏳ Sipariş beklemede...'}
                                </div>
                            </div>
                        </div>

                        <!-- Kargo Takip Bilgileri -->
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
                                        <div style="color: #ffffff; font-weight: 600;">${getShippingStatusText(order.shipping_status || 'not_shipped')}</div>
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

                        <!-- Manuel Bilgi Girişi -->
                        ${(order.comment_count || order.commentCount) > 0 ? `
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-edit"></i> Manuel Bilgi Girişi
                                <span style="background: rgba(0, 212, 170, 0.15); color: #00d4aa; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">
                                    ${order.comment_count || order.commentCount} Yorum
                                </span>
                            </h4>
                            <div style="background: rgba(0, 212, 170, 0.05); border: 1px solid rgba(0, 212, 170, 0.2); border-radius: 8px; padding: 1.5rem;">
                                ${(() => {
                                    const commentCount = order.comment_count || order.commentCount;
                                    let html = '';
                                    for (let i = 1; i <= commentCount; i++) {
                                        const existingDetail = order.comment_details ? 
                                            order.comment_details.find(detail => detail.comment_index === i) : null;
                                        
                                        const hasData = existingDetail?.order_number || existingDetail?.tracking_number;
                                        const borderColor = hasData ? 'rgba(0, 212, 170, 0.4)' : 'rgba(51, 51, 68, 0.4)';
                                        const bgColor = hasData ? 'rgba(0, 212, 170, 0.05)' : 'rgba(51, 51, 68, 0.15)';
                                        
                                        html += `
                                        <div style="background: ${bgColor}; border: 2px solid ${borderColor}; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem;">
                                            <h5 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                                <i class="fas fa-comment"></i> ${i}. Yorum
                                                ${hasData ? '<span style="color: #28a745; font-size: 0.8rem;">✓ Bilgi Girildi</span>' : '<span style="color: #ffc107; font-size: 0.8rem;">⏳ Bekliyor</span>'}
                                            </h5>
                                            ${existingDetail ? `
                                                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                                                    ${existingDetail.order_number ? `
                                                    <div style="background: rgba(0, 212, 170, 0.1); padding: 1rem; border-radius: 8px;">
                                                        <strong style="color: #a0a0a0; font-size: 0.9rem;">Order No:</strong>
                                                        <div style="color: #00d4aa; font-family: monospace; font-weight: 600; margin-top: 0.25rem;">${existingDetail.order_number}</div>
                                                    </div>
                                                    ` : ''}
                                                    ${existingDetail.tracking_number ? `
                                                    <div style="background: rgba(23, 162, 184, 0.1); padding: 1rem; border-radius: 8px;">
                                                        <strong style="color: #a0a0a0; font-size: 0.9rem;">Takip No:</strong>
                                                        <div style="color: #17a2b8; font-family: monospace; font-weight: 600; margin-top: 0.25rem;">${existingDetail.tracking_number}</div>
                                                    </div>
                                                    ` : ''}
                                                </div>
                                                ${existingDetail.shipping_notes ? `
                                                <div style="margin-top: 1rem; padding: 1rem; background: rgba(108, 117, 125, 0.1); border-radius: 8px;">
                                                    <strong style="color: #a0a0a0; font-size: 0.9rem;">Notlar:</strong>
                                                    <div style="color: #ffffff; margin-top: 0.25rem;">${existingDetail.shipping_notes}</div>
                                                </div>
                                                ` : ''}
                                            ` : `
                                                <div style="text-align: center; padding: 2rem; color: #a0a0a0;">
                                                    <i class="fas fa-clock" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5; color: #00d4aa;"></i>
                                                    <h4 style="margin: 0 0 0.5rem 0; color: #ffffff; font-size: 1rem;">Sipariş İşleme Alındı</h4>
                                                    <p style="margin: 0; line-height: 1.5; font-size: 0.9rem;">Yorumunuz işleme alınmıştır. Kargo ve takip bilgileri admin tarafından en kısa sürede güncellenecektir.</p>
                                                    <div style="margin-top: 1rem; padding: 0.75rem; background: rgba(0, 212, 170, 0.1); border-radius: 8px; border: 1px solid rgba(0, 212, 170, 0.2);">
                                                        <small style="color: #00d4aa; font-weight: 600;">💡 Bu bilgiler hazır olduğunda size bildirim gönderilecektir</small>
                                                    </div>
                                                </div>
                                            `}
                                        </div>
                                        `;
                                    }
                                    return html;
                                })()}
                                <div style="text-align: center; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                                    <p style="color: #a0a0a0; margin: 0; font-size: 0.9rem;">
                                        <i class="fas fa-info-circle" style="margin-right: 0.5rem;"></i>
                                        Bu bilgiler admin tarafından doldurulacaktır
                                    </p>
                                </div>
                            </div>
                        </div>
                        ` : ''}

                        <!-- Kullanıcı Bilgileri -->
                        ${order.user || order.userEmail ? `
                        <div class="detail-section">
                            <h4 style="color: #00d4aa; margin-bottom: 1rem; display: flex; align-items: center; gap: 0.5rem;">
                                <i class="fas fa-user"></i> Kullanıcı Bilgileri
                            </h4>
                            <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem;">
                                <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem; align-items: center;">
                                    ${order.user ? `
                                    <strong style="color: #a0a0a0;">Kullanıcı:</strong>
                                    <span style="color: #ffffff;">${order.user}</span>
                                    ` : ''}

                                    ${order.userEmail ? `
                                    <strong style="color: #a0a0a0;">E-posta:</strong>
                                    <span style="color: #ffffff;">${order.userEmail}</span>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 2px solid rgba(51, 51, 68, 0.4); display: flex; justify-content: space-between; align-items: center; background: rgba(0, 212, 170, 0.02);">
                    <div style="display: flex; gap: 1rem;">
                        <button class="download-report-btn" data-order-id="${order.id}" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; transition: all 0.3s ease; display: flex; align-items: center; gap: 0.5rem;">
                            <i class="fas fa-download"></i>
                            Rapor İndir
                        </button>
                    </div>
                    <button class="order-details-ok-btn" style="background: #00d4aa; color: #ffffff; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; transition: all 0.3s ease; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-check"></i>
                        Tamam
                    </button>
                </div>
            </div>
        </div>
    `;

    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Add event listeners for buttons
    const modal = document.getElementById('orderDetailsModal');
    const closeBtn = modal.querySelector('.order-details-close-btn');
    const okBtn = modal.querySelector('.order-details-ok-btn');
    const downloadBtn = modal.querySelector('.download-report-btn');

    // Close button event
    if (closeBtn) {
        closeBtn.addEventListener('click', closeOrderDetailsModal);
        closeBtn.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(220, 53, 69, 0.1)';
            this.style.color = '#dc3545';
        });
        closeBtn.addEventListener('mouseleave', function() {
            this.style.background = 'none';
            this.style.color = '#a0a0a0';
        });
    }

    // OK button event
    if (okBtn) {
        okBtn.addEventListener('click', closeOrderDetailsModal);
    }

    // Download button event
    if (downloadBtn) {
        const orderId = downloadBtn.getAttribute('data-order-id');
        downloadBtn.addEventListener('click', function() {
            downloadOrderReport(orderId);
        });
    }

    // Add click outside to close
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeOrderDetailsModal();
        }
    });

    // Add escape key listener
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeOrderDetailsModal();
        }
    });
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => modal.remove(), 300);
    }
}

function downloadOrderReport(orderId) {
    console.log('📄 Sipariş raporu indiriliyor:', orderId);
    showAlert('Rapor indirme özelliği yakında eklenecek!', 'info');
}

function loadProfileData() {
    console.log('👤 Profil verileri yükleniyor...');

    const userData = getUserData();
    if (userData) {
        const userNameElements = document.querySelectorAll('.user-name');
        const userEmailElements = document.querySelectorAll('.profile-email');

        userNameElements.forEach(el => {
            if (el) el.textContent = userData.name || 'Kullanıcı';
        });

        userEmailElements.forEach(el => {
            if (el) el.textContent = userData.email || 'email@domain.com';
        });
    }
}

function loadSupportData() {
    console.log('🎧 Destek verileri yükleniyor...');
    initializeSupportFunctions();
}

// Destek merkezi fonksiyonları
function openSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
    }
}

function closeSupportModal() {
    const modal = document.getElementById('supportModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');

        // Formu temizle
        const form = document.getElementById('supportForm');
        if (form) {
            form.reset();
        }
    }
}

function openFAQ() {
    const faqSection = document.getElementById('faqSection');
    if (faqSection) {
        faqSection.style.display = 'block';
        faqSection.scrollIntoView({ behavior: 'smooth' });
        showAlert('📖 Sık sorulan sorular bölümü açıldı', 'info');
    }
}

function openVideoGuides() {
    showAlert('🎥 Video rehberler yakında eklenecek!', 'info');
}

function openWhatsApp() {
    const phoneNumber = "905444328433";
    const message = "Merhaba! TrustReviewz hakkında destek almak istiyorum.";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    showAlert('📱 WhatsApp desteğe yönlendiriliyorsunuz...', 'success');
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const chatMessages = document.getElementById('chatMessages');

    if (chatInput && chatMessages) {
        const message = chatInput.value.trim();
        if (message) {
            // Kullanıcı mesajını ekle
            const userMessage = document.createElement('div');
            userMessage.className = 'chat-message user';
            userMessage.textContent = message;
            chatMessages.appendChild(userMessage);

            // Input'u temizle
            chatInput.value = '';

            // Otomatik cevap
            setTimeout(() => {
                const supportMessage = document.createElement('div');
                supportMessage.className = 'chat-message support';
                supportMessage.textContent = 'Mesajınız alındı! En kısa sürede size geri dönüş yapacağız. 📞';
                chatMessages.appendChild(supportMessage);

                // Mesajları en alta kaydır
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }, 1000);

            // Mesajları en alta kaydır
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }
}

function handleChatKeyPress(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        sendChatMessage();
    }
}

function submitSupportTicket() {
    const form = document.getElementById('supportForm');
    if (form) {
        const formData = new FormData(form);
        const subject = document.getElementById('supportSubject').value;
        const category = document.getElementById('supportCategory').value;
        const priority = document.getElementById('supportPriority').value;
        const message = document.getElementById('supportMessage').value;

        if (!subject || !category || !message) {
            showAlert('Lütfen tüm gerekli alanları doldurun!', 'error');
            return;
        }

        // Simüle edilmiş ticket oluşturma
        const ticketId = 'TRZ-' + Date.now();

        showAlert(`✅ Destek talebiniz oluşturuldu! Ticket ID: ${ticketId}`, 'success');
        closeSupportModal();

        // Ticket listesini güncelle
        addTicketToList({
            id: ticketId,
            subject: subject,
            category: category,
            priority: priority,
            message: message,
            status: 'open',
            created_at: new Date().toLocaleDateString('tr-TR')
        });
    }
}

function addTicketToList(ticket) {
    const ticketsContainer = document.querySelector('.tickets-container');
    const emptyTickets = document.querySelector('.empty-tickets');

    if (ticketsContainer && emptyTickets) {
        if (emptyTickets.style.display !== 'none') {
            emptyTickets.style.display = 'none';
        }

        const ticketElement = document.createElement('div');
        ticketElement.className = 'ticket-item';
        ticketElement.innerHTML = `
            <div class="ticket-header">
                <h4>${ticket.subject}</h4>
                <span class="ticket-status ${ticket.status}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
            </div>
            <div class="ticket-details">
                <span class="ticket-id">ID: ${ticket.id}</span>
                <span class="ticket-category">${ticket.category}</span>
                <span class="ticket-date">${ticket.created_at}</span>
            </div>
            <div class="ticket-message">
                ${ticket.message.substring(0, 100)}${ticket.message.length > 100 ? '...' : ''}
            </div>
        `;

        ticketsContainer.insertBefore(ticketElement, emptyTickets);
    }
}

function toggleFAQ(element) {
    const answer = element.nextElementSibling;
    const icon = element.querySelector('i');

    if (answer) {
        // Önce tüm diğer FAQ'ları kapat
        document.querySelectorAll('.faq-item').forEach(item => {
            const question = item.querySelector('.faq-question');
            const itemAnswer = item.querySelector('.faq-answer');
            const itemIcon = question.querySelector('i');

            if (question !== element) {
                itemAnswer.classList.remove('active');
                question.classList.remove('active');
                if (itemIcon) {
                    itemIcon.style.transform = 'rotate(0deg)';
                }
            }
        });

        // Şu anki FAQ'yı toggle et
        if (answer.classList.contains('active')) {
            answer.classList.remove('active');
            element.classList.remove('active');
            if (icon) {
                icon.style.transform = 'rotate(0deg)';
            }
        } else {
            answer.classList.add('active');
            element.classList.add('active');
            if (icon) {
                icon.style.transform = 'rotate(180deg)';
            }
        }
    }
}

function initializeSupportFunctions() {
    // Modal kapatma event listener'ları
    document.addEventListener('click', function(e) {
        const modal = document.getElementById('supportModal');
        if (modal && e.target === modal) {
            closeSupportModal();
        }
    });

    // Escape tuşu ile modal kapatma
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeSupportModal();
        }
    });

    // Form submit event listener
    const supportForm = document.getElementById('supportForm');
    if (supportForm) {
        supportForm.addEventListener('submit', function(e) {
            e.preventDefault();
            submitSupportTicket();
        });
    }

    console.log('✅ Destek merkezi fonksiyonları aktive edildi');
}

function initializeLiveChat() {
    console.log('💬 Canlı sohbet sistemi başlatılıyor...');
}

function initializeNotifications() {
    // Add some sample notifications
    addLiveNotification('Dashboard başarıyla yüklendi', 'success');
    addLiveNotification('Yeni sipariş bildirimi aktif', 'info');

    // Simulate real-time notifications every 30 seconds
    setInterval(() => {
        const messages = [
            'Yeni sipariş alındı',
            'Ödeme onaylandı',
            'Review tamamlandı',
            'Müşteri geri bildirimi alındı'
        ];
        const types = ['success', 'info', 'warning'];
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        const randomType = types[Math.floor(Math.random() * types.length)];

        addLiveNotification(randomMessage, randomType);
    }, 30000);
}

// Live Support Ayarları Fonksiyonları
function loadLiveSupportSettings() {
    console.log('💬 Canlı destek ayarları yükleniyor...');
    // Simüle edilmiş bir ayar çekimi
    const settings = {
        isEnabled: true, // Panelden gelen ayarlara göre burası dinamik olmalı
        position: 'bottom-right',
        apiKey: 'YOUR_API_KEY', // Gerçek API anahtarını buraya koyun
        widgetColor: '#00d4aa'
    };

    // Bu ayarların gerçekten admin panelinden gelmesi sağlanmalı.
    // Şimdilik hardcoded veya localStorage'dan okunabilir.
    const adminSettings = localStorage.getItem('live-support-settings');
    if (adminSettings) {
        const parsedSettings = JSON.parse(adminSettings);
        if (parsedSettings && parsedSettings.isEnabled !== undefined) {
            Object.assign(settings, parsedSettings);
        }
    }

    // UI'yi güncelle
    updateLiveSupportUI(settings);
}

function updateLiveSupportUI(settings) {
    console.log('🎨 Canlı destek UI güncelleniyor:', settings);
    const chatWidget = document.getElementById('liveChatWidget');
    const chatButton = document.querySelector('.chat-button');

    if (!chatWidget || !chatButton) {
        console.warn('Canlı destek widget veya butonu bulunamadı.');
        return;
    }

    if (settings.enabled) {
        chatWidget.style.display = 'block';
        chatButton.style.backgroundColor = settings.widgetColor || '#00d4aa';
        chatButton.style.color = '#ffffff';

        // Pozisyon ayarları (örneğin, sağ alt köşe)
        if (settings.position === 'bottom-right') {
            chatWidget.style.bottom = '20px';
            chatWidget.style.right = '20px';
        } else if (settings.position === 'bottom-left') {
            chatWidget.style.bottom = '20px';
            chatWidget.style.left = '20px';
        }

        console.log('✅ Canlı destek aktif edildi.');
    } else {
        chatWidget.style.display = 'none';
        console.log('✅ Canlı destek pasif edildi.');
    }
}


// Notification functions
function addLiveNotification(message, type = 'info') {
    console.log(`🔔 Live notification: [${type.toUpperCase()}] ${message}`);

    // Create notification object
    const notification = {
        id: Date.now(),
        message: message,
        type: type,
        timestamp: new Date(),
        read: false
    };

    // Get existing notifications
    let notifications = [];
    try {
        const saved = localStorage.getItem('dashboard-notifications');
        if (saved) {
            notifications = JSON.parse(saved);
        }
    } catch (error) {
        console.error('Notification parse error:', error);
        notifications = [];
    }

    // Add new notification
    notifications.unshift(notification);

    // Keep only last 50 notifications
    if (notifications.length > 50) {
        notifications = notifications.slice(0, 50);
    }

    // Save notifications
    localStorage.setItem('dashboard-notifications', JSON.stringify(notifications));

    // Update notification badge
    updateNotificationBadge();

    // Show toast notification
    showToastNotification(message, type);
}

// Real-time order updates from admin panel
function initializeRealTimeOrderUpdates() {
    console.log('🔄 Gerçek zamanlı sipariş güncellemeleri başlatılıyor...');
    
    // Listen for admin progress updates
    window.addEventListener('storage', function(e) {
        // Progress güncellemeleri
        if (e.key === 'admin-progress-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log(`📊 Admin'den progress güncellesi: ${updateData.orderId} - ${updateData.progress}%`);
                    
                    // Update local orders
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => String(o.id) === String(updateData.orderId));
                    
                    if (orderIndex !== -1) {
                        orders[orderIndex].progress = updateData.progress;
                        orders[orderIndex].status = updateData.status;
                        orders[orderIndex].updated_at = new Date().toISOString();
                        localStorage.setItem('userOrders', JSON.stringify(orders));
                        
                        // Update UI if on orders section
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        
                        // Show notification
                        if (updateData.progress >= 100) {
                            addLiveNotification(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        } else if (updateData.progress % 25 === 0) {
                            addLiveNotification(`📊 Sipariş #${updateData.orderId}: %${updateData.progress} tamamlandı`, 'info');
                        }
                        
                        // Update dashboard stats
                        updateSpentBudget();
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }

        // Manuel bilgi güncellemeleri
        if (e.key === 'admin-manual-info-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'manual-info-updated') {
                    console.log(`📝 Admin'den manuel bilgi güncellesi: ${updateData.orderId}`);
                    
                    // Update local orders with manual info
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => String(o.id) === String(updateData.orderId));
                    
                    if (orderIndex !== -1) {
                        orders[orderIndex].manual_order_number = updateData.manual_order_number;
                        orders[orderIndex].shipping_tracking_number = updateData.shipping_tracking_number;
                        orders[orderIndex].shipping_status = updateData.shipping_status;
                        orders[orderIndex].shipping_notes = updateData.shipping_notes;
                        orders[orderIndex].comment_details = updateData.comment_details;
                        orders[orderIndex].updated_at = new Date().toISOString();
                        
                        localStorage.setItem('userOrders', JSON.stringify(orders));
                        
                        // Update UI if on orders section
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        
                        // Show notification
                        addLiveNotification(`📋 Sipariş #${updateData.orderId} kargo bilgileri güncellendi`, 'info');
                    }
                }
            } catch (error) {
                console.error('Manual info update parse error:', error);
            }
        }

        // Sipariş durumu güncellemeleri
        if (e.key === 'admin-order-status-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'status-updated') {
                    console.log(`🔄 Admin'den durum güncellesi: ${updateData.orderId} -> ${updateData.newStatus}`);
                    
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => String(o.id) === String(updateData.orderId));
                    
                    if (orderIndex !== -1) {
                        orders[orderIndex].status = updateData.newStatus;
                        orders[orderIndex].updated_at = new Date().toISOString();
                        localStorage.setItem('userOrders', JSON.stringify(orders));
                        
                        // Update UI
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        updateSpentBudget();
                        
                        // Show notification
                        const statusText = getStatusText(updateData.newStatus);
                        addLiveNotification(`🔄 Sipariş #${updateData.orderId} durumu: ${statusText}`, 'info');
                    }
                }
            } catch (error) {
                console.error('Status update parse error:', error);
            }
        }

        // Paket güncellemeleri
        if (e.key === 'packages-updated-flag') {
            console.log('📦 Admin'den paket güncelleme sinyali alındı');
            loadPackageOptions();
            updatePrice();
            addLiveNotification('📦 Paket seçenekleri güncellendi', 'info');
        }

        // Teslimat seçenekleri güncellemeleri
        if (e.key === 'delivery-options-updated-flag') {
            console.log('🚚 Admin'den teslimat güncelleme sinyali alındı');
            loadDeliveryOptions();
            updatePrice();
            addLiveNotification('🚚 Teslimat seçenekleri güncellendi', 'info');
        }
    });

    // Periodic sync check (her 10 saniyede bir)
    setInterval(async () => {
        try {
            // API'den sipariş güncellemelerini kontrol et
            const response = await fetch('/api/orders/sync', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('trustreviewz_token')}`
                }
            });

            if (response.ok) {
                const syncData = await response.json();
                if (syncData.updates && syncData.updates.length > 0) {
                    console.log('📡 API\'den sipariş güncellemeleri alındı:', syncData.updates.length);
                    
                    // Process updates
                    syncData.updates.forEach(update => {
                        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                        const orderIndex = orders.findIndex(o => String(o.id) === String(update.orderId));
                        
                        if (orderIndex !== -1) {
                            Object.assign(orders[orderIndex], update.data);
                            orders[orderIndex].updated_at = new Date().toISOString();
                        }
                        
                        localStorage.setItem('userOrders', JSON.stringify(orders));
                    });
                    
                    // Update UI
                    if (currentSection === 'orders') {
                        updateOrdersDisplay();
                    }
                    updateSpentBudget();
                }
            }
        } catch (error) {
            console.log('📡 Periodic sync check failed (normal):', error.message);
        }
    }, 10000); // 10 saniyede bir
}

function showToastNotification(message, type = 'info') {
    // Remove existing toast if any
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getToastColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        max-width: 300px;
        font-size: 0.9rem;
        animation: slideIn 0.3s ease;
        cursor: pointer;
    `;

    toast.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="fas ${getToastIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;

    document.body.appendChild(toast);

    // Auto remove after 4 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);

    // Remove on click
    toast.addEventListener('click', () => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    });
}

function getToastColor(type) {
    const colors = {
        'success': '#28a745',
        'error': '#dc3545',
        'warning': '#ffc107',
        'info': '#17a2b8'
    };
    return colors[type] || colors.info;
}

function getToastIcon(type) {
    const icons = {
        'success': 'fa-check-circle',
        'error': 'fa-exclamation-circle',
        'warning': 'fa-exclamation-triangle',
        'info': 'fa-info-circle'
    };
    return icons[type] || icons.info;
}

function showAlert(message, type = 'info') {
    console.log(`⚠️ Alert: [${type.toUpperCase()}] ${message}`);

    // Show toast notification
    showToastNotification(message, type);

    // Also add to live notifications
    addLiveNotification(message, type);
}

function updateNotificationBadge() {
    try {
        const notifications = JSON.parse(localStorage.getItem('dashboard-notifications') || '[]');
        const unreadCount = notifications.filter(n => !n.read).length;

        const badges = document.querySelectorAll('.notification-badge');
        badges.forEach(badge => {
            if (unreadCount > 0) {
                badge.style.display = 'flex';
                badge.textContent = unreadCount > 99 ? '99+' : unreadCount;
            } else {
                badge.style.display = 'none';
            }
        });

        console.log(`🔔 Notification badge updated: ${unreadCount} unread`);
    } catch (error) {
        console.error('Badge update error:', error);
    }
}

function addWelcomeNotification() {
    const userData = getUserData();
    const welcomeMessage = `Hoş geldiniz ${userData.name}! Dashboard'a başarıyla giriş yaptınız.`;

    addLiveNotification(welcomeMessage, 'success');
    console.log('🎉 Hoş geldin bildirimi eklendi');
}

function getUserData() {
    try {
        const userData = localStorage.getItem('trustreviewz_user');
        if (userData) {
            return JSON.parse(userData);
        }

        // Fallback to default user data
        return {
            name: 'Kullanıcı',
            email: 'kullanici@example.com'
        };
    } catch (error) {
        console.error('User data parse error:', error);
        return {
            name: 'Kullanıcı',
            email: 'kullanici@example.com'
        };
    }
}

function displayProductInfo(productData) {
    const productInfoPreview = document.getElementById('productInfoPreview');
    if (!productInfoPreview) return;
}

function addOrderNotification(order) {
    addLiveNotification(`Yeni sipariş oluşturuldu: #${order.id}`, 'success');
}

function showPaymentWhatsAppPopup(order, amount) {
    console.log('💸 Ödeme WhatsApp popup gösteriliyor:', order.id, amount);
    showAlert(`Siparişiniz #${order.id} başarıyla oluşturuldu. Lütfen ödeme için WhatsApp üzerinden iletişime geçin.`, 'info');
}

function initializeRealTimeOrderUpdates() {
    console.log('🔄 Gerçek zamanlı sipariş güncellemeleri başlatılıyor...');
    // Bu fonksiyon, WebSocket veya Server-Sent Events gibi teknolojilerle entegre edilebilir.
    // Şimdilik bir placeholder olarak kalacak.
}

function loadTickets() {
    console.log('🎟️ Destek talepleri yükleniyor...');
    const ticketsContainer = document.querySelector('.tickets-container');
    const emptyTickets = document.querySelector('.empty-tickets');

    // Placeholder: Gerçek veriler localStorage veya API'den çekilmeli
    const sampleTickets = [
        { id: 'TRZ-12345', subject: 'Hesap Giriş Sorunu', category: 'Hesap', priority: 'Yüksek', status: 'open', created_at: '01.01.2024' },
        { id: 'TRZ-67890', subject: 'Ödeme Hatası Bildirimi', category: 'Ödeme', priority: 'Orta', status: 'open', created_at: '05.01.2024' },
        { id: 'TRZ-11223', subject: 'Talep Edilen Özellik', category: 'Öneri', priority: 'Düşük', status: 'closed', created_at: '10.01.2024' }
    ];

    if (ticketsContainer && emptyTickets) {
        if (sampleTickets.length === 0) {
            emptyTickets.style.display = 'block';
            ticketsContainer.innerHTML = '';
        } else {
            emptyTickets.style.display = 'none';
            let ticketsHTML = '';
            sampleTickets.forEach(ticket => {
                ticketsHTML += `
                    <div class="ticket-item">
                        <div class="ticket-header">
                            <h4>${ticket.subject}</h4>
                            <span class="ticket-status ${ticket.status}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                        </div>
                        <div class="ticket-details">
                            <span class="ticket-id">ID: ${ticket.id}</span>
                            <span class="ticket-category">${ticket.category}</span>
                            <span class="ticket-date">${ticket.created_at}</span>
                        </div>
                    </div>
                `;
            });
            ticketsContainer.innerHTML = ticketsHTML;
        }
    }
}

function createSupportTicket() {
    openSupportModal();
}