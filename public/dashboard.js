// Dashboard.js - Kullanıcı Dashboard Yönetimi

// Configuration
const CONFIG = {
    API_BASE_URL: window.location.hostname.includes('replit.dev')
        ? '/api'
        : window.location.protocol + '//' + window.location.hostname + ':8080/api', // Changed port to 8080 as per common practice and potential server setup
    TOKEN_KEY: 'lansmanpro_token',
    USER_KEY: 'lansmanpro_user'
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
    const token = localStorage.getItem('lansmanpro_token');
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
            localStorage.removeItem('lansmanpro_token');
            localStorage.removeItem('lansmanpro_user');
            window.location.href = 'auth.html';
            return;
        }
    } catch (error) {
        console.error('Invalid token format:', error);
        localStorage.removeItem('lansmanpro_token');
        localStorage.removeItem('lansmanpro_user');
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
                <p style="color: var(--primary-color); margin: 0; font-weight: 600;">Ürün bilgileri ${selectedPlatform.toUpperCase()}'dan çekiliyor...</p>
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
                    'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token')}`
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
    const dashboardDeliveryOptions = localStorage.getItem('dashboard-delivery-options');

    let deliveryOptions = [];
    if (dashboardDeliveryOptions) {
        deliveryOptions = JSON.parse(dashboardDeliveryOptions);
    } else if (adminDeliveryOptions) {
        const allOptions = JSON.parse(adminDeliveryOptions);
        deliveryOptions = allOptions.filter(opt => opt.active);
    }

    if (deliveryOptions.length > 0) {
        const selectedDeliveryOption = deliveryOptions.find(opt => {
            const optionValue = opt.duration.toLowerCase().includes('24') || opt.duration.toLowerCase().includes('saat') ? '24h' : '3days';
            return optionValue === selectedDelivery;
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
            basePriceElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${(basePrice / commentCount).toFixed(2)})`;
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
        deliveryPriceElement.textContent = deliveryPrice > 0 ? `+$${deliveryPrice}` : 'Ücretsiz';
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
        const token = localStorage.getItem('lansmanpro_token');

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
                    <i class="fas fa-box"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.totalProducts}</h3>
                    <p class="stat-label">Toplam Ürün</p>
                    <span class="stat-change neutral">Tüm zamanlar</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-check-circle" style="color: #28a745;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.completedOrders}</h3>
                    <p class="stat-label">Tamamlanan</p>
                    <span class="stat-change positive">+${stats.completedOrders} sipariş</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-clock" style="color: #ffc107;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.pendingOrders}</h3>
                    <p class="stat-label">Bekleyen</p>
                    <span class="stat-change neutral">Devam eden</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-chart-pie"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">$${stats.totalSpent.toFixed(0)}</h3>
                    <p class="stat-label">Toplam Harcama</p>
                    <span class="stat-change positive">Tüm zamanlar</span>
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
                        <button class="btn-details" onclick="viewOrderDetails('${order.id}')" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; transition: all 0.3s ease; text-decoration: none; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                            <i class="fas fa-eye"></i>
                            Detaylar
                        </button>
                        <button class="btn-outline btn-small" onclick="downloadOrderReport('${order.id}')">
                            <i class="fas fa-download"></i>
                            Rapor
                        </button>
                    </div>
                </div>
            `;
        });

        if (ordersContainer) {
            ordersContainer.innerHTML = ordersHTML;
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
    showAlert('Sipariş detayları yakında eklenecek!', 'info');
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
    console.log('🔔 Bildirimler başlatılıyor...');

    // Test bildirimleri ekle
    addTestNotifications();

    // Bildirim badge'ini güncelle
    updateNotificationBadge();
    loadNotifications();

    // DOM yüklendikten sonra bekle
    setTimeout(() => {
        const notificationBtn = document.querySelector('.notification-btn, #notificationButton');

        if (notificationBtn) {
            console.log('✅ Notification button found:', notificationBtn);

            // Event listener'ı ekle
            notificationBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('🔔 Notification button clicked!');
                toggleNotifications();
            });

            console.log('🔔 Notification button başarıyla yapılandırıldı');
        } else {
            console.error('❌ Notification button bulunamadı!');
        }
    }, 1000);
}

// Dashboard bildirim sistemi fonksiyonları (admin panelden adapte edildi)
let dashboardNotifications = [];

function toggleNotifications() {
    console.log('🔔 toggleNotifications çağrıldı');

    let panel = document.getElementById('notificationPanel');

    if (!panel) {
        // Panel yoksa oluştur
        createNotificationPanel();
        panel = document.getElementById('notificationPanel');
    }

    if (panel.style.display === 'none' || !panel.style.display) {
        panel.style.display = 'block';
        panel.classList.add('active');
        console.log('✅ Notification panel açıldı');
        markAllNotificationsAsRead();
    } else {
        panel.style.display = 'none';
        panel.classList.remove('active');
        console.log('✅ Notification panel kapatıldı');
    }
}

function createNotificationPanel() {
    const panelHTML = `
        <div class="notification-panel" id="notificationPanel" style="position: fixed; top: 80px; right: 20px; width: 350px; max-height: 400px; background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3); z-index: 9999; overflow-y: auto; display: none;">
            <div class="notification-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                <h4 style="color: #00d4aa; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-bell"></i>
                    Bildirimler
                </h4>
                <button onclick="closeNotifications()" style="background: none; border: none; color: #a0a0a0; cursor: pointer;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="notification-list" id="notificationList" style="padding: 1rem;">
                <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                    <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                    <p>Henüz bildirim yok</p>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', panelHTML);
    console.log('📋 Notification panel oluşturuldu');
}

function closeNotifications() {
    const panel = document.getElementById('notificationPanel');
    if (panel) {
        panel.style.display = 'none';
        panel.classList.remove('active');
    }
}

function addDashboardNotification(type, message, orderId = null) {
    const notification = {
        id: Date.now(),
        type: type,
        message: message,
        orderId: orderId,
        timestamp: new Date(),
        read: false
    };

    dashboardNotifications.unshift(notification);

    // En fazla 20 bildirim sakla
    if (dashboardNotifications.length > 20) {
        dashboardNotifications = dashboardNotifications.slice(0, 20);
    }

    // LocalStorage'a kaydet
    localStorage.setItem('user-notifications', JSON.stringify(dashboardNotifications));

    updateNotificationDisplay();
    updateNotificationBadge();

    console.log('📢 Dashboard bildirimi eklendi:', message);
}

function updateNotificationDisplay() {
    const list = document.getElementById('notificationList');
    if (!list) return;

    if (dashboardNotifications.length === 0) {
        list.innerHTML = `
            <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>Henüz bildirim yok</p>
            </div>
        `;
        return;
    }

    let html = '';
    dashboardNotifications.forEach(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const typeIcon = notification.type === 'order' ? 'fas fa-shopping-cart' :
                        notification.type === 'success' ? 'fas fa-check-circle' :
                        notification.type === 'info' ? 'fas fa-info-circle' : 'fas fa-bell';
        const typeColor = notification.type === 'order' ? '#00d4aa' :
                         notification.type === 'success' ? '#28a745' :
                         notification.type === 'info' ? '#17a2b8' : '#ffc107';

        html += `
            <div class="notification-item" style="padding: 0.75rem; margin-bottom: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 8px; border-left: 3px solid ${typeColor}; ${!notification.read ? 'background: rgba(0, 212, 170, 0.05);' : ''}">
                <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
                    <i class="${typeIcon}" style="color: ${typeColor}; margin-top: 0.25rem;"></i>
                    <div style="flex: 1;">
                        <p style="color: #ffffff; margin: 0 0 0.25rem 0; font-size: 0.9rem;">${notification.message}</p>
                        <small style="color: #a0a0a0; font-size: 0.75rem;">${timeAgo}</small>
                    </div>
                </div>
            </div>
        `;
    });

    list.innerHTML = html;
}

function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    if (!badge) return;

    const unreadCount = dashboardNotifications.filter(n => !n.read).length;

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function markAllNotificationsAsRead() {
    dashboardNotifications.forEach(n => n.read = true);
    localStorage.setItem('user-notifications', JSON.stringify(dashboardNotifications));
    updateNotificationDisplay();
    updateNotificationBadge();
}

function loadNotifications() {
    try {
        const stored = localStorage.getItem('user-notifications');
        if (stored) {
            dashboardNotifications = JSON.parse(stored);
            // Timestamp'leri Date objesine çevir
            dashboardNotifications.forEach(n => {
                if (typeof n.timestamp === 'string') {
                    n.timestamp = new Date(n.timestamp);
                }
            });
        }
        updateNotificationDisplay();
        updateNotificationBadge();
    } catch (error) {
        console.error('Bildirimler yüklenirken hata:', error);
        dashboardNotifications = [];
    }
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

function addOrderNotification(order) {
    const message = `🛒 Yeni sipariş oluşturuldu: ${order.platform?.toUpperCase()} - $${order.totalPrice}`;
    addDashboardNotification('order', message, order.id);
}

function addWelcomeNotification() {
    const message = '🎉 Dashboard\'a hoş geldiniz! İlk siparişinizi oluşturmaya hazırsınız.';
    addDashboardNotification('success', message);
}

function addTestNotifications() {
    // Test bildirimleri ekle
    const testNotifications = [
        {
            id: 'test1',
            title: '🎉 Hoş Geldiniz!',
            message: 'Dashboard\'a başarıyla giriş yaptınız.',
            type: 'success',
            timestamp: new Date().toISOString(),
            read: false
        },
        {
            id: 'test2',
            title: '📦 Sipariş Hatırlatması',
            message: 'İlk siparişinizi vererek başlayabilirsiniz.',
            type: 'info',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            read: false
        },
        {
            id: 'test3',
            title: '💰 Ödeme Seçenekleri',
            message: 'Kripto para ile güvenli ödeme yapabilirsiniz.',
            type: 'info',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            read: false
        },
        {
            id: 'test4',
            title: '🚀 Platform Desteği',
            message: 'Etsy, eBay ve Fiverr platformlarını destekliyoruz.',
            type: 'info',
            timestamp: new Date(Date.now() - 10800000).toISOString(),
            read: false
        },
        {
            id: 'test5',
            title: '⭐ Kaliteli Yorumlar',
            message: 'Tüm yorumlarımız gerçek hesaplardan yapılır.',
            type: 'success',
            timestamp: new Date(Date.now() - 14400000).toISOString(),
            read: false
        },
        {
            id: 'test6',
            title: '🎯 Hızlı Teslimat',
            message: '24 saat express teslimat seçeneği mevcut.',
            type: 'info',
            timestamp: new Date(Date.now() - 18000000).toISOString(),
            read: false
        },
        {
            id: 'test7',
            title: '💬 Destek Merkezi',
            message: 'Sorularınız için 7/24 destek hizmetimiz aktif.',
            type: 'info',
            timestamp: new Date(Date.now() - 21600000).toISOString(),
            read: false
        }
    ];

    // Mevcut bildirimler varsa onları koru, yoksa test bildirimlerini ekle
    const existing = localStorage.getItem('user-notifications');
    if (!existing || JSON.parse(existing).length === 0) {
        localStorage.setItem('user-notifications', JSON.stringify(testNotifications));
        console.log('🔔 Test bildirimleri eklendi:', testNotifications.length);
    }
}

function showAlert(message, type = 'info') {
    const existingAlert = document.querySelector('.alert-notification');
    if (existingAlert) {
        existingAlert.remove();
    }

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert-notification alert-${type}`;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 16px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;

    switch(type) {
        case 'success':
            alertDiv.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            break;
        case 'error':
            alertDiv.style.background = 'linear-gradient(135deg, #dc3545, #e55a2e)';
            break;
        case 'warning':
            alertDiv.style.background = 'linear-gradient(135deg, #ffc107, #fd7e14)';
            break;
        default:
            alertDiv.style.background = 'linear-gradient(135deg, #17a2b8, #007bff)';
    }

    alertDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; cursor: pointer; padding: 0 0 0 8px;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(() => {
        if (alertDiv) {
            alertDiv.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (alertDiv) alertDiv.remove();
            }, 300);
        }
    }, 5000);
}

function showPaymentWhatsAppPopup(orderData, totalPrice) {
    const modalHTML = `
        <div class="whatsapp-payment-popup-overlay" id="whatsappPaymentPopup" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="whatsapp-payment-popup" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 500px; padding: 2rem; text-align: center; position: relative; animation: slideUp 0.3s ease;">
                <div class="popup-icon" style="width: 80px; height: 80px; background: linear-gradient(135deg, #f7931a, #ff6b00); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 8px 30px rgba(247, 147, 26, 0.3);">
                    <i class="fab fa-bitcoin" style="font-size: 2.5rem; color: white;"></i>
                </div>

                <h3 style="color: var(--text-primary); margin-bottom: 1rem; font-size: 1.5rem;">Siparişiniz Başarıyla Oluşturuldu! 🎉</h3>

                <p style="color: var(--text-secondary); margin-bottom: 1.5rem; line-height: 1.6;">
                    Ödeme yönteminizi seçin ve güvenli ödemenizi tamamlayın.
                </p>

                <div style="display: grid; gap: 1rem; margin-bottom: 1.5rem;">
                    <button onclick="startCryptoPayment('${orderData.id}', '${totalPrice}')" style="background: linear-gradient(135deg, #f7931a, #ff6b00); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(247, 147, 26, 0.3);">
                        <i class="fab fa-bitcoin"></i>
                        Kripto Para ile Öde
                    </button>

                    <button onclick="openPaymentWhatsApp()" style="background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);">
                        <i class="fab fa-whatsapp"></i>
                        WhatsApp ile İletişim
                    </button>
                </div>

                <div style="background: rgba(37, 211, 102, 0.1); border: 1px solid rgba(37, 211, 102, 0.3); border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem;">
                    <p style="color: var(--text-primary); font-weight: 600; margin-bottom: 0.5rem;">
                        <i class="fas fa-phone" style="color: #25D366; margin-right: 0.5rem;"></i>
                        Müşteri Hizmetleri
                    </p>
                    <p style="color: #25D366; font-size: 1.25rem; font-weight: 700; margin: 0;">
                        0544 432 84 33
                    </p>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button onclick="closePaymentWhatsAppPopup()" style="background: rgba(51, 51, 68, 0.4); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
                        Daha Sonra
                    </button>
                </div>

                <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 1rem; margin-bottom: 0;">
                    Siparişinizi "Siparişlerim" bölümünden takip edebilirsiniz.
                </p>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function openPaymentWhatsApp() {
    const message = "Merhaba! Siparişim için ödeme yapmak istiyorum.";
    const phoneNumber = "905444328433";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    closePaymentWhatsAppPopup();
}

function closePaymentWhatsAppPopup() {
    const popup = document.getElementById('whatsappPaymentPopup');
    if (popup) {
        popup.remove();
    }
}

async function startCryptoPayment(orderId, amount) {
    try {
        const token = localStorage.getItem('lansmanpro_token');

        showAlert('💰 Kripto ödeme oluşturuluyor...', 'info');

        const response = await fetch('/api/payments/create-invoice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                orderId: orderId,
                amount: parseFloat(amount),
                currency: 'USD'
            })
        });

        const result = await response.json();
        console.log('💳 Kripto ödeme yanıtı:', result);

        if (result.success && result.payment_url) {
            // Popup'ı kapat
            closePaymentWhatsAppPopup();

            showAlert('🚀 Ödeme sayfasına yönlendiriliyorsunuz...', 'success');

            // 1 saniye bekle ve ardından yönlendir
            setTimeout(() => {
                // Yeni sekmede ödeme sayfasını aç
                const paymentWindow = window.open(result.payment_url, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');

                if (!paymentWindow) {
                    // Popup blocker varsa direkt yönlendir
                    window.location.href = result.payment_url;
                } else {
                    console.log('✅ Ödeme sayfası yeni sekmede açıldı');
                }

                // Ödeme durumunu kontrol et
                checkPaymentStatus(result.payment_id);
            }, 1000);

        } else {
            throw new Error(result.error || 'Ödeme oluşturulamadı - URL alınamadı');
        }

    } catch (error) {
        console.error('❌ Crypto payment error:', error);
        showAlert('❌ Kripto ödeme oluşturulamadı: ' + error.message, 'error');
    }
}

async function checkPaymentStatus(paymentId) {
    const token = localStorage.getItem('lansmanpro_token');
    let attempts = 0;
    const maxAttempts = 60; // 5 dakika kontrol et

    const checkInterval = setInterval(async () => {
        try {
            attempts++;

            const response = await fetch(`/api/payments/status/${paymentId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (result.success) {
                if (result.status === 'paid') {
                    clearInterval(checkInterval);
                    showAlert('🎉 Ödeme başarıyla tamamlandı! Siparişiniz işleme alındı.', 'success');
                    updateOrdersDisplay();
                    updateDashboardStats();
                } else if (result.status === 'failed' || result.status === 'cancel') {
                    clearInterval(checkInterval);
                    showAlert('❌ Ödeme başarısız oldu. Lütfen tekrar deneyin.', 'error');
                }
            }

            // 5 dakika sonra kontrol etmeyi bırak
            if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
            }

        } catch (error) {
            console.error('Payment status check error:', error);
            if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
            }
        }
    }, 5000); // Her 5 saniyede kontrol et
}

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

function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log('📊 Admin panelinden progress güncellemesi alındı:', updateData);

                    // Local orders'ı güncelle
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => o.id == updateData.orderId);

                    if (orderIndex !== -1) {
                        orders[orderIndex].progress = updateData.progress;
                        orders[orderIndex].status = updateData.status;
                        localStorage.setItem('userOrders', JSON.stringify(orders));

                        // UI'yi güncelle
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        updateDashboardStats();

                        // Progress bildirimi
                        if (updateData.progress >= 100) {
                            showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        }
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }

        if (e.key === 'admin-order-sync') {
            try {
                const syncData = JSON.parse(e.newValue || '{}');
                if (syncData.action === 'order-created') {
                    console.log('📦 Admin panelinden yeni sipariş sinyali alındı');
                    setTimeout(() => {
                        updateOrdersDisplay();
                        updateDashboardStats();
                    }, 500);
                }
            } catch (error) {
                console.error('Order sync parse error:', error);
            }
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

function loadLiveSupportSettings() {
    const settings = JSON.parse(localStorage.getItem('live-support-settings') || '{}');
    const isEnabled = settings.enabled || false;

    console.log('💬 Dashboard canlı destek ayarları yüklendi:', isEnabled);

    updateLiveSupportUI({ enabled: isEnabled });
}

function updateLiveSupportUI(settings) {
    const liveChatWidget = document.getElementById('liveChatWidget');
    const chatButton = document.querySelector('.chat-button');

    console.log('🎛️ Canlı destek UI güncelleniyor:', settings.enabled);

    if (liveChatWidget) {
        if (settings.enabled) {
            // Canlı destek aktif - göster
            liveChatWidget.style.display = 'block';
            liveChatWidget.style.visibility = 'visible';
            liveChatWidget.style.opacity = '1';

            // Chat button'a aktif stil ekle
            if (chatButton) {
                chatButton.style.animation = 'pulse 2s infinite';
                chatButton.title = 'Canlı Destek - Aktif';
            }

            console.log('✅ Canlı destek butonu aktif ve görünür');
        } else {
            // Canlı destek pasif - tamamen gizle
            liveChatWidget.style.display = 'none';
            liveChatWidget.style.visibility = 'hidden';
            liveChatWidget.style.opacity = '0';

            // Chat window'u da kapat
            const chatWindow = document.getElementById('chatWindow');
            if (chatWindow && chatWindow.classList.contains('active')) {
                chatWindow.classList.remove('active');
            }

            console.log('❌ Canlı destek butonu gizlendi');
        }
    }

    // Footer'daki canlı destek linklerini de kontrol et
    const liveSupportLinks = document.querySelectorAll('[onclick="startLiveChat()"], [onclick="openSupportModal()"]');
    liveSupportLinks.forEach(link => {
        if (settings.enabled) {
            link.style.display = '';
            link.style.pointerEvents = 'auto';
            link.style.opacity = '1';
        } else {
            link.style.display = 'none';
            link.style.pointerEvents = 'none';
            link.style.opacity = '0';
        }
    });
}

function displayProductInfo(product) {
    const productInfoPreview = document.getElementById('productInfoPreview');

    if (productInfoPreview) {
        const productName = product.name || 'Ürün Adı Bulunamadı';
        const productPrice = product.price || 0;
        const platform = product.platform || selectedPlatform;
        const currency = product.currency || 'USD';

        productInfoPreview.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(0, 184, 148, 0.1)); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 12px; margin: 1rem 0;">
                <h4 style="color: var(--primary-color); margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-check-circle"></i>
                    Ürün Bilgileri Çekildi
                </h4>

                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                    ${product.imageUrl ?
                        `<img src="${product.imageUrl}" alt="Product Image" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid rgba(0, 212, 170, 0.3);">` :
                        `<div style="width: 80px; height: 80px; background: rgba(255, 255, 255, 0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255, 255, 255, 0.2);">
                            <i class="fas fa-image" style="font-size: 2rem; color: rgba(255, 255, 255, 0.5);"></i>
                        </div>`
                    }

                    <div style="flex: 1;">
                        <h5 style="color: var(--text-primary); margin: 0 0 0.5rem 0; font-size: 1.1rem; line-height: 1.3;">${productName}</h5>

                        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
                            <span style="color: var(--primary-color); font-size: 1.3rem; font-weight: 700;">
                                ${currency === 'USD' ? '$' : currency}${productPrice.toFixed(2)}
                            </span>
                            <span style="background: rgba(0, 212, 170, 0.2); color: var(--primary-color); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">
                                ${platform}
                            </span>
                        </div>

                        ${product.rating ? `
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <div style="color: #ffd700;">
                                ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
                            </div>
                            <span style="color: var(--text-primary); font-weight: 600;">${product.rating}/5</span>
                            ${product.reviewCount ? `<span style="color: var(--text-secondary); font-size: 0.9rem;">(${product.reviewCount} yorum)</span>` : ''}
                        </div>
                        ` : ''}

                        ${product.shopName || product.sellerName ? `
                        <div style="color: var(--text-secondary); font-size: 0.9rem;">
                            <i class="fas fa-store" style="margin-right: 0.5rem;"></i>
                            ${product.shopName || product.sellerName}
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                    <p style="color: var(--text-secondary); margin: 0; font-size: 0.85rem; text-align: center;">
                        <i class="fas fa-info-circle" style="margin-right: 0.5rem;"></i>
                        Ürün bilgileri başarıyla çekildi. Şimdi yorum ayarlarınızı yapabilirsiniz.
                    </p>
                </div>
            </div>
        `;
        productInfoPreview.style.display = 'block';

        updatePriceFromProduct(productPrice);

        console.log(`✅ Ürün bilgileri görüntülendi: ${productName} - $${productPrice}`);
    }
}

// Admin panel entegrasyonu için eksik fonksiyonlar
function getUserData() {
    try {
        const userData = localStorage.getItem('lansmanpro_user');
        if (userData) {
            return JSON.parse(userData);
        }
        // Fallback - token'dan kullanıcı bilgisi çıkar
        const token = localStorage.getItem('lansmanpro_token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                return {
                    id: payload.userId,
                    name: payload.name || 'Kullanıcı',
                    email: payload.email || 'email@domain.com'
                };
            } catch (tokenError) {
                console.error('Token parse hatası:', tokenError);
            }
        }
        return {
            id: 'guest',
            name: 'Misafir Kullanıcı',
            email: 'guest@domain.com'
        };
    } catch (error) {
        console.error('User data alma hatası:', error);
        return {
            id: 'guest',
            name: 'Misafir Kullanıcı',
            email: 'guest@domain.com'
        };
    }
}

// Sipariş detayları görüntüleme fonksiyonu
function viewOrderDetails(orderId) {
    console.log('🔍 Sipariş detayları görüntüleniyor:', orderId);

    try {
        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        const order = orders.find(o => o.id == orderId);

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş için yorum detaylarını yükle
        loadOrderCommentDetails(orderId).then(commentDetails => {
            // Modal oluştur
            const modalHTML = `
                <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto;">
                    <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 900px; max-height: 95vh; overflow-y: auto; position: relative; margin: 20px;">
                        <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                            <h3 style="color: #ffffff; margin: 0;">📋 Sipariş Detayları</h3>
                            <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>

                        <div class="modal-body" style="padding: 2rem;">
                            <div class="order-info-grid" style="display: grid; gap: 1.5rem;">
                                <div class="order-basic-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">Genel Bilgiler</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem;">
                                            <span style="color: #a0a0a0;">Sipariş ID:</span>
                                            <span style="color: #ffffff; font-family: monospace;">${order.id}</span>
                                            <span style="color: #a0a0a0;">Platform:</span>
                                            <span style="color: #ffffff;">${order.platform?.toUpperCase() || 'N/A'}</span>
                                            <span style="color: #a0a0a0;">Durum:</span>
                                            <span style="color: #ffffff;">${getStatusText(order.status)}</span>
                                            <span style="color: #a0a0a0;">Tarih:</span>
                                            <span style="color: #ffffff;">${new Date(order.createdAt).toLocaleDateString('tr-TR')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="order-product-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">Ürün Bilgileri</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="margin-bottom: 1rem;">
                                            <span style="color: #a0a0a0; display: block; margin-bottom: 0.5rem;">Ürün URL:</span>
                                            <a href="${order.productUrl}" target="_blank" style="color: #00d4aa; text-decoration: none; word-break: break-all;">${order.productUrl}</a>
                                        </div>
                                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                            <div>
                                                <span style="color: #a0a0a0;">Yorum Sayısı:</span>
                                                <div style="color: #ffffff; font-weight: 600;">${order.commentCount} yorum</div>
                                            </div>
                                            <div>
                                                <span style="color: #a0a0a0;">Rating:</span>
                                                <div style="color: #ffffff;">${'★'.repeat(order.rating)}${'☆'.repeat(5 - order.rating)}</div>
                                            </div>
                                            <div>
                                                <span style="color: #a0a0a0;">Tutar:</span>
                                                <div style="color: #00d4aa; font-weight: 700; font-size: 1.1rem;">$${order.totalPrice}</div>
                                            </div>
                                        </div>
                                        ${order.customComment ? `
                                        <div style="margin-top: 1rem;">
                                            <span style="color: #a0a0a0; display: block; margin-bottom: 0.5rem;">Özel Yorum:</span>
                                            <div style="color: #ffffff; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                                "${order.customComment}"
                                            </div>
                                        </div>
                                        ` : ''}
                                    </div>
                                </div>

                                ${generateCommentDetailsDisplay(commentDetails, order.commentCount)}

                                <div class="order-progress-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">İlerleme Durumu</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                            <span style="color: #a0a0a0;">İlerleme</span>
                                            <span style="color: #ffffff; font-weight: 600;">${order.progress || 0}%</span>
                                        </div>
                                        <div style="width: 100%; height: 8px; background: rgba(51, 51, 68, 0.4); border-radius: 4px; overflow: hidden;">
                                            <div style="width: ${order.progress || 0}%; height: 100%; background: linear-gradient(90deg, #00d4aa, #00b894); transition: width 0.3s ease;"></div>
                                        </div>
                                        <div style="margin-top: 0.5rem; color: #a0a0a0; font-size: 0.9rem;">
                                            ${(order.progress || 0) >= 100 ? '🎉 Sipariş tamamlandı!' :
                                              (order.progress || 0) >= 75 ? '🔄 Son aşamada...' :
                                              (order.progress || 0) >= 50 ? '⚡ Hızla ilerliyor...' :
                                              (order.progress || 0) >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4); display: flex; gap: 1rem; justify-content: flex-end;">
                            <button onclick="closeOrderDetailsModal()" style="background: rgba(51, 51, 68, 0.4); color: #a0a0a0; border: 1px solid rgba(51, 51, 68, 0.6); padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">
                                Kapat
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHTML);
        });

    } catch (error) {
        console.error('❌ Sipariş detayları görüntüleme hatası:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu', 'error');
    }
}

async function loadOrderCommentDetails(orderId) {
    try {
        const response = await fetch('/api/admin/orders', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token') || 'guest-token'}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            const order = data.orders.find(o => o.id == orderId);
            return order?.comment_details || [];
        }
    } catch (error) {
        console.error('Yorum detayları yüklenirken hata:', error);
    }
    return [];
}

function generateCommentDetailsDisplay(commentDetails, commentCount) {
    if (!commentDetails || commentDetails.length === 0) {
        return `
            <div class="comment-details-info">
                <h4 style="color: #00d4aa; margin-bottom: 1rem;">💬 Yorum Detayları (${commentCount || 0}/5)</h4>
                <div style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); padding: 1rem; border-radius: 8px; text-align: center;">
                    <i class="fas fa-exclamation-triangle" style="color: #ffc107; font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                    <p style="color: #ffc107; margin: 0; font-weight: 600;">Yorum Detayları Bekleniyor</p>
                    <small style="color: #a0a0a0;">Bu sipariş için ${commentCount || 0} adet yorum detayı girmeniz gerekiyor.</small>
                </div>
            </div>
        `;
    }

    let html = `
        <div class="comment-details-info">
            <h4 style="color: #00d4aa; margin-bottom: 1rem;">💬 Yorum Detayları (${commentDetails.length}/${commentCount || 0})</h4>
            <div style="display: grid; gap: 1rem;">
    `;

    commentDetails.forEach((detail, index) => {
        html += `
            <div class="comment-detail-item" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 8px;">
                <h5 style="color: #00d4aa; margin: 0 0 0.75rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-comment"></i>
                    ${detail.comment_index}. Yorum
                </h5>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                    ${detail.order_number ? `
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-receipt" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Order:</span>
                        <span style="color: #ffffff; font-family: monospace; font-weight: 600;">${detail.order_number}</span>
                    </div>
                    ` : ''}
                    ${detail.tracking_number ? `
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-truck" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Takip:</span>
                        <span style="color: #ffffff; font-family: monospace; font-weight: 600;">${detail.tracking_number}</span>
                    </div>
                    ` : ''}
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-shipping-fast" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Durum:</span>
                        <span style="color: #ffffff; font-weight: 600;">${getShippingStatusDisplayText(detail.shipping_status)}</span>
                    </div>
                </div>
                ${detail.shipping_notes ? `
                <div style="margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                    <span style="color: #a0a0a0; font-size: 0.85rem;">Not:</span>
                    <p style="color: #ffffff; margin: 0.25rem 0 0 0; font-style: italic;">${detail.shipping_notes}</p>
                </div>
                ` : ''}
            </div>
        `;
    });

    html += `
            </div>
        </div>
    `;

    return html;
}

function getShippingStatusDisplayText(status) {
    const statusMap = {
        'not_shipped': '🔸 Henüz Kargoya Verilmedi',
        'preparing': '📦 Hazırlanıyor',
        'shipped': '🚚 Kargoya Verildi',
        'in_transit': '🛣️ Dağıtımda',
        'delivered': '✅ Teslim Edildi'
    };
    return statusMap[status] || '❓ Bilinmiyor';
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

// Real-time sipariş güncellemeleri için gelişmiş listener
function initializeRealTimeOrderUpdates() {
    console.log('🔄 Real-time sipariş güncellemeleri başlatılıyor...');

    // Admin panel ile senkronizasyon
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log('📊 Admin panelinden progress güncellemesi alındı:', updateData);

                    // Local orders'ı güncelle
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => o.id == updateData.orderId);

                    if (orderIndex !== -1) {
                        orders[orderIndex].progress = updateData.progress;
                        orders[orderIndex].status = updateData.status;
                        localStorage.setItem('userOrders', JSON.stringify(orders));

                        // UI'yi güncelle
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        updateDashboardStats();

                        // Progress bildirimi
                        if (updateData.progress >= 100) {
                            showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        }
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }

        if (e.key === 'admin-order-sync') {
            try {
                const syncData = JSON.parse(e.newValue || '{}');
                if (syncData.action === 'order-created') {
                    console.log('📦 Admin panelinden yeni sipariş sinyali alındı');
                    setTimeout(() => {
                        updateOrdersDisplay();
                        updateDashboardStats();
                    }, 500);
                }
            } catch (error) {
                console.error('Order sync parse error:', error);
            }
        }
    });

    // Periyodik senkronizasyon
    setInterval(() => {
        if (currentSection === 'orders') {
            updateOrdersDisplay();
        }
        updateDashboardStats();
    }, 30000); // 30 saniyede bir kontrol
}

// Shipping status helper fonksiyonları
function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': 'Henüz Kargoya Verilmedi',
        'preparing': 'Hazırlanıyor',
        'shipped': 'Kargoya Verildi',
        'in_transit': 'Dağıtımda',
        'delivered': 'Teslim Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'pending',
        'preparing': 'processing',
        'shipped': 'processing',
        'in_transit': 'processing',
        'delivered': 'completed'
    };
    return classMap[status] || 'pending';
}

function updatePriceFromProduct(productPrice) {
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
    const dashboardDeliveryOptions = localStorage.getItem('dashboard-delivery-options');

    let deliveryOptions = [];
    if (dashboardDeliveryOptions) {
        deliveryOptions = JSON.parse(dashboardDeliveryOptions);
    } else if (adminDeliveryOptions) {
        const allOptions = JSON.parse(adminDeliveryOptions);
        deliveryOptions = allOptions.filter(opt => opt.active);
    }

    if (deliveryOptions.length > 0) {
        const selectedDeliveryOption = deliveryOptions.find(opt => {
            const optionValue = opt.duration.toLowerCase().includes('24') || opt.duration.toLowerCase().includes('saat') ? '24h' : '3days';
            return optionValue === selectedDelivery;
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
            basePriceElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${(basePrice / commentCount).toFixed(2)})`;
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
        deliveryPriceElement.textContent = deliveryPrice > 0 ? `+$${deliveryPrice}` : 'Ücretsiz';
    }

    if (totalPriceElement) {
        totalPriceElement.textContent = `$${totalPrice}`;
    }
}

window.addEventListener('resize', function() {
    const sidebar = document.querySelector('.sidebar');

    if (window.innerWidth > 1024 && sidebar) {
        sidebar.classList.remove('active');
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            activeModal.classList.remove('active');
        }

        const chatWindow = document.querySelector('.chat-window.active');
        if (chatWindow) {
            chatWindow.classList.remove('active');
        }

        const ticketModal = document.getElementById('ticketModal');
        if (ticketModal) {
            closeTicketModal();
        }
    }

    if (e.ctrlKey && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const sections = ['dashboard', 'rating-maker', 'reviews', 'orders', 'profile', 'support'];
        const sectionIndex = parseInt(e.key) - 1;
        if (sections[sectionIndex]) {
            showSection(sections[sectionIndex]);
        }
    }
});

document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        console.log('👁️ Sayfa odaklandı, veriler yenileniyor...');
        updateDashboardStats();
    }
});

// Ticket oluşturma fonksiyonu
function createSupportTicket() {
    console.log('Creating support ticket...');

    const modalHTML = `
        <div class="ticket-modal-overlay" id="ticketModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="ticket-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-ticket-alt"></i> Yeni Destek Talebi
                    </h3>
                    <button onclick="closeTicketModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="supportTicketForm">
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Konu</label>
                            <input type="text" id="ticketSubject" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;" placeholder="Destek talebinizin konusu" required>
                        </div>

                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Kategori</label>
                            <select id="ticketCategory" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;">
                                <option value="teknik">Teknik Sorun</option>
                                <option value="siparis">Sipariş İşlemleri</option>
                                <option value="odeme">Ödeme Sorunları</option>
                                <option value="hesap">Hesap Yönetimi</option>
                                <option value="genel">Genel Bilgi</option>
                                <option value="diger">Diğer</option>
                            </select>
                        </div>

                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Öncelik</label>
                            <select id="ticketPriority" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;">
                                <option value="low">Düşük</option>
                                <option value="medium" selected>Orta</option>
                                <option value="high">Yüksek</option>
                                <option value="urgent">Acil</option>
                            </select>
                        </div>

                        <div class="form-group" style="margin-bottom: 2rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Mesaj</label>
                            <textarea id="ticketMessage" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; min-height: 120px; resize: vertical;" placeholder="Sorununuzu detaylı bir şekilde açıklayın..." required></textarea>
                        </div>

                        <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                            <button type="button" onclick="closeTicketModal()" class="btn btn-outline">İptal</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-paper-plane"></i> Ticket Gönder
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('supportTicketForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitSupportTicket();
    });
}

function closeTicketModal() {
    const modal = document.getElementById('ticketModal');
    if (modal) {
        modal.remove();
    }
}

function submitSupportTicket() {
    const subject = document.getElementById('ticketSubject').value.trim();
    const category = document.getElementById('ticketCategory').value;
    const priority = document.getElementById('ticketPriority').value;
    const message = document.getElementById('ticketMessage').value.trim();

    if (!subject || !message) {
        showAlert('Lütfen konu ve mesaj alanlarını doldurun!', 'error');
        return;
    }

    // Ticket verisini oluştur
    const ticketData = {
        id: 'TRZ-' + Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        created_at: new Date().toISOString(),
        user_email: localStorage.getItem('user_email') || 'user@example.com',
        user_name: localStorage.getItem('user_name') || 'Kullanıcı'
    };

    // API'ye ticket gönder
    fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token')}`
        },
        body: JSON.stringify(ticketData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(`✅ Destek talebiniz başarıyla oluşturuldu! Ticket ID: ${ticketData.id}`, 'success');
            closeTicketModal();

            // Admin'e bildirim gönder
            localStorage.setItem('admin-ticket-notification', JSON.stringify({
                action: 'ticket-created',
                ticket: ticketData,
                timestamp: Date.now()
            }));

        } else {
            throw new Error(data.error || 'Ticket oluşturulamadı');
        }
    })
    .catch(error => {
        console.error('Ticket creation error:', error);

        // Fallback: localStorage'a kaydet
        const existingTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        existingTickets.unshift(ticketData);
        localStorage.setItem('supportTickets', JSON.stringify(existingTickets));

        showAlert(`✅ Destek talebiniz oluşturuldu! Ticket ID: ${ticketData.id}`, 'success');
        closeTicketModal();

        // Admin'e bildirim gönder
        localStorage.setItem('admin-ticket-notification', JSON.stringify({
            action: 'ticket-created',
            ticket: ticketData,
            timestamp: Date.now()
        }));
    });
}

function loadTickets() {
    console.log('Tüm ticketlar yükleniyor...');
    // Ticket listesini doldur
    const ticketsContainer = document.querySelector('.tickets-container');
    const emptyTickets = document.querySelector('.empty-tickets');

    if (ticketsContainer && emptyTickets) {
        const storedTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');

        if (storedTickets.length === 0) {
            emptyTickets.style.display = 'block';
            ticketsContainer.innerHTML = '';
            return;
        } else {
            emptyTickets.style.display = 'none';
        }

        let ticketsHTML = '';
        storedTickets.forEach(ticket => {
            ticketsHTML += `
                <div class="ticket-item">
                    <div class="ticket-header">
                        <h4>${ticket.subject}</h4>
                        <span class="ticket-status ${ticket.status}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                    </div>
                    <div class="ticket-details">
                        <span class="ticket-id">ID: ${ticket.id}</span>
                        <span class="ticket-category">${ticket.category}</span>
                        <span class="ticket-date">${new Date(ticket.created_at).toLocaleDateString('tr-TR')}</span>
                    </div>
                    <div class="ticket-message">
                        ${ticket.message.substring(0, 150)}${ticket.message.length > 150 ? '...' : ''}
                    </div>
                </div>
            `;
        });
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

// Bildirim butonu işlevselliği - Global scope'da tanımla
window.toggleNotifications = function() {
    console.log('🔔 toggleNotifications fonksiyonu çağrıldı');

    try {
        // Mevcut paneli kontrol et
        let notificationPanel = document.querySelector('.notification-panel');

        if (notificationPanel) {
            // Panel varsa göster/gizle
            const isVisible = notificationPanel.style.display !== 'none' && notificationPanel.style.display !== '';

            if (isVisible) {
                notificationPanel.style.display = 'none';
                console.log('❌ Bildirim paneli kapatıldı');
            } else {
                notificationPanel.style.display = 'block';
                console.log('✅ Bildirim paneli açıldı');
            }
            return;
        }

        // Panel yoksa oluştur
        console.log('🔨 Yeni bildirim paneli oluşturuluyor...');

        const panel = document.createElement('div');
        panel.className = 'notification-panel';
        panel.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            width: 320px;
            max-height: 400px;
            background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%);
            border: 1px solid rgba(0, 212, 170, 0.3);
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0, 0.3);
            z-index: 9999;
            overflow-y: auto;
            display: block;
            animation: slideIn 0.3s ease;
        `;

        // Bildirimleri yükle
        const notifications = getStoredNotifications();

        let notificationItems = '';
        if (notifications.length === 0) {
            notificationItems = `
                <div class="empty-notifications" style="text-align: center; padding: 2rem; color: #a0a0a0;">
                    <i class="fas fa-bell-slash" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>Henüz bildiriminiz yok</p>
                    <small>Siparişleriniz için bildirimler burada görünecek</small>
                </div>
            `;
        } else {
            notificationItems = notifications.slice(0, 10).map(notification => {
                const timeAgo = getTimeAgo(new Date(notification.timestamp));
                const iconClass = getNotificationIcon(notification.type);
                const bgColor = notification.read ? 'rgba(51, 51, 68, 0.3)' : 'rgba(0, 212, 170, 0.1)';

                return `
                    <div class="notification-item" style="padding: 0.75rem; background: ${bgColor}; border-radius: 8px; margin-bottom: 0.5rem; cursor: pointer; transition: all 0.3s ease;" onclick="markNotificationAsRead('${notification.id}')" onmouseover="this.style.background='rgba(0, 212, 170, 0.2)'" onmouseout="this.style.background='${bgColor}'">
                        <div style="display: flex; align-items: flex-start; gap: 0.5rem;">
                            <i class="${iconClass}" style="color: #00d4aa; margin-top: 0.2rem; font-size: 1.1rem;"></i>
                            <div style="flex: 1;">
                                <div style="color: #ffffff; font-weight: 600; margin-bottom: 0.25rem; font-size: 0.9rem;">${notification.title}</div>
                                <div style="color: #a0a0a0; font-size: 0.8rem; line-height: 1.4;">${notification.message}</div>
                                <div style="color: #00d4aa; font-size: 0.7rem; margin-top: 0.25rem; font-weight: 500;">${timeAgo}</div>
                            </div>
                            ${!notification.read ? '<div style="width: 8px; height: 8px; background: #00d4aa; border-radius: 50%; margin-top: 0.5rem; flex-shrink: 0;"></div>' : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        panel.innerHTML = `
            <div class="notification-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                <h4 style="color: #00d4aa; margin: 0; display: flex; align-items: center; gap: 0.5rem; font-size: 1rem;">
                    <i class="fas fa-bell"></i>
                    Bildirimler (${notifications.length})
                </h4>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    ${notifications.some(n => !n.read) ? `<button onclick="markNotificationsAsRead(); window.toggleNotifications();" style="background: none; border: none; color: #00d4aa; cursor: pointer; font-size: 0.8rem; padding: 4px 8px; border-radius: 4px; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(0, 212, 170, 0.2)'" onmouseout="this.style.background='none'">Tümünü Okundu İşaretle</button>` : ''}
                    <button onclick="closeNotifications()" style="background: none; border: none; color: #a0a0a0; cursor: pointer; padding: 4px; border-radius: 4px; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(220, 53, 69, 0.2)'; this.style.color='#dc3545'" onmouseout="this.style.background='none'; this.style.color='#a0a0a0'">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="notification-list" style="padding: 1rem; max-height: 300px; overflow-y: auto;">
                ${notificationItems}
            </div>
        `;

        document.body.appendChild(panel);
        console.log('✅ Bildirim paneli oluşturuldu ve gösterildi');

        // Panel dışına tıklanınca kapat
        setTimeout(() => {
            document.addEventListener('click', function closeOutside(e) {
                const notificationBtn = document.querySelector('.notification-btn');
                if (panel && !panel.contains(e.target) && !notificationBtn.contains(e.target)) {
                    panel.style.display = 'none';
                    console.log('📱 Panel dışına tıklanarak kapatıldı');
                }
            });
        }, 100);

    } catch (error) {
        console.error('❌ Bildirim paneli hatası:', error);
        showAlert('Bildirimler yüklenirken hata oluştu', 'error');
    }
}

function closeNotifications() {
    const panel = document.querySelector('.notification-panel');
    if (panel) {
        panel.style.display = 'none';
    }
}

// Bildirim badge'ini güncelle
function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    const notifications = getStoredNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 99 ? '99+' : unreadCount.toString();
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }

    console.log(`🔔 Notification badge updated: ${unreadCount} unread notifications`);
}

// Bildirimleri localStorage'dan yükle
function loadNotifications() {
    const notifications = getStoredNotifications();
    console.log(`📱 ${notifications.length} notifications loaded from storage`);
    return notifications;
}

// Bildirimleri localStorage'dan al
function getStoredNotifications() {
    try {
        const stored = localStorage.getItem('user-notifications') || '[]';
        return JSON.parse(stored);
    } catch (error) {
        console.error('Notification loading error:', error);
        return [];
    }
}

// Bildirim ekle
function addNotification(title, message, type = 'info') {
    const notification = {
        id: Date.now().toString(),
        title: title,
        message: message,
        type: type,
        timestamp: new Date().toISOString(),
        read: false
    };

    const notifications = getStoredNotifications();
    notifications.unshift(notification);

    // Son 50 bildirimi tut
    if (notifications.length > 50) {
        notifications.splice(50);
    }

    localStorage.setItem('user-notifications', JSON.stringify(notifications));
    updateNotificationBadge();

    console.log('📬 New notification added:', title);
    return notification;
}

// Bildirimleri okundu olarak işaretle
function markNotificationAsRead(notificationId) {
    const notifications = getStoredNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('user-notifications', JSON.stringify(notifications));
        updateNotificationBadge();
    }
}

// Kullanıcı menüsü işlevselliği
function toggleUserMenu() {
    const existingMenu = document.querySelector('.user-dropdown-menu');

    if (existingMenu) {
        existingMenu.remove();
        return;
    }

    const userData = getUserData();
    const userMenuBtn = document.querySelector('.user-menu-btn');

    const dropdown = document.createElement('div');
    dropdown.className = 'user-dropdown-menu';
    dropdown.style.cssText = `
        position: fixed;
        top: 70px;
        right: 20px;
        width: 280px;
        background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%);
        border: 1px solid rgba(0, 212, 170, 0.3);
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 9999;
        overflow: hidden;
    `;

    dropdown.innerHTML = `
        <div class="user-menu-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4);">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div class="user-avatar-large" style="width: 50px; height: 50px; background: rgba(0, 212, 170, 0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #00d4aa; font-size: 1.5rem;">
                    <i class="fas fa-user"></i>
                </div>
                <div>
                    <div style="color: #ffffff; font-weight: 700; margin-bottom: 0.25rem;">${userData.name || 'Kullanıcı'}</div>
                    <div style="color: #a0a0a0; font-size: 0.85rem;">${userData.email || 'email@domain.com'}</div>
                    <div style="display: inline-block; background: rgba(0, 212, 170, 0.2); color: #00d4aa; padding: 0.125rem 0.5rem; border-radius: 10px; font-size: 0.7rem; margin-top: 0.25rem;">Pro Plan</div>
                </div>
            </div>
        </div>
        <div class="user-menu-items" style="padding: 0.5rem 0;">
            <a href="#profile" onclick="showUserProfile()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-user" style="width: 16px; color: #00d4aa;"></i>
                <span>Profil Ayarları</span>
            </a>
            <a href="#orders" onclick="showUserOrders()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-shopping-cart" style="width: 16px; color: #00d4aa;"></i>
                <span>Siparişlerim</span>
            </a>
            <a href="#support" onclick="showUserSupport()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-headset" style="width: 16px; color: #00d4aa;"></i>
                <span>Destek Merkezi</span>
            </a>
            <div style="height: 1px; background: rgba(51, 51, 68, 0.4); margin: 0.5rem 0;"></div>
            <a href="#" onclick="showAccountSettings()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-cog" style="width: 16px; color: #a0a0a0;"></i>
                <span>Hesap Ayarları</span>
            </a>
            <a href="#" onclick="logoutUser()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #ff4757; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-sign-out-alt" style="width: 16px; color: #ff4757;"></i>
                <span>Çıkış Yap</span>
            </a>
        </div>
    `;

    document.body.appendChild(dropdown);

    // Hover efektleri ekle
    const menuItems = dropdown.querySelectorAll('.user-menu-item');
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(0, 212, 170, 0.1)';
            this.style.color = '#ffffff';
        });
        item.addEventListener('mouseleave', function() {
            this.style.background = 'transparent';
            this.style.color = this.href.includes('#') && this.onclick.toString().includes('logout') ? '#ff4757' : '#a0a0a0';
        });
    });

    // Dropdown dışına tıklanınca kapat
    setTimeout(() => {
        document.addEventListener('click', function(e) {
            if (!dropdown.contains(e.target) && !userMenuBtn.contains(e.target)) {
                dropdown.remove();
            }
        });
    }, 100);
}

// Kullanıcı menüsü aksiyon fonksiyonları
function showUserProfile() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('profile');
    updateNavigation('profile');
}

function showUserOrders() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('orders');
    updateNavigation('orders');
}

function showUserSupport() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('support');
    updateNavigation('support');
}

function showAccountSettings() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showAlert('Hesap ayarları yakında eklenecek!', 'info');
}

function logoutUser() {
    document.querySelector('.user-dropdown-menu')?.remove();

    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        // Token ve kullanıcı verilerini temizle
        localStorage.removeItem('lansmanpro_token');
        localStorage.removeItem('lansmanpro_user');

        showAlert('Başarıyla çıkış yapıldı!', 'success');

        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
    }
}

// Zaman farkını hesapla
function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR');
}

// Bildirim türüne göre ikon
function getNotificationIcon(type) {
    const icons = {
        'success': 'fas fa-check-circle',
        'error': 'fas fa-exclamation-triangle',
        'warning': 'fas fa-exclamation-circle',
        'info': 'fas fa-info-circle',
        'order': 'fas fa-shopping-cart',
        'payment': 'fas fa-credit-card',
        'system': 'fas fa-cog'
    };
    return icons[type] || 'fas fa-bell';
}

// Tek bildirimi okundu işaretle
function markNotificationAsRead(notificationId) {
    const notifications = getStoredNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('user-notifications', JSON.stringify(notifications));
        updateNotificationBadge();
    }
}

// Hoş geldin bildirimi ekle
function addWelcomeNotification() {
    const notifications = getStoredNotifications();
    const hasWelcome = notifications.some(n => n.type === 'welcome');

    if (!hasWelcome) {
        addNotification(
            'Hoş Geldiniz! 🎉',
            'Dashboard\'a başarıyla giriş yaptınız. İlk siparişinizi vermek için Yorum & Rating bölümünü ziyaret edin.',
            'success'
        );
    }
}

// Sipariş bildirimi ekle
function addOrderNotification(orderData) {
    addNotification(
        '🎯 Yeni Sipariş Oluşturuldu',
        `${orderData.platform.toUpperCase()} platformu için ${orderData.commentCount} yorum siparişiniz alındı. Sipariş ID: ${orderData.id}`,
        'order'
    );
}

// Ödeme bildirimi ekle
function addPaymentNotification(status, message) {
    const title = status === 'success' ? '✅ Ödeme Başarılı' : '❌ Ödeme Başarısız';
    addNotification(title, message, status === 'success' ? 'success' : 'error');
}

console.log('✅ Dashboard başarıyla yüklendi!');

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
<replit_final_file>// Dashboard.js - Kullanıcı Dashboard Yönetimi

// Configuration
const CONFIG = {
    API_BASE_URL: window.location.hostname.includes('replit.dev')
        ? '/api'
        : window.location.protocol + '//' + window.location.hostname + ':8080/api', // Changed port to 8080 as per common practice and potential server setup
    TOKEN_KEY: 'lansmanpro_token',
    USER_KEY: 'lansmanpro_user'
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
    const token = localStorage.getItem('lansmanpro_token');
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
            localStorage.removeItem('lansmanpro_token');
            localStorage.removeItem('lansmanpro_user');
            window.location.href = 'auth.html';
            return;
        }
    } catch (error) {
        console.error('Invalid token format:', error);
        localStorage.removeItem('lansmanpro_token');
        localStorage.removeItem('lansmanpro_user');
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
                <p style="color: var(--primary-color); margin: 0; font-weight: 600;">Ürün bilgileri ${selectedPlatform.toUpperCase()}'dan çekiliyor...</p>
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
                    'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token')}`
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
    const dashboardDeliveryOptions = localStorage.getItem('dashboard-delivery-options');

    let deliveryOptions = [];
    if (dashboardDeliveryOptions) {
        deliveryOptions = JSON.parse(dashboardDeliveryOptions);
    } else if (adminDeliveryOptions) {
        const allOptions = JSON.parse(adminDeliveryOptions);
        deliveryOptions = allOptions.filter(opt => opt.active);
    }

    if (deliveryOptions.length > 0) {
        const selectedDeliveryOption = deliveryOptions.find(opt => {
            const optionValue = opt.duration.toLowerCase().includes('24') || opt.duration.toLowerCase().includes('saat') ? '24h' : '3days';
            return optionValue === selectedDelivery;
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
            basePriceElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${(basePrice / commentCount).toFixed(2)})`;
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
        deliveryPriceElement.textContent = deliveryPrice > 0 ? `+$${deliveryPrice}` : 'Ücretsiz';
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
        const token = localStorage.getItem('lansmanpro_token');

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
                    <i class="fas fa-box"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.totalProducts}</h3>
                    <p class="stat-label">Toplam Ürün</p>
                    <span class="stat-change neutral">Tüm zamanlar</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-check-circle" style="color: #28a745;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.completedOrders}</h3>
                    <p class="stat-label">Tamamlanan</p>
                    <span class="stat-change positive">+${stats.completedOrders} sipariş</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-clock" style="color: #ffc107;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.pendingOrders}</h3>
                    <p class="stat-label">Bekleyen</p>
                    <span class="stat-change neutral">Devam eden</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-chart-pie"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">$${stats.totalSpent.toFixed(0)}</h3>
                    <p class="stat-label">Toplam Harcama</p>
                    <span class="stat-change positive">Tüm zamanlar</span>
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
                        <button class="btn-details" onclick="viewOrderDetails('${order.id}')" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; transition: all 0.3s ease; text-decoration: none; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                            <i class="fas fa-eye"></i>
                            Detaylar
                        </button>
                        <button class="btn-outline btn-small" onclick="downloadOrderReport('${order.id}')">
                            <i class="fas fa-download"></i>
                            Rapor
                        </button>
                    </div>
                </div>
            `;
        });

        if (ordersContainer) {
            ordersContainer.innerHTML = ordersHTML;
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
    showAlert('Sipariş detayları yakında eklenecek!', 'info');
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
    console.log('🔔 Bildirimler başlatılıyor...');

    // Test bildirimleri ekle
    addTestNotifications();

    // Bildirim badge'ini güncelle
    updateNotificationBadge();
    loadNotifications();

    // DOM yüklendikten sonra bekle
    setTimeout(() => {
        const notificationBtn = document.querySelector('.notification-btn, #notificationButton');

        if (notificationBtn) {
            console.log('✅ Notification button found:', notificationBtn);

            // Event listener'ı ekle
            notificationBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('🔔 Notification button clicked!');
                toggleNotifications();
            });

            console.log('🔔 Notification button başarıyla yapılandırıldı');
        } else {
            console.error('❌ Notification button bulunamadı!');
        }
    }, 1000);
}

// Dashboard bildirim sistemi fonksiyonları (admin panelden adapte edildi)
let dashboardNotifications = [];

function toggleNotifications() {
    console.log('🔔 toggleNotifications çağrıldı');

    let panel = document.getElementById('notificationPanel');

    if (!panel) {
        // Panel yoksa oluştur
        createNotificationPanel();
        panel = document.getElementById('notificationPanel');
    }

    if (panel.style.display === 'none' || !panel.style.display) {
        panel.style.display = 'block';
        panel.classList.add('active');
        console.log('✅ Notification panel açıldı');
        markAllNotificationsAsRead();
    } else {
        panel.style.display = 'none';
        panel.classList.remove('active');
        console.log('✅ Notification panel kapatıldı');
    }
}

function createNotificationPanel() {
    const panelHTML = `
        <div class="notification-panel" id="notificationPanel" style="position: fixed; top: 80px; right: 20px; width: 350px; max-height: 400px; background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3); z-index: 9999; overflow-y: auto; display: none;">
            <div class="notification-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                <h4 style="color: #00d4aa; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-bell"></i>
                    Bildirimler
                </h4>
                <button onclick="closeNotifications()" style="background: none; border: none; color: #a0a0a0; cursor: pointer;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="notification-list" id="notificationList" style="padding: 1rem;">
                <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                    <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                    <p>Henüz bildirim yok</p>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', panelHTML);
    console.log('📋 Notification panel oluşturuldu');
}

function closeNotifications() {
    const panel = document.getElementById('notificationPanel');
    if (panel) {
        panel.style.display = 'none';
        panel.classList.remove('active');
    }
}

function addDashboardNotification(type, message, orderId = null) {
    const notification = {
        id: Date.now(),
        type: type,
        message: message,
        orderId: orderId,
        timestamp: new Date(),
        read: false
    };

    dashboardNotifications.unshift(notification);

    // En fazla 20 bildirim sakla
    if (dashboardNotifications.length > 20) {
        dashboardNotifications = dashboardNotifications.slice(0, 20);
    }

    // LocalStorage'a kaydet
    localStorage.setItem('user-notifications', JSON.stringify(dashboardNotifications));

    updateNotificationDisplay();
    updateNotificationBadge();

    console.log('📢 Dashboard bildirimi eklendi:', message);
}

function updateNotificationDisplay() {
    const list = document.getElementById('notificationList');
    if (!list) return;

    if (dashboardNotifications.length === 0) {
        list.innerHTML = `
            <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>Henüz bildirim yok</p>
            </div>
        `;
        return;
    }

    let html = '';
    dashboardNotifications.forEach(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const typeIcon = notification.type === 'order' ? 'fas fa-shopping-cart' :
                        notification.type === 'success' ? 'fas fa-check-circle' :
                        notification.type === 'info' ? 'fas fa-info-circle' : 'fas fa-bell';
        const typeColor = notification.type === 'order' ? '#00d4aa' :
                         notification.type === 'success' ? '#28a745' :
                         notification.type === 'info' ? '#17a2b8' : '#ffc107';

        html += `
            <div class="notification-item" style="padding: 0.75rem; margin-bottom: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 8px; border-left: 3px solid ${typeColor}; ${!notification.read ? 'background: rgba(0, 212, 170, 0.05);' : ''}">
                <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
                    <i class="${typeIcon}" style="color: ${typeColor}; margin-top: 0.25rem;"></i>
                    <div style="flex: 1;">
                        <p style="color: #ffffff; margin: 0 0 0.25rem 0; font-size: 0.9rem;">${notification.message}</p>
                        <small style="color: #a0a0a0; font-size: 0.75rem;">${timeAgo}</small>
                    </div>
                </div>
            </div>
        `;
    });

    list.innerHTML = html;
}

function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    if (!badge) return;

    const unreadCount = dashboardNotifications.filter(n => !n.read).length;

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function markAllNotificationsAsRead() {
    dashboardNotifications.forEach(n => n.read = true);
    localStorage.setItem('user-notifications', JSON.stringify(dashboardNotifications));
    updateNotificationDisplay();
    updateNotificationBadge();
}

function loadNotifications() {
    try {
        const stored = localStorage.getItem('user-notifications');
        if (stored) {
            dashboardNotifications = JSON.parse(stored);
            // Timestamp'leri Date objesine çevir
            dashboardNotifications.forEach(n => {
                if (typeof n.timestamp === 'string') {
                    n.timestamp = new Date(n.timestamp);
                }
            });
        }
        updateNotificationDisplay();
        updateNotificationBadge();
    } catch (error) {
        console.error('Bildirimler yüklenirken hata:', error);
        dashboardNotifications = [];
    }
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

function addOrderNotification(order) {
    const message = `🛒 Yeni sipariş oluşturuldu: ${order.platform?.toUpperCase()} - $${order.totalPrice}`;
    addDashboardNotification('order', message, order.id);
}

function addWelcomeNotification() {
    const message = '🎉 Dashboard\'a hoş geldiniz! İlk siparişinizi oluşturmaya hazırsınız.';
    addDashboardNotification('success', message);
}

function addTestNotifications() {
    // Test bildirimleri ekle
    const testNotifications = [
        {
            id: 'test1',
            title: '🎉 Hoş Geldiniz!',
            message: 'Dashboard\'a başarıyla giriş yaptınız.',
            type: 'success',
            timestamp: new Date().toISOString(),
            read: false
        },
        {
            id: 'test2',
            title: '📦 Sipariş Hatırlatması',
            message: 'İlk siparişinizi vererek başlayabilirsiniz.',
            type: 'info',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            read: false
        },
        {
            id: 'test3',
            title: '💰 Ödeme Seçenekleri',
            message: 'Kripto para ile güvenli ödeme yapabilirsiniz.',
            type: 'info',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            read: false
        },
        {
            id: 'test4',
            title: '🚀 Platform Desteği',
            message: 'Etsy, eBay ve Fiverr platformlarını destekliyoruz.',
            type: 'info',
            timestamp: new Date(Date.now() - 10800000).toISOString(),
            read: false
        },
        {
            id: 'test5',
            title: '⭐ Kaliteli Yorumlar',
            message: 'Tüm yorumlarımız gerçek hesaplardan yapılır.',
            type: 'success',
            timestamp: new Date(Date.now() - 14400000).toISOString(),
            read: false
        },
        {
            id: 'test6',
            title: '🎯 Hızlı Teslimat',
            message: '24 saat express teslimat seçeneği mevcut.',
            type: 'info',
            timestamp: new Date(Date.now() - 18000000).toISOString(),
            read: false
        },
        {
            id: 'test7',
            title: '💬 Destek Merkezi',
            message: 'Sorularınız için 7/24 destek hizmetimiz aktif.',
            type: 'info',
            timestamp: new Date(Date.now() - 21600000).toISOString(),
            read: false
        }
    ];

    // Mevcut bildirimler varsa onları koru, yoksa test bildirimlerini ekle
    const existing = localStorage.getItem('user-notifications');
    if (!existing || JSON.parse(existing).length === 0) {
        localStorage.setItem('user-notifications', JSON.stringify(testNotifications));
        console.log('🔔 Test bildirimleri eklendi:', testNotifications.length);
    }
}

function showAlert(message, type = 'info') {
    const existingAlert = document.querySelector('.alert-notification');
    if (existingAlert) {
        existingAlert.remove();
    }

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert-notification alert-${type}`;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 16px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;

    switch(type) {
        case 'success':
            alertDiv.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            break;
        case 'error':
            alertDiv.style.background = 'linear-gradient(135deg, #dc3545, #e55a2e)';
            break;
        case 'warning':
            alertDiv.style.background = 'linear-gradient(135deg, #ffc107, #fd7e14)';
            break;
        default:
            alertDiv.style.background = 'linear-gradient(135deg, #17a2b8, #007bff)';
    }

    alertDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; cursor: pointer; padding: 0 0 0 8px;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(() => {
        if (alertDiv) {
            alertDiv.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (alertDiv) alertDiv.remove();
            }, 300);
        }
    }, 5000);
}

function showPaymentWhatsAppPopup(orderData, totalPrice) {
    const modalHTML = `
        <div class="whatsapp-payment-popup-overlay" id="whatsappPaymentPopup" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="whatsapp-payment-popup" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 500px; padding: 2rem; text-align: center; position: relative; animation: slideUp 0.3s ease;">
                <div class="popup-icon" style="width: 80px; height: 80px; background: linear-gradient(135deg, #f7931a, #ff6b00); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 8px 30px rgba(247, 147, 26, 0.3);">
                    <i class="fab fa-bitcoin" style="font-size: 2.5rem; color: white;"></i>
                </div>

                <h3 style="color: var(--text-primary); margin-bottom: 1rem; font-size: 1.5rem;">Siparişiniz Başarıyla Oluşturuldu! 🎉</h3>

                <p style="color: var(--text-secondary); margin-bottom: 1.5rem; line-height: 1.6;">
                    Ödeme yönteminizi seçin ve güvenli ödemenizi tamamlayın.
                </p>

                <div style="display: grid; gap: 1rem; margin-bottom: 1.5rem;">
                    <button onclick="startCryptoPayment('${orderData.id}', '${totalPrice}')" style="background: linear-gradient(135deg, #f7931a, #ff6b00); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(247, 147, 26, 0.3);">
                        <i class="fab fa-bitcoin"></i>
                        Kripto Para ile Öde
                    </button>

                    <button onclick="openPaymentWhatsApp()" style="background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);">
                        <i class="fab fa-whatsapp"></i>
                        WhatsApp ile İletişim
                    </button>
                </div>

                <div style="background: rgba(37, 211, 102, 0.1); border: 1px solid rgba(37, 211, 102, 0.3); border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem;">
                    <p style="color: var(--text-primary); font-weight: 600; margin-bottom: 0.5rem;">
                        <i class="fas fa-phone" style="color: #25D366; margin-right: 0.5rem;"></i>
                        Müşteri Hizmetleri
                    </p>
                    <p style="color: #25D366; font-size: 1.25rem; font-weight: 700; margin: 0;">
                        0544 432 84 33
                    </p>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button onclick="closePaymentWhatsAppPopup()" style="background: rgba(51, 51, 68, 0.4); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
                        Daha Sonra
                    </button>
                </div>

                <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 1rem; margin-bottom: 0;">
                    Siparişinizi "Siparişlerim" bölümünden takip edebilirsiniz.
                </p>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function openPaymentWhatsApp() {
    const message = "Merhaba! Siparişim için ödeme yapmak istiyorum.";
    const phoneNumber = "905444328433";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    closePaymentWhatsAppPopup();
}

function closePaymentWhatsAppPopup() {
    const popup = document.getElementById('whatsappPaymentPopup');
    if (popup) {
        popup.remove();
    }
}

async function startCryptoPayment(orderId, amount) {
    try {
        const token = localStorage.getItem('lansmanpro_token');

        showAlert('💰 Kripto ödeme oluşturuluyor...', 'info');

        const response = await fetch('/api/payments/create-invoice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                orderId: orderId,
                amount: parseFloat(amount),
                currency: 'USD'
            })
        });

        const result = await response.json();
        console.log('💳 Kripto ödeme yanıtı:', result);

        if (result.success && result.payment_url) {
            // Popup'ı kapat
            closePaymentWhatsAppPopup();

            showAlert('🚀 Ödeme sayfasına yönlendiriliyorsunuz...', 'success');

            // 1 saniye bekle ve ardından yönlendir
            setTimeout(() => {
                // Yeni sekmede ödeme sayfasını aç
                const paymentWindow = window.open(result.payment_url, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');

                if (!paymentWindow) {
                    // Popup blocker varsa direkt yönlendir
                    window.location.href = result.payment_url;
                } else {
                    console.log('✅ Ödeme sayfası yeni sekmede açıldı');
                }

                // Ödeme durumunu kontrol et
                checkPaymentStatus(result.payment_id);
            }, 1000);

        } else {
            throw new Error(result.error || 'Ödeme oluşturulamadı - URL alınamadı');
        }

    } catch (error) {
        console.error('❌ Crypto payment error:', error);
        showAlert('❌ Kripto ödeme oluşturulamadı: ' + error.message, 'error');
    }
}

async function checkPaymentStatus(paymentId) {
    const token = localStorage.getItem('lansmanpro_token');
    let attempts = 0;
    const maxAttempts = 60; // 5 dakika kontrol et

    const checkInterval = setInterval(async () => {
        try {
            attempts++;

            const response = await fetch(`/api/payments/status/${paymentId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (result.success) {
                if (result.status === 'paid') {
                    clearInterval(checkInterval);
                    showAlert('🎉 Ödeme başarıyla tamamlandı! Siparişiniz işleme alındı.', 'success');
                    updateOrdersDisplay();
                    updateDashboardStats();
                } else if (result.status === 'failed' || result.status === 'cancel') {
                    clearInterval(checkInterval);
                    showAlert('❌ Ödeme başarısız oldu. Lütfen tekrar deneyin.', 'error');
                }
            }

            // 5 dakika sonra kontrol etmeyi bırak
            if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
            }

        } catch (error) {
            console.error('Payment status check error:', error);
            if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
            }
        }
    }, 5000); // Her 5 saniyede kontrol et
}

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

function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log('📊 Admin panelinden progress güncellemesi alındı:', updateData);

                    // Local orders'ı güncelle
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => o.id == updateData.orderId);

                    if (orderIndex !== -1) {
                        orders[orderIndex].progress = updateData.progress;
                        orders[orderIndex].status = updateData.status;
                        localStorage.setItem('userOrders', JSON.stringify(orders));

                        // UI'yi güncelle
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        updateDashboardStats();

                        // Progress bildirimi
                        if (updateData.progress >= 100) {
                            showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        }
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }

        if (e.key === 'admin-order-sync') {
            try {
                const syncData = JSON.parse(e.newValue || '{}');
                if (syncData.action === 'order-created') {
                    console.log('📦 Admin panelinden yeni sipariş sinyali alındı');
                    setTimeout(() => {
                        updateOrdersDisplay();
                        updateDashboardStats();
                    }, 500);
                }
            } catch (error) {
                console.error('Order sync parse error:', error);
            }
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

function loadLiveSupportSettings() {
    const settings = JSON.parse(localStorage.getItem('live-support-settings') || '{}');
    const isEnabled = settings.enabled || false;

    console.log('💬 Dashboard canlı destek ayarları yüklendi:', isEnabled);

    updateLiveSupportUI({ enabled: isEnabled });
}

function updateLiveSupportUI(settings) {
    const liveChatWidget = document.getElementById('liveChatWidget');
    const chatButton = document.querySelector('.chat-button');

    console.log('🎛️ Canlı destek UI güncelleniyor:', settings.enabled);

    if (liveChatWidget) {
        if (settings.enabled) {
            // Canlı destek aktif - göster
            liveChatWidget.style.display = 'block';
            liveChatWidget.style.visibility = 'visible';
            liveChatWidget.style.opacity = '1';

            // Chat button'a aktif stil ekle
            if (chatButton) {
                chatButton.style.animation = 'pulse 2s infinite';
                chatButton.title = 'Canlı Destek - Aktif';
            }

            console.log('✅ Canlı destek butonu aktif ve görünür');
        } else {
            // Canlı destek pasif - tamamen gizle
            liveChatWidget.style.display = 'none';
            liveChatWidget.style.visibility = 'hidden';
            liveChatWidget.style.opacity = '0';

            // Chat window'u da kapat
            const chatWindow = document.getElementById('chatWindow');
            if (chatWindow && chatWindow.classList.contains('active')) {
                chatWindow.classList.remove('active');
            }

            console.log('❌ Canlı destek butonu gizlendi');
        }
    }

    // Footer'daki canlı destek linklerini de kontrol et
    const liveSupportLinks = document.querySelectorAll('[onclick="startLiveChat()"], [onclick="openSupportModal()"]');
    liveSupportLinks.forEach(link => {
        if (settings.enabled) {
            link.style.display = '';
            link.style.pointerEvents = 'auto';
            link.style.opacity = '1';
        } else {
            link.style.display = 'none';
            link.style.pointerEvents = 'none';
            link.style.opacity = '0';
        }
    });
}

function displayProductInfo(product) {
    const productInfoPreview = document.getElementById('productInfoPreview');

    if (productInfoPreview) {
        const productName = product.name || 'Ürün Adı Bulunamadı';
        const productPrice = product.price || 0;
        const platform = product.platform || selectedPlatform;
        const currency = product.currency || 'USD';

        productInfoPreview.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(0, 184, 148, 0.1)); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 12px; margin: 1rem 0;">
                <h4 style="color: var(--primary-color); margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-check-circle"></i>
                    Ürün Bilgileri Çekildi
                </h4>

                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                    ${product.imageUrl ?
                        `<img src="${product.imageUrl}" alt="Product Image" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid rgba(0, 212, 170, 0.3);">` :
                        `<div style="width: 80px; height: 80px; background: rgba(255, 255, 255, 0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255, 255, 255, 0.2);">
                            <i class="fas fa-image" style="font-size: 2rem; color: rgba(255, 255, 255, 0.5);"></i>
                        </div>`
                    }

                    <div style="flex: 1;">
                        <h5 style="color: var(--text-primary); margin: 0 0 0.5rem 0; font-size: 1.1rem; line-height: 1.3;">${productName}</h5>

                        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
                            <span style="color: var(--primary-color); font-size: 1.3rem; font-weight: 700;">
                                ${currency === 'USD' ? '$' : currency}${productPrice.toFixed(2)}
                            </span>
                            <span style="background: rgba(0, 212, 170, 0.2); color: var(--primary-color); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">
                                ${platform}
                            </span>
                        </div>

                        ${product.rating ? `
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <div style="color: #ffd700;">
                                ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
                            </div>
                            <span style="color: var(--text-primary); font-weight: 600;">${product.rating}/5</span>
                            ${product.reviewCount ? `<span style="color: var(--text-secondary); font-size: 0.9rem;">(${product.reviewCount} yorum)</span>` : ''}
                        </div>
                        ` : ''}

                        ${product.shopName || product.sellerName ? `
                        <div style="color: var(--text-secondary); font-size: 0.9rem;">
                            <i class="fas fa-store" style="margin-right: 0.5rem;"></i>
                            ${product.shopName || product.sellerName}
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                    <p style="color: var(--text-secondary); margin: 0; font-size: 0.85rem; text-align: center;">
                        <i class="fas fa-info-circle" style="margin-right: 0.5rem;"></i>
                        Ürün bilgileri başarıyla çekildi. Şimdi yorum ayarlarınızı yapabilirsiniz.
                    </p>
                </div>
            </div>
        `;
        productInfoPreview.style.display = 'block';

        updatePriceFromProduct(productPrice);

        console.log(`✅ Ürün bilgileri görüntülendi: ${productName} - $${productPrice}`);
    }
}

// Admin panel entegrasyonu için eksik fonksiyonlar
function getUserData() {
    try {
        const userData = localStorage.getItem('lansmanpro_user');
        if (userData) {
            return JSON.parse(userData);
        }
        // Fallback - token'dan kullanıcı bilgisi çıkar
        const token = localStorage.getItem('lansmanpro_token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                return {
                    id: payload.userId,
                    name: payload.name || 'Kullanıcı',
                    email: payload.email || 'email@domain.com'
                };
            } catch (tokenError) {
                console.error('Token parse hatası:', tokenError);
            }
        }
        return {
            id: 'guest',
            name: 'Misafir Kullanıcı',
            email: 'guest@domain.com'
        };
    } catch (error) {
        console.error('User data alma hatası:', error);
        return {
            id: 'guest',
            name: 'Misafir Kullanıcı',
            email: 'guest@domain.com'
        };
    }
}

// Sipariş detayları görüntüleme fonksiyonu
function viewOrderDetails(orderId) {
    console.log('🔍 Sipariş detayları görüntüleniyor:', orderId);

    try {
        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        const order = orders.find(o => o.id == orderId);

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş için yorum detaylarını yükle
        loadOrderCommentDetails(orderId).then(commentDetails => {
            // Modal oluştur
            const modalHTML = `
                <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto;">
                    <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 900px; max-height: 95vh; overflow-y: auto; position: relative; margin: 20px;">
                        <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                            <h3 style="color: #ffffff; margin: 0;">📋 Sipariş Detayları</h3>
                            <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>

                        <div class="modal-body" style="padding: 2rem;">
                            <div class="order-info-grid" style="display: grid; gap: 1.5rem;">
                                <div class="order-basic-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">Genel Bilgiler</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem;">
                                            <span style="color: #a0a0a0;">Sipariş ID:</span>
                                            <span style="color: #ffffff; font-family: monospace;">${order.id}</span>
                                            <span style="color: #a0a0a0;">Platform:</span>
                                            <span style="color: #ffffff;">${order.platform?.toUpperCase() || 'N/A'}</span>
                                            <span style="color: #a0a0a0;">Durum:</span>
                                            <span style="color: #ffffff;">${getStatusText(order.status)}</span>
                                            <span style="color: #a0a0a0;">Tarih:</span>
                                            <span style="color: #ffffff;">${new Date(order.createdAt).toLocaleDateString('tr-TR')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="order-product-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">Ürün Bilgileri</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="margin-bottom: 1rem;">
                                            <span style="color: #a0a0a0; display: block; margin-bottom: 0.5rem;">Ürün URL:</span>
                                            <a href="${order.productUrl}" target="_blank" style="color: #00d4aa; text-decoration: none; word-break: break-all;">${order.productUrl}</a>
                                        </div>
                                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                            <div>
                                                <span style="color: #a0a0a0;">Yorum Sayısı:</span>
                                                <div style="color: #ffffff; font-weight: 600;">${order.commentCount} yorum</div>
                                            </div>
                                            <div>
                                                <span style="color: #a0a0a0;">Rating:</span>
                                                <div style="color: #ffffff;">${'★'.repeat(order.rating)}${'☆'.repeat(5 - order.rating)}</div>
                                            </div>
                                            <div>
                                                <span style="color: #a0a0a0;">Tutar:</span>
                                                <div style="color: #00d4aa; font-weight: 700; font-size: 1.1rem;">$${order.totalPrice}</div>
                                            </div>
                                        </div>
                                        ${order.customComment ? `
                                        <div style="margin-top: 1rem;">
                                            <span style="color: #a0a0a0; display: block; margin-bottom: 0.5rem;">Özel Yorum:</span>
                                            <div style="color: #ffffff; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                                "${order.customComment}"
                                            </div>
                                        </div>
                                        ` : ''}
                                    </div>
                                </div>

                                ${generateCommentDetailsDisplay(commentDetails, order.commentCount)}

                                <div class="order-progress-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">İlerleme Durumu</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                            <span style="color: #a0a0a0;">İlerleme</span>
                                            <span style="color: #ffffff; font-weight: 600;">${order.progress || 0}%</span>
                                        </div>
                                        <div style="width: 100%; height: 8px; background: rgba(51, 51, 68, 0.4); border-radius: 4px; overflow: hidden;">
                                            <div style="width: ${order.progress || 0}%; height: 100%; background: linear-gradient(90deg, #00d4aa, #00b894); transition: width 0.3s ease;"></div>
                                        </div>
                                        <div style="margin-top: 0.5rem; color: #a0a0a0; font-size: 0.9rem;">
                                            ${(order.progress || 0) >= 100 ? '🎉 Sipariş tamamlandı!' :
                                              (order.progress || 0) >= 75 ? '🔄 Son aşamada...' :
                                              (order.progress || 0) >= 50 ? '⚡ Hızla ilerliyor...' :
                                              (order.progress || 0) >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4); display: flex; gap: 1rem; justify-content: flex-end;">
                            <button onclick="closeOrderDetailsModal()" style="background: rgba(51, 51, 68, 0.4); color: #a0a0a0; border: 1px solid rgba(51, 51, 68, 0.6); padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">
                                Kapat
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHTML);
        });

    } catch (error) {
        console.error('❌ Sipariş detayları görüntüleme hatası:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu', 'error');
    }
}

async function loadOrderCommentDetails(orderId) {
    try {
        const response = await fetch('/api/admin/orders', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token') || 'guest-token'}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            const order = data.orders.find(o => o.id == orderId);
            return order?.comment_details || [];
        }
    } catch (error) {
        console.error('Yorum detayları yüklenirken hata:', error);
    }
    return [];
}

function generateCommentDetailsDisplay(commentDetails, commentCount) {
    if (!commentDetails || commentDetails.length === 0) {
        return `
            <div class="comment-details-info">
                <h4 style="color: #00d4aa; margin-bottom: 1rem;">💬 Yorum Detayları (${commentCount || 0}/5)</h4>
                <div style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); padding: 1rem; border-radius: 8px; text-align: center;">
                    <i class="fas fa-exclamation-triangle" style="color: #ffc107; font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                    <p style="color: #ffc107; margin: 0; font-weight: 600;">Yorum Detayları Bekleniyor</p>
                    <small style="color: #a0a0a0;">Bu sipariş için ${commentCount || 0} adet yorum detayı girmeniz gerekiyor.</small>
                </div>
            </div>
        `;
    }

    let html = `
        <div class="comment-details-info">
            <h4 style="color: #00d4aa; margin-bottom: 1rem;">💬 Yorum Detayları (${commentDetails.length}/${commentCount || 0})</h4>
            <div style="display: grid; gap: 1rem;">
    `;

    commentDetails.forEach((detail, index) => {
        html += `
            <div class="comment-detail-item" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 8px;">
                <h5 style="color: #00d4aa; margin: 0 0 0.75rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-comment"></i>
                    ${detail.comment_index}. Yorum
                </h5>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                    ${detail.order_number ? `
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-receipt" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Order:</span>
                        <span style="color: #ffffff; font-family: monospace; font-weight: 600;">${detail.order_number}</span>
                    </div>
                    ` : ''}
                    ${detail.tracking_number ? `
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-truck" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Takip:</span>
                        <span style="color: #ffffff; font-family: monospace; font-weight: 600;">${detail.tracking_number}</span>
                    </div>
                    ` : ''}
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-shipping-fast" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Durum:</span>
                        <span style="color: #ffffff; font-weight: 600;">${getShippingStatusDisplayText(detail.shipping_status)}</span>
                    </div>
                </div>
                ${detail.shipping_notes ? `
                <div style="margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                    <span style="color: #a0a0a0; font-size: 0.85rem;">Not:</span>
                    <p style="color: #ffffff; margin: 0.25rem 0 0 0; font-style: italic;">${detail.shipping_notes}</p>
                </div>
                ` : ''}
            </div>
        `;
    });

    html += `
            </div>
        </div>
    `;

    return html;
}

function getShippingStatusDisplayText(status) {
    const statusMap = {
        'not_shipped': '🔸 Henüz Kargoya Verilmedi',
        'preparing': '📦 Hazırlanıyor',
        'shipped': '🚚 Kargoya Verildi',
        'in_transit': '🛣️ Dağıtımda',
        'delivered': '✅ Teslim Edildi'
    };
    return statusMap[status] || '❓ Bilinmiyor';
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

// Real-time sipariş güncellemeleri için gelişmiş listener
function initializeRealTimeOrderUpdates() {
    console.log('🔄 Real-time sipariş güncellemeleri başlatılıyor...');

    // Admin panel ile senkronizasyon
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log('📊 Admin panelinden progress güncellemesi alındı:', updateData);

                    // Local orders'ı güncelle
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => o.id == updateData.orderId);

                    if (orderIndex !== -1) {
                        orders[orderIndex].progress = updateData.progress;
                        orders[orderIndex].status = updateData.status;
                        localStorage.setItem('userOrders', JSON.stringify(orders));

                        // UI'yi güncelle
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        updateDashboardStats();

                        // Progress bildirimi
                        if (updateData.progress >= 100) {
                            showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        }
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }

        if (e.key === 'admin-order-sync') {
            try {
                const syncData = JSON.parse(e.newValue || '{}');
                if (syncData.action === 'order-created') {
                    console.log('📦 Admin panelinden yeni sipariş sinyali alındı');
                    setTimeout(() => {
                        updateOrdersDisplay();
                        updateDashboardStats();
                    }, 500);
                }
            } catch (error) {
                console.error('Order sync parse error:', error);
            }
        }
    });

    // Periyodik senkronizasyon
    setInterval(() => {
        if (currentSection === 'orders') {
            updateOrdersDisplay();
        }
        updateDashboardStats();
    }, 30000); // 30 saniyede bir kontrol
}

// Shipping status helper fonksiyonları
function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': 'Henüz Kargoya Verilmedi',
        'preparing': 'Hazırlanıyor',
        'shipped': 'Kargoya Verildi',
        'in_transit': 'Dağıtımda',
        'delivered': 'Teslim Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'pending',
        'preparing': 'processing',
        'shipped': 'processing',
        'in_transit': 'processing',
        'delivered': 'completed'
    };
    return classMap[status] || 'pending';
}

function updatePriceFromProduct(productPrice) {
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
    const dashboardDeliveryOptions = localStorage.getItem('dashboard-delivery-options');

    let deliveryOptions = [];
    if (dashboardDeliveryOptions) {
        deliveryOptions = JSON.parse(dashboardDeliveryOptions);
    } else if (adminDeliveryOptions) {
        const allOptions = JSON.parse(adminDeliveryOptions);
        deliveryOptions = allOptions.filter(opt => opt.active);
    }

    if (deliveryOptions.length > 0) {
        const selectedDeliveryOption = deliveryOptions.find(opt => {
            const optionValue = opt.duration.toLowerCase().includes('24') || opt.duration.toLowerCase().includes('saat') ? '24h' : '3days';
            return optionValue === selectedDelivery;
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
            basePriceElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${(basePrice / commentCount).toFixed(2)})`;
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
        deliveryPriceElement.textContent = deliveryPrice > 0 ? `+$${deliveryPrice}` : 'Ücretsiz';
    }

    if (totalPriceElement) {
        totalPriceElement.textContent = `$${totalPrice}`;
    }
}

window.addEventListener('resize', function() {
    const sidebar = document.querySelector('.sidebar');

    if (window.innerWidth > 1024 && sidebar) {
        sidebar.classList.remove('active');
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            activeModal.classList.remove('active');
        }

        const chatWindow = document.querySelector('.chat-window.active');
        if (chatWindow) {
            chatWindow.classList.remove('active');
        }

        const ticketModal = document.getElementById('ticketModal');
        if (ticketModal) {
            closeTicketModal();
        }
    }

    if (e.ctrlKey && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const sections = ['dashboard', 'rating-maker', 'reviews', 'orders', 'profile', 'support'];
        const sectionIndex = parseInt(e.key) - 1;
        if (sections[sectionIndex]) {
            showSection(sections[sectionIndex]);
        }
    }
});

document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        console.log('👁️ Sayfa odaklandı, veriler yenileniyor...');
        updateDashboardStats();
    }
});

// Ticket oluşturma fonksiyonu
function createSupportTicket() {
    console.log('Creating support ticket...');

    const modalHTML = `
        <div class="ticket-modal-overlay" id="ticketModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="ticket-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-ticket-alt"></i> Yeni Destek Talebi
                    </h3>
                    <button onclick="closeTicketModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="supportTicketForm">
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Konu</label>
                            <input type="text" id="ticketSubject" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;" placeholder="Destek talebinizin konusu" required>
                        </div>

                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Kategori</label>
                            <select id="ticketCategory" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;">
                                <option value="teknik">Teknik Sorun</option>
                                <option value="siparis">Sipariş İşlemleri</option>
                                <option value="odeme">Ödeme Sorunları</option>
                                <option value="hesap">Hesap Yönetimi</option>
                                <option value="genel">Genel Bilgi</option>
                                <option value="diger">Diğer</option>
                            </select>
                        </div>

                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Öncelik</label>
                            <select id="ticketPriority" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;">
                                <option value="low">Düşük</option>
                                <option value="medium" selected>Orta</option>
                                <option value="high">Yüksek</option>
                                <option value="urgent">Acil</option>
                            </select>
                        </div>

                        <div class="form-group" style="margin-bottom: 2rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Mesaj</label>
                            <textarea id="ticketMessage" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; min-height: 120px; resize: vertical;" placeholder="Sorununuzu detaylı bir şekilde açıklayın..." required></textarea>
                        </div>

                        <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                            <button type="button" onclick="closeTicketModal()" class="btn btn-outline">İptal</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-paper-plane"></i> Ticket Gönder
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('supportTicketForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitSupportTicket();
    });
}

function closeTicketModal() {
    const modal = document.getElementById('ticketModal');
    if (modal) {
        modal.remove();
    }
}

function submitSupportTicket() {
    const subject = document.getElementById('ticketSubject').value.trim();
    const category = document.getElementById('ticketCategory').value;
    const priority = document.getElementById('ticketPriority').value;
    const message = document.getElementById('ticketMessage').value.trim();

    if (!subject || !message) {
        showAlert('Lütfen konu ve mesaj alanlarını doldurun!', 'error');
        return;
    }

    // Ticket verisini oluştur
    const ticketData = {
        id: 'TRZ-' + Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        created_at: new Date().toISOString(),
        user_email: localStorage.getItem('user_email') || 'user@example.com',
        user_name: localStorage.getItem('user_name') || 'Kullanıcı'
    };

    // API'ye ticket gönder
    fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token')}`
        },
        body: JSON.stringify(ticketData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(`✅ Destek talebiniz başarıyla oluşturuldu! Ticket ID: ${ticketData.id}`, 'success');
            closeTicketModal();

            // Admin'e bildirim gönder
            localStorage.setItem('admin-ticket-notification', JSON.stringify({
                action: 'ticket-created',
                ticket: ticketData,
                timestamp: Date.now()
            }));

        } else {
            throw new Error(data.error || 'Ticket oluşturulamadı');
        }
    })
    .catch(error => {
        console.error('Ticket creation error:', error);

        // Fallback: localStorage'a kaydet
        const existingTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        existingTickets.unshift(ticketData);
        localStorage.setItem('supportTickets', JSON.stringify(existingTickets));

        showAlert(`✅ Destek talebiniz oluşturuldu! Ticket ID: ${ticketData.id}`, 'success');
        closeTicketModal();

        // Admin'e bildirim gönder
        localStorage.setItem('admin-ticket-notification', JSON.stringify({
            action: 'ticket-created',
            ticket: ticketData,
            timestamp: Date.now()
        }));
    });
}

function loadTickets() {
    console.log('Tüm ticketlar yükleniyor...');
    // Ticket listesini doldur
    const ticketsContainer = document.querySelector('.tickets-container');
    const emptyTickets = document.querySelector('.empty-tickets');

    if (ticketsContainer && emptyTickets) {
        const storedTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');

        if (storedTickets.length === 0) {
            emptyTickets.style.display = 'block';
            ticketsContainer.innerHTML = '';
            return;
        } else {
            emptyTickets.style.display = 'none';
        }

        let ticketsHTML = '';
        storedTickets.forEach(ticket => {
            ticketsHTML += `
                <div class="ticket-item">
                    <div class="ticket-header">
                        <h4>${ticket.subject}</h4>
                        <span class="ticket-status ${ticket.status}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                    </div>
                    <div class="ticket-details">
                        <span class="ticket-id">ID: ${ticket.id}</span>
                        <span class="ticket-category">${ticket.category}</span>
                        <span class="ticket-date">${new Date(ticket.created_at).toLocaleDateString('tr-TR')}</span>
                    </div>
                    <div class="ticket-message">
                        ${ticket.message.substring(0, 150)}${ticket.message.length > 150 ? '...' : ''}
                    </div>
                </div>
            `;
        });
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

// Bildirim butonu işlevselliği - Global scope'da tanımla
window.toggleNotifications = function() {
    console.log('🔔 toggleNotifications fonksiyonu çağrıldı');

    try {
        // Mevcut paneli kontrol et
        let notificationPanel = document.querySelector('.notification-panel');

        if (notificationPanel) {
            // Panel varsa göster/gizle
            const isVisible = notificationPanel.style.display !== 'none' && notificationPanel.style.display !== '';

            if (isVisible) {
                notificationPanel.style.display = 'none';
                console.log('❌ Bildirim paneli kapatıldı');
            } else {
                notificationPanel.style.display = 'block';
                console.log('✅ Bildirim paneli açıldı');
            }
            return;
        }

        // Panel yoksa oluştur
        console.log('🔨 Yeni bildirim paneli oluşturuluyor...');

        const panel = document.createElement('div');
        panel.className = 'notification-panel';
        panel.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            width: 320px;
            max-height: 400px;
            background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%);
            border: 1px solid rgba(0, 212, 170, 0.3);
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0, 0.3);
            z-index: 9999;
            overflow-y: auto;
            display: block;
            animation: slideIn 0.3s ease;
        `;

        // Bildirimleri yükle
        const notifications = getStoredNotifications();

        let notificationItems = '';
        if (notifications.length === 0) {
            notificationItems = `
                <div class="empty-notifications" style="text-align: center; padding: 2rem; color: #a0a0a0;">
                    <i class="fas fa-bell-slash" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>Henüz bildiriminiz yok</p>
                    <small>Siparişleriniz için bildirimler burada görünecek</small>
                </div>
            `;
        } else {
            notificationItems = notifications.slice(0, 10).map(notification => {
                const timeAgo = getTimeAgo(new Date(notification.timestamp));
                const iconClass = getNotificationIcon(notification.type);
                const bgColor = notification.read ? 'rgba(51, 51, 68, 0.3)' : 'rgba(0, 212, 170, 0.1)';

                return `
                    <div class="notification-item" style="padding: 0.75rem; background: ${bgColor}; border-radius: 8px; margin-bottom: 0.5rem; cursor: pointer; transition: all 0.3s ease;" onclick="markNotificationAsRead('${notification.id}')" onmouseover="this.style.background='rgba(0, 212, 170, 0.2)'" onmouseout="this.style.background='${bgColor}'">
                        <div style="display: flex; align-items: flex-start; gap: 0.5rem;">
                            <i class="${iconClass}" style="color: #00d4aa; margin-top: 0.2rem; font-size: 1.1rem;"></i>
                            <div style="flex: 1;">
                                <div style="color: #ffffff; font-weight: 600; margin-bottom: 0.25rem; font-size: 0.9rem;">${notification.title}</div>
                                <div style="color: #a0a0a0; font-size: 0.8rem; line-height: 1.4;">${notification.message}</div>
                                <div style="color: #00d4aa; font-size: 0.7rem; margin-top: 0.25rem; font-weight: 500;">${timeAgo}</div>
                            </div>
                            ${!notification.read ? '<div style="width: 8px; height: 8px; background: #00d4aa; border-radius: 50%; margin-top: 0.5rem; flex-shrink: 0;"></div>' : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        panel.innerHTML = `
            <div class="notification-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                <h4 style="color: #00d4aa; margin: 0; display: flex; align-items: center; gap: 0.5rem; font-size: 1rem;">
                    <i class="fas fa-bell"></i>
                    Bildirimler (${notifications.length})
                </h4>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    ${notifications.some(n => !n.read) ? `<button onclick="markNotificationsAsRead(); window.toggleNotifications();" style="background: none; border: none; color: #00d4aa; cursor: pointer; font-size: 0.8rem; padding: 4px 8px; border-radius: 4px; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(0, 212, 170, 0.2)'" onmouseout="this.style.background='none'">Tümünü Okundu İşaretle</button>` : ''}
                    <button onclick="closeNotifications()" style="background: none; border: none; color: #a0a0a0; cursor: pointer; padding: 4px; border-radius: 4px; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(220, 53, 69, 0.2)'; this.style.color='#dc3545'" onmouseout="this.style.background='none'; this.style.color='#a0a0a0'">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="notification-list" style="padding: 1rem; max-height: 300px; overflow-y: auto;">
                ${notificationItems}
            </div>
        `;

        document.body.appendChild(panel);
        console.log('✅ Bildirim paneli oluşturuldu ve gösterildi');

        // Panel dışına tıklanınca kapat
        setTimeout(() => {
            document.addEventListener('click', function closeOutside(e) {
                const notificationBtn = document.querySelector('.notification-btn');
                if (panel && !panel.contains(e.target) && !notificationBtn.contains(e.target)) {
                    panel.style.display = 'none';
                    console.log('📱 Panel dışına tıklanarak kapatıldı');
                }
            });
        }, 100);

    } catch (error) {
        console.error('❌ Bildirim paneli hatası:', error);
        showAlert('Bildirimler yüklenirken hata oluştu', 'error');
    }
}

function closeNotifications() {
    const panel = document.querySelector('.notification-panel');
    if (panel) {
        panel.style.display = 'none';
    }
}

// Bildirim badge'ini güncelle
function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    const notifications = getStoredNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 99 ? '99+' : unreadCount.toString();
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }

    console.log(`🔔 Notification badge updated: ${unreadCount} unread notifications`);
}

// Bildirimleri localStorage'dan yükle
function loadNotifications() {
    const notifications = getStoredNotifications();
    console.log(`📱 ${notifications.length} notifications loaded from storage`);
    return notifications;
}

// Bildirimleri localStorage'dan al
function getStoredNotifications() {
    try {
        const stored = localStorage.getItem('user-notifications') || '[]';
        return JSON.parse(stored);
    } catch (error) {
        console.error('Notification loading error:', error);
        return [];
    }
}

// Bildirim ekle
function addNotification(title, message, type = 'info') {
    const notification = {
        id: Date.now().toString(),
        title: title,
        message: message,
        type: type,
        timestamp: new Date().toISOString(),
        read: false
    };

    const notifications = getStoredNotifications();
    notifications.unshift(notification);

    // Son 50 bildirimi tut
    if (notifications.length > 50) {
        notifications.splice(50);
    }

    localStorage.setItem('user-notifications', JSON.stringify(notifications));
    updateNotificationBadge();

    console.log('📬 New notification added:', title);
    return notification;
}

// Bildirimleri okundu olarak işaretle
function markNotificationAsRead(notificationId) {
    const notifications = getStoredNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('user-notifications', JSON.stringify(notifications));
        updateNotificationBadge();
    }
}

// Kullanıcı menüsü işlevselliği
function toggleUserMenu() {
    const existingMenu = document.querySelector('.user-dropdown-menu');

    if (existingMenu) {
        existingMenu.remove();
        return;
    }

    const userData = getUserData();
    const userMenuBtn = document.querySelector('.user-menu-btn');

    const dropdown = document.createElement('div');
    dropdown.className = 'user-dropdown-menu';
    dropdown.style.cssText = `
        position: fixed;
        top: 70px;
        right: 20px;
        width: 280px;
        background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%);
        border: 1px solid rgba(0, 212, 170, 0.3);
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 9999;
        overflow: hidden;
    `;

    dropdown.innerHTML = `
        <div class="user-menu-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4);">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div class="user-avatar-large" style="width: 50px; height: 50px; background: rgba(0, 212, 170, 0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #00d4aa; font-size: 1.5rem;">
                    <i class="fas fa-user"></i>
                </div>
                <div>
                    <div style="color: #ffffff; font-weight: 700; margin-bottom: 0.25rem;">${userData.name || 'Kullanıcı'}</div>
                    <div style="color: #a0a0a0; font-size: 0.85rem;">${userData.email || 'email@domain.com'}</div>
                    <div style="display: inline-block; background: rgba(0, 212, 170, 0.2); color: #00d4aa; padding: 0.125rem 0.5rem; border-radius: 10px; font-size: 0.7rem; margin-top: 0.25rem;">Pro Plan</div>
                </div>
            </div>
        </div>
        <div class="user-menu-items" style="padding: 0.5rem 0;">
            <a href="#profile" onclick="showUserProfile()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-user" style="width: 16px; color: #00d4aa;"></i>
                <span>Profil Ayarları</span>
            </a>
            <a href="#orders" onclick="showUserOrders()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-shopping-cart" style="width: 16px; color: #00d4aa;"></i>
                <span>Siparişlerim</span>
            </a>
            <a href="#support" onclick="showUserSupport()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-headset" style="width: 16px; color: #00d4aa;"></i>
                <span>Destek Merkezi</span>
            </a>
            <div style="height: 1px; background: rgba(51, 51, 68, 0.4); margin: 0.5rem 0;"></div>
            <a href="#" onclick="showAccountSettings()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-cog" style="width: 16px; color: #a0a0a0;"></i>
                <span>Hesap Ayarları</span>
            </a>
            <a href="#" onclick="logoutUser()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #ff4757; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-sign-out-alt" style="width: 16px; color: #ff4757;"></i>
                <span>Çıkış Yap</span>
            </a>
        </div>
    `;

    document.body.appendChild(dropdown);

    // Hover efektleri ekle
    const menuItems = dropdown.querySelectorAll('.user-menu-item');
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(0, 212, 170, 0.1)';
            this.style.color = '#ffffff';
        });
        item.addEventListener('mouseleave', function() {
            this.style.background = 'transparent';
            this.style.color = this.href.includes('#') && this.onclick.toString().includes('logout') ? '#ff4757' : '#a0a0a0';
        });
    });

    // Dropdown dışına tıklanınca kapat
    setTimeout(() => {
        document.addEventListener('click', function(e) {
            if (!dropdown.contains(e.target) && !userMenuBtn.contains(e.target)) {
                dropdown.remove();
            }
        });
    }, 100);
}

// Kullanıcı menüsü aksiyon fonksiyonları
function showUserProfile() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('profile');
    updateNavigation('profile');
}

function showUserOrders() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('orders');
    updateNavigation('orders');
}

function showUserSupport() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('support');
    updateNavigation('support');
}

function showAccountSettings() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showAlert('Hesap ayarları yakında eklenecek!', 'info');
}

function logoutUser() {
    document.querySelector('.user-dropdown-menu')?.remove();

    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        // Token ve kullanıcı verilerini temizle
        localStorage.removeItem('lansmanpro_token');
        localStorage.removeItem('lansmanpro_user');

        showAlert('Başarıyla çıkış yapıldı!', 'success');

        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
    }
}

// Zaman farkını hesapla
function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR');
}

// Bildirim türüne göre ikon
function getNotificationIcon(type) {
    const icons = {
        'success': 'fas fa-check-circle',
        'error': 'fas fa-exclamation-triangle',
        'warning': 'fas fa-exclamation-circle',
        'info': 'fas fa-info-circle',
        'order': 'fas fa-shopping-cart',
        'payment': 'fas fa-credit-card',
        'system': 'fas fa-cog'
    };
    return icons[type] || 'fas fa-bell';
}

// Tek bildirimi okundu işaretle
function markNotificationAsRead(notificationId) {
    const notifications = getStoredNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('user-notifications', JSON.stringify(notifications));
        updateNotificationBadge();
    }
}

// Hoş geldin bildirimi ekle
function addWelcomeNotification() {
    const notifications = getStoredNotifications();
    const hasWelcome = notifications.some(n => n.type === 'welcome');

    if (!hasWelcome) {
        addNotification(
            'Hoş Geldiniz! 🎉',
            'Dashboard\'a başarıyla giriş yaptınız. İlk siparişinizi vermek için Yorum & Rating bölümünü ziyaret edin.',
            'success'
        );
    }
}

// Sipariş bildirimi ekle
function addOrderNotification(orderData) {
    addNotification(
        '🎯 Yeni Sipariş Oluşturuldu',
        `${orderData.platform.toUpperCase()} platformu için ${orderData.commentCount} yorum siparişiniz alındı. Sipariş ID: ${orderData.id}`,
        'order'
    );
}

// Ödeme bildirimi ekle
function addPaymentNotification(status, message) {
    const title = status === 'success' ? '✅ Ödeme Başarılı' : '❌ Ödeme Başarısız';
    addNotification(title, message, status === 'success' ? 'success' : 'error');
}

console.log('✅ Dashboard başarıyla yüklendi!');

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
}<replit_final_file>
// Dashboard.js - Kullanıcı Dashboard Yönetimi

// Configuration
const CONFIG = {
    API_BASE_URL: window.location.hostname.includes('replit.dev')
        ? '/api'
        : window.location.protocol + '//' + window.location.hostname + ':8080/api', // Changed port to 8080 as per common practice and potential server setup
    TOKEN_KEY: 'lansmanpro_token',
    USER_KEY: 'lansmanpro_user'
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
    const token = localStorage.getItem('lansmanpro_token');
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
            localStorage.removeItem('lansmanpro_token');
            localStorage.removeItem('lansmanpro_user');
            window.location.href = 'auth.html';
            return;
        }
    } catch (error) {
        console.error('Invalid token format:', error);
        localStorage.removeItem('lansmanpro_token');
        localStorage.removeItem('lansmanpro_user');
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
                <p style="color: var(--primary-color); margin: 0; font-weight: 600;">Ürün bilgileri ${selectedPlatform.toUpperCase()}'dan çekiliyor...</p>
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
                    'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token')}`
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
    const dashboardDeliveryOptions = localStorage.getItem('dashboard-delivery-options');

    let deliveryOptions = [];
    if (dashboardDeliveryOptions) {
        deliveryOptions = JSON.parse(dashboardDeliveryOptions);
    } else if (adminDeliveryOptions) {
        const allOptions = JSON.parse(adminDeliveryOptions);
        deliveryOptions = allOptions.filter(opt => opt.active);
    }

    if (deliveryOptions.length > 0) {
        const selectedDeliveryOption = deliveryOptions.find(opt => {
            const optionValue = opt.duration.toLowerCase().includes('24') || opt.duration.toLowerCase().includes('saat') ? '24h' : '3days';
            return optionValue === selectedDelivery;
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
            basePriceElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${(basePrice / commentCount).toFixed(2)})`;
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
        deliveryPriceElement.textContent = deliveryPrice > 0 ? `+$${deliveryPrice}` : 'Ücretsiz';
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
        const token = localStorage.getItem('lansmanpro_token');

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
                    <i class="fas fa-box"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.totalProducts}</h3>
                    <p class="stat-label">Toplam Ürün</p>
                    <span class="stat-change neutral">Tüm zamanlar</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-check-circle" style="color: #28a745;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.completedOrders}</h3>
                    <p class="stat-label">Tamamlanan</p>
                    <span class="stat-change positive">+${stats.completedOrders} sipariş</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-clock" style="color: #ffc107;"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">${stats.pendingOrders}</h3>
                    <p class="stat-label">Bekleyen</p>
                    <span class="stat-change neutral">Devam eden</span>
                </div>
            </div>

            <div class="stat-card">
                <div class="stat-icon">
                    <i class="fas fa-chart-pie"></i>
                </div>
                <div class="stat-info">
                    <h3 class="stat-number">$${stats.totalSpent.toFixed(0)}</h3>
                    <p class="stat-label">Toplam Harcama</p>
                    <span class="stat-change positive">Tüm zamanlar</span>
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
                        <button class="btn-details" onclick="viewOrderDetails('${order.id}')" style="background: rgba(23, 162, 184, 0.1); color: #17a2b8; border: 1px solid rgba(23, 162, 184, 0.3); padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; transition: all 0.3s ease; text-decoration: none; display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem;">
                            <i class="fas fa-eye"></i>
                            Detaylar
                        </button>
                        <button class="btn-outline btn-small" onclick="downloadOrderReport('${order.id}')">
                            <i class="fas fa-download"></i>
                            Rapor
                        </button>
                    </div>
                </div>
            `;
        });

        if (ordersContainer) {
            ordersContainer.innerHTML = ordersHTML;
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
    showAlert('Sipariş detayları yakında eklenecek!', 'info');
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
    console.log('🔔 Bildirimler başlatılıyor...');

    // Test bildirimleri ekle
    addTestNotifications();

    // Bildirim badge'ini güncelle
    updateNotificationBadge();
    loadNotifications();

    // DOM yüklendikten sonra bekle
    setTimeout(() => {
        const notificationBtn = document.querySelector('.notification-btn, #notificationButton');

        if (notificationBtn) {
            console.log('✅ Notification button found:', notificationBtn);

            // Event listener'ı ekle
            notificationBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('🔔 Notification button clicked!');
                toggleNotifications();
            });

            console.log('🔔 Notification button başarıyla yapılandırıldı');
        } else {
            console.error('❌ Notification button bulunamadı!');
        }
    }, 1000);
}

// Dashboard bildirim sistemi fonksiyonları (admin panelden adapte edildi)
let dashboardNotifications = [];

function toggleNotifications() {
    console.log('🔔 toggleNotifications çağrıldı');

    let panel = document.getElementById('notificationPanel');

    if (!panel) {
        // Panel yoksa oluştur
        createNotificationPanel();
        panel = document.getElementById('notificationPanel');
    }

    if (panel.style.display === 'none' || !panel.style.display) {
        panel.style.display = 'block';
        panel.classList.add('active');
        console.log('✅ Notification panel açıldı');
        markAllNotificationsAsRead();
    } else {
        panel.style.display = 'none';
        panel.classList.remove('active');
        console.log('✅ Notification panel kapatıldı');
    }
}

function createNotificationPanel() {
    const panelHTML = `
        <div class="notification-panel" id="notificationPanel" style="position: fixed; top: 80px; right: 20px; width: 350px; max-height: 400px; background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(0, 212, 170, 0.3); border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3); z-index: 9999; overflow-y: auto; display: none;">
            <div class="notification-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                <h4 style="color: #00d4aa; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-bell"></i>
                    Bildirimler
                </h4>
                <button onclick="closeNotifications()" style="background: none; border: none; color: #a0a0a0; cursor: pointer;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="notification-list" id="notificationList" style="padding: 1rem;">
                <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                    <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                    <p>Henüz bildirim yok</p>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', panelHTML);
    console.log('📋 Notification panel oluşturuldu');
}

function closeNotifications() {
    const panel = document.getElementById('notificationPanel');
    if (panel) {
        panel.style.display = 'none';
        panel.classList.remove('active');
    }
}

function addDashboardNotification(type, message, orderId = null) {
    const notification = {
        id: Date.now(),
        type: type,
        message: message,
        orderId: orderId,
        timestamp: new Date(),
        read: false
    };

    dashboardNotifications.unshift(notification);

    // En fazla 20 bildirim sakla
    if (dashboardNotifications.length > 20) {
        dashboardNotifications = dashboardNotifications.slice(0, 20);
    }

    // LocalStorage'a kaydet
    localStorage.setItem('user-notifications', JSON.stringify(dashboardNotifications));

    updateNotificationDisplay();
    updateNotificationBadge();

    console.log('📢 Dashboard bildirimi eklendi:', message);
}

function updateNotificationDisplay() {
    const list = document.getElementById('notificationList');
    if (!list) return;

    if (dashboardNotifications.length === 0) {
        list.innerHTML = `
            <div class="empty-notification" style="text-align: center; color: #a0a0a0; padding: 2rem;">
                <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>Henüz bildirim yok</p>
            </div>
        `;
        return;
    }

    let html = '';
    dashboardNotifications.forEach(notification => {
        const timeAgo = getTimeAgo(notification.timestamp);
        const typeIcon = notification.type === 'order' ? 'fas fa-shopping-cart' :
                        notification.type === 'success' ? 'fas fa-check-circle' :
                        notification.type === 'info' ? 'fas fa-info-circle' : 'fas fa-bell';
        const typeColor = notification.type === 'order' ? '#00d4aa' :
                         notification.type === 'success' ? '#28a745' :
                         notification.type === 'info' ? '#17a2b8' : '#ffc107';

        html += `
            <div class="notification-item" style="padding: 0.75rem; margin-bottom: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 8px; border-left: 3px solid ${typeColor}; ${!notification.read ? 'background: rgba(0, 212, 170, 0.05);' : ''}">
                <div style="display: flex; align-items: flex-start; gap: 0.75rem;">
                    <i class="${typeIcon}" style="color: ${typeColor}; margin-top: 0.25rem;"></i>
                    <div style="flex: 1;">
                        <p style="color: #ffffff; margin: 0 0 0.25rem 0; font-size: 0.9rem;">${notification.message}</p>
                        <small style="color: #a0a0a0; font-size: 0.75rem;">${timeAgo}</small>
                    </div>
                </div>
            </div>
        `;
    });

    list.innerHTML = html;
}

function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    if (!badge) return;

    const unreadCount = dashboardNotifications.filter(n => !n.read).length;

    if (unreadCount > 0) {
        badge.textContent = unreadCount > 9 ? '9+' : unreadCount;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

function markAllNotificationsAsRead() {
    dashboardNotifications.forEach(n => n.read = true);
    localStorage.setItem('user-notifications', JSON.stringify(dashboardNotifications));
    updateNotificationDisplay();
    updateNotificationBadge();
}

function loadNotifications() {
    try {
        const stored = localStorage.getItem('user-notifications');
        if (stored) {
            dashboardNotifications = JSON.parse(stored);
            // Timestamp'leri Date objesine çevir
            dashboardNotifications.forEach(n => {
                if (typeof n.timestamp === 'string') {
                    n.timestamp = new Date(n.timestamp);
                }
            });
        }
        updateNotificationDisplay();
        updateNotificationBadge();
    } catch (error) {
        console.error('Bildirimler yüklenirken hata:', error);
        dashboardNotifications = [];
    }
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

function addOrderNotification(order) {
    const message = `🛒 Yeni sipariş oluşturuldu: ${order.platform?.toUpperCase()} - $${order.totalPrice}`;
    addDashboardNotification('order', message, order.id);
}

function addWelcomeNotification() {
    const message = '🎉 Dashboard\'a hoş geldiniz! İlk siparişinizi oluşturmaya hazırsınız.';
    addDashboardNotification('success', message);
}

function addTestNotifications() {
    // Test bildirimleri ekle
    const testNotifications = [
        {
            id: 'test1',
            title: '🎉 Hoş Geldiniz!',
            message: 'Dashboard\'a başarıyla giriş yaptınız.',
            type: 'success',
            timestamp: new Date().toISOString(),
            read: false
        },
        {
            id: 'test2',
            title: '📦 Sipariş Hatırlatması',
            message: 'İlk siparişinizi vererek başlayabilirsiniz.',
            type: 'info',
            timestamp: new Date(Date.now() - 3600000).toISOString(),
            read: false
        },
        {
            id: 'test3',
            title: '💰 Ödeme Seçenekleri',
            message: 'Kripto para ile güvenli ödeme yapabilirsiniz.',
            type: 'info',
            timestamp: new Date(Date.now() - 7200000).toISOString(),
            read: false
        },
        {
            id: 'test4',
            title: '🚀 Platform Desteği',
            message: 'Etsy, eBay ve Fiverr platformlarını destekliyoruz.',
            type: 'info',
            timestamp: new Date(Date.now() - 10800000).toISOString(),
            read: false
        },
        {
            id: 'test5',
            title: '⭐ Kaliteli Yorumlar',
            message: 'Tüm yorumlarımız gerçek hesaplardan yapılır.',
            type: 'success',
            timestamp: new Date(Date.now() - 14400000).toISOString(),
            read: false
        },
        {
            id: 'test6',
            title: '🎯 Hızlı Teslimat',
            message: '24 saat express teslimat seçeneği mevcut.',
            type: 'info',
            timestamp: new Date(Date.now() - 18000000).toISOString(),
            read: false
        },
        {
            id: 'test7',
            title: '💬 Destek Merkezi',
            message: 'Sorularınız için 7/24 destek hizmetimiz aktif.',
            type: 'info',
            timestamp: new Date(Date.now() - 21600000).toISOString(),
            read: false
        }
    ];

    // Mevcut bildirimler varsa onları koru, yoksa test bildirimlerini ekle
    const existing = localStorage.getItem('user-notifications');
    if (!existing || JSON.parse(existing).length === 0) {
        localStorage.setItem('user-notifications', JSON.stringify(testNotifications));
        console.log('🔔 Test bildirimleri eklendi:', testNotifications.length);
    }
}

function showAlert(message, type = 'info') {
    const existingAlert = document.querySelector('.alert-notification');
    if (existingAlert) {
        existingAlert.remove();
    }

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert-notification alert-${type}`;
    alertDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        padding: 16px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;

    switch(type) {
        case 'success':
            alertDiv.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
            break;
        case 'error':
            alertDiv.style.background = 'linear-gradient(135deg, #dc3545, #e55a2e)';
            break;
        case 'warning':
            alertDiv.style.background = 'linear-gradient(135deg, #ffc107, #fd7e14)';
            break;
        default:
            alertDiv.style.background = 'linear-gradient(135deg, #17a2b8, #007bff)';
    }

    alertDiv.innerHTML = `
        <div style="display: flex; align-items: center; gap: 12px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; cursor: pointer; padding: 0 0 0 8px;">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    document.body.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.style.transform = 'translateX(0)';
    }, 100);

    setTimeout(() => {
        if (alertDiv) {
            alertDiv.style.transform = 'translateX(400px)';
            setTimeout(() => {
                if (alertDiv) alertDiv.remove();
            }, 300);
        }
    }, 5000);
}

function showPaymentWhatsAppPopup(orderData, totalPrice) {
    const modalHTML = `
        <div class="whatsapp-payment-popup-overlay" id="whatsappPaymentPopup" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; animation: fadeIn 0.3s ease;">
            <div class="whatsapp-payment-popup" style="background: linear-gradient(135deg, var(--card-bg), rgba(37, 38, 64, 0.95)); border: 2px solid var(--primary-color); border-radius: var(--border-radius); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5); width: 90%; max-width: 500px; padding: 2rem; text-align: center; position: relative; animation: slideUp 0.3s ease;">
                <div class="popup-icon" style="width: 80px; height: 80px; background: linear-gradient(135deg, #f7931a, #ff6b00); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1.5rem; box-shadow: 0 8px 30px rgba(247, 147, 26, 0.3);">
                    <i class="fab fa-bitcoin" style="font-size: 2.5rem; color: white;"></i>
                </div>

                <h3 style="color: var(--text-primary); margin-bottom: 1rem; font-size: 1.5rem;">Siparişiniz Başarıyla Oluşturuldu! 🎉</h3>

                <p style="color: var(--text-secondary); margin-bottom: 1.5rem; line-height: 1.6;">
                    Ödeme yönteminizi seçin ve güvenli ödemenizi tamamlayın.
                </p>

                <div style="display: grid; gap: 1rem; margin-bottom: 1.5rem;">
                    <button onclick="startCryptoPayment('${orderData.id}', '${totalPrice}')" style="background: linear-gradient(135deg, #f7931a, #ff6b00); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(247, 147, 26, 0.3);">
                        <i class="fab fa-bitcoin"></i>
                        Kripto Para ile Öde
                    </button>

                    <button onclick="openPaymentWhatsApp()" style="background: linear-gradient(135deg, #25D366, #128C7E); color: white; border: none; border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.3s ease; box-shadow: 0 4px 20px rgba(37, 211, 102, 0.3);">
                        <i class="fab fa-whatsapp"></i>
                        WhatsApp ile İletişim
                    </button>
                </div>

                <div style="background: rgba(37, 211, 102, 0.1); border: 1px solid rgba(37, 211, 102, 0.3); border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem;">
                    <p style="color: var(--text-primary); font-weight: 600; margin-bottom: 0.5rem;">
                        <i class="fas fa-phone" style="color: #25D366; margin-right: 0.5rem;"></i>
                        Müşteri Hizmetleri
                    </p>
                    <p style="color: #25D366; font-size: 1.25rem; font-weight: 700; margin: 0;">
                        0544 432 84 33
                    </p>
                </div>

                <div style="display: flex; gap: 1rem; justify-content: center;">
                    <button onclick="closePaymentWhatsAppPopup()" style="background: rgba(51, 51, 68, 0.4); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 8px; padding: 1rem 2rem; font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
                        Daha Sonra
                    </button>
                </div>

                <p style="color: var(--text-secondary); font-size: 0.875rem; margin-top: 1rem; margin-bottom: 0;">
                    Siparişinizi "Siparişlerim" bölümünden takip edebilirsiniz.
                </p>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function openPaymentWhatsApp() {
    const message = "Merhaba! Siparişim için ödeme yapmak istiyorum.";
    const phoneNumber = "905444328433";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    closePaymentWhatsAppPopup();
}

function closePaymentWhatsAppPopup() {
    const popup = document.getElementById('whatsappPaymentPopup');
    if (popup) {
        popup.remove();
    }
}

async function startCryptoPayment(orderId, amount) {
    try {
        const token = localStorage.getItem('lansmanpro_token');

        showAlert('💰 Kripto ödeme oluşturuluyor...', 'info');

        const response = await fetch('/api/payments/create-invoice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                orderId: orderId,
                amount: parseFloat(amount),
                currency: 'USD'
            })
        });

        const result = await response.json();
        console.log('💳 Kripto ödeme yanıtı:', result);

        if (result.success && result.payment_url) {
            // Popup'ı kapat
            closePaymentWhatsAppPopup();

            showAlert('🚀 Ödeme sayfasına yönlendiriliyorsunuz...', 'success');

            // 1 saniye bekle ve ardından yönlendir
            setTimeout(() => {
                // Yeni sekmede ödeme sayfasını aç
                const paymentWindow = window.open(result.payment_url, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');

                if (!paymentWindow) {
                    // Popup blocker varsa direkt yönlendir
                    window.location.href = result.payment_url;
                } else {
                    console.log('✅ Ödeme sayfası yeni sekmede açıldı');
                }

                // Ödeme durumunu kontrol et
                checkPaymentStatus(result.payment_id);
            }, 1000);

        } else {
            throw new Error(result.error || 'Ödeme oluşturulamadı - URL alınamadı');
        }

    } catch (error) {
        console.error('❌ Crypto payment error:', error);
        showAlert('❌ Kripto ödeme oluşturulamadı: ' + error.message, 'error');
    }
}

async function checkPaymentStatus(paymentId) {
    const token = localStorage.getItem('lansmanpro_token');
    let attempts = 0;
    const maxAttempts = 60; // 5 dakika kontrol et

    const checkInterval = setInterval(async () => {
        try {
            attempts++;

            const response = await fetch(`/api/payments/status/${paymentId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (result.success) {
                if (result.status === 'paid') {
                    clearInterval(checkInterval);
                    showAlert('🎉 Ödeme başarıyla tamamlandı! Siparişiniz işleme alındı.', 'success');
                    updateOrdersDisplay();
                    updateDashboardStats();
                } else if (result.status === 'failed' || result.status === 'cancel') {
                    clearInterval(checkInterval);
                    showAlert('❌ Ödeme başarısız oldu. Lütfen tekrar deneyin.', 'error');
                }
            }

            // 5 dakika sonra kontrol etmeyi bırak
            if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
            }

        } catch (error) {
            console.error('Payment status check error:', error);
            if (attempts >= maxAttempts) {
                clearInterval(checkInterval);
            }
        }
    }, 5000); // Her 5 saniyede kontrol et
}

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

function initializeAdminSync() {
    console.log('🔄 Admin senkronizasyon başlatılıyor...');

    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log('📊 Admin panelinden progress güncellemesi alındı:', updateData);

                    // Local orders'ı güncelle
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => o.id == updateData.orderId);

                    if (orderIndex !== -1) {
                        orders[orderIndex].progress = updateData.progress;
                        orders[orderIndex].status = updateData.status;
                        localStorage.setItem('userOrders', JSON.stringify(orders));

                        // UI'yi güncelle
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        updateDashboardStats();

                        // Progress bildirimi
                        if (updateData.progress >= 100) {
                            showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        }
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }

        if (e.key === 'admin-order-sync') {
            try {
                const syncData = JSON.parse(e.newValue || '{}');
                if (syncData.action === 'order-created') {
                    console.log('📦 Admin panelinden yeni sipariş sinyali alındı');
                    setTimeout(() => {
                        updateOrdersDisplay();
                        updateDashboardStats();
                    }, 500);
                }
            } catch (error) {
                console.error('Order sync parse error:', error);
            }
        }
    });

    console.log('✅ Admin senkronizasyon aktif');
}

function loadLiveSupportSettings() {
    const settings = JSON.parse(localStorage.getItem('live-support-settings') || '{}');
    const isEnabled = settings.enabled || false;

    console.log('💬 Dashboard canlı destek ayarları yüklendi:', isEnabled);

    updateLiveSupportUI({ enabled: isEnabled });
}

function updateLiveSupportUI(settings) {
    const liveChatWidget = document.getElementById('liveChatWidget');
    const chatButton = document.querySelector('.chat-button');

    console.log('🎛️ Canlı destek UI güncelleniyor:', settings.enabled);

    if (liveChatWidget) {
        if (settings.enabled) {
            // Canlı destek aktif - göster
            liveChatWidget.style.display = 'block';
            liveChatWidget.style.visibility = 'visible';
            liveChatWidget.style.opacity = '1';

            // Chat button'a aktif stil ekle
            if (chatButton) {
                chatButton.style.animation = 'pulse 2s infinite';
                chatButton.title = 'Canlı Destek - Aktif';
            }

            console.log('✅ Canlı destek butonu aktif ve görünür');
        } else {
            // Canlı destek pasif - tamamen gizle
            liveChatWidget.style.display = 'none';
            liveChatWidget.style.visibility = 'hidden';
            liveChatWidget.style.opacity = '0';

            // Chat window'u da kapat
            const chatWindow = document.getElementById('chatWindow');
            if (chatWindow && chatWindow.classList.contains('active')) {
                chatWindow.classList.remove('active');
            }

            console.log('❌ Canlı destek butonu gizlendi');
        }
    }

    // Footer'daki canlı destek linklerini de kontrol et
    const liveSupportLinks = document.querySelectorAll('[onclick="startLiveChat()"], [onclick="openSupportModal()"]');
    liveSupportLinks.forEach(link => {
        if (settings.enabled) {
            link.style.display = '';
            link.style.pointerEvents = 'auto';
            link.style.opacity = '1';
        } else {
            link.style.display = 'none';
            link.style.pointerEvents = 'none';
            link.style.opacity = '0';
        }
    });
}

function displayProductInfo(product) {
    const productInfoPreview = document.getElementById('productInfoPreview');

    if (productInfoPreview) {
        const productName = product.name || 'Ürün Adı Bulunamadı';
        const productPrice = product.price || 0;
        const platform = product.platform || selectedPlatform;
        const currency = product.currency || 'USD';

        productInfoPreview.innerHTML = `
            <div style="background: linear-gradient(135deg, rgba(0, 212, 170, 0.1), rgba(0, 184, 148, 0.1)); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 12px; margin: 1rem 0;">
                <h4 style="color: var(--primary-color); margin: 0 0 1rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-check-circle"></i>
                    Ürün Bilgileri Çekildi
                </h4>

                <div style="display: flex; align-items: flex-start; gap: 1rem;">
                    ${product.imageUrl ?
                        `<img src="${product.imageUrl}" alt="Product Image" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 2px solid rgba(0, 212, 170, 0.3);">` :
                        `<div style="width: 80px; height: 80px; background: rgba(255, 255, 255, 0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2px solid rgba(255, 255, 255, 0.2);">
                            <i class="fas fa-image" style="font-size: 2rem; color: rgba(255, 255, 255, 0.5);"></i>
                        </div>`
                    }

                    <div style="flex: 1;">
                        <h5 style="color: var(--text-primary); margin: 0 0 0.5rem 0; font-size: 1.1rem; line-height: 1.3;">${productName}</h5>

                        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 0.5rem;">
                            <span style="color: var(--primary-color); font-size: 1.3rem; font-weight: 700;">
                                ${currency === 'USD' ? '$' : currency}${productPrice.toFixed(2)}
                            </span>
                            <span style="background: rgba(0, 212, 170, 0.2); color: var(--primary-color); padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.8rem; text-transform: uppercase; font-weight: 600;">
                                ${platform}
                            </span>
                        </div>

                        ${product.rating ? `
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
                            <div style="color: #ffd700;">
                                ${'★'.repeat(Math.floor(product.rating))}${'☆'.repeat(5 - Math.floor(product.rating))}
                            </div>
                            <span style="color: var(--text-primary); font-weight: 600;">${product.rating}/5</span>
                            ${product.reviewCount ? `<span style="color: var(--text-secondary); font-size: 0.9rem;">(${product.reviewCount} yorum)</span>` : ''}
                        </div>
                        ` : ''}

                        ${product.shopName || product.sellerName ? `
                        <div style="color: var(--text-secondary); font-size: 0.9rem;">
                            <i class="fas fa-store" style="margin-right: 0.5rem;"></i>
                            ${product.shopName || product.sellerName}
                        </div>
                        ` : ''}
                    </div>
                </div>

                <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                    <p style="color: var(--text-secondary); margin: 0; font-size: 0.85rem; text-align: center;">
                        <i class="fas fa-info-circle" style="margin-right: 0.5rem;"></i>
                        Ürün bilgileri başarıyla çekildi. Şimdi yorum ayarlarınızı yapabilirsiniz.
                    </p>
                </div>
            </div>
        `;
        productInfoPreview.style.display = 'block';

        updatePriceFromProduct(productPrice);

        console.log(`✅ Ürün bilgileri görüntülendi: ${productName} - $${productPrice}`);
    }
}

// Admin panel entegrasyonu için eksik fonksiyonlar
function getUserData() {
    try {
        const userData = localStorage.getItem('lansmanpro_user');
        if (userData) {
            return JSON.parse(userData);
        }
        // Fallback - token'dan kullanıcı bilgisi çıkar
        const token = localStorage.getItem('lansmanpro_token');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                return {
                    id: payload.userId,
                    name: payload.name || 'Kullanıcı',
                    email: payload.email || 'email@domain.com'
                };
            } catch (tokenError) {
                console.error('Token parse hatası:', tokenError);
            }
        }
        return {
            id: 'guest',
            name: 'Misafir Kullanıcı',
            email: 'guest@domain.com'
        };
    } catch (error) {
        console.error('User data alma hatası:', error);
        return {
            id: 'guest',
            name: 'Misafir Kullanıcı',
            email: 'guest@domain.com'
        };
    }
}

// Sipariş detayları görüntüleme fonksiyonu
function viewOrderDetails(orderId) {
    console.log('🔍 Sipariş detayları görüntüleniyor:', orderId);

    try {
        const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
        const order = orders.find(o => o.id == orderId);

        if (!order) {
            showAlert('Sipariş bulunamadı!', 'error');
            return;
        }

        // Sipariş için yorum detaylarını yükle
        loadOrderCommentDetails(orderId).then(commentDetails => {
            // Modal oluştur
            const modalHTML = `
                <div class="order-details-modal-overlay" id="orderDetailsModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000; overflow-y: auto;">
                    <div class="order-details-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 95%; max-width: 900px; max-height: 95vh; overflow-y: auto; position: relative; margin: 20px;">
                        <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                            <h3 style="color: #ffffff; margin: 0;">📋 Sipariş Detayları</h3>
                            <button onclick="closeOrderDetailsModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>

                        <div class="modal-body" style="padding: 2rem;">
                            <div class="order-info-grid" style="display: grid; gap: 1.5rem;">
                                <div class="order-basic-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">Genel Bilgiler</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="display: grid; grid-template-columns: auto 1fr; gap: 0.5rem 1rem;">
                                            <span style="color: #a0a0a0;">Sipariş ID:</span>
                                            <span style="color: #ffffff; font-family: monospace;">${order.id}</span>
                                            <span style="color: #a0a0a0;">Platform:</span>
                                            <span style="color: #ffffff;">${order.platform?.toUpperCase() || 'N/A'}</span>
                                            <span style="color: #a0a0a0;">Durum:</span>
                                            <span style="color: #ffffff;">${getStatusText(order.status)}</span>
                                            <span style="color: #a0a0a0;">Tarih:</span>
                                            <span style="color: #ffffff;">${new Date(order.createdAt).toLocaleDateString('tr-TR')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div class="order-product-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">Ürün Bilgileri</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="margin-bottom: 1rem;">
                                            <span style="color: #a0a0a0; display: block; margin-bottom: 0.5rem;">Ürün URL:</span>
                                            <a href="${order.productUrl}" target="_blank" style="color: #00d4aa; text-decoration: none; word-break: break-all;">${order.productUrl}</a>
                                        </div>
                                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem;">
                                            <div>
                                                <span style="color: #a0a0a0;">Yorum Sayısı:</span>
                                                <div style="color: #ffffff; font-weight: 600;">${order.commentCount} yorum</div>
                                            </div>
                                            <div>
                                                <span style="color: #a0a0a0;">Rating:</span>
                                                <div style="color: #ffffff;">${'★'.repeat(order.rating)}${'☆'.repeat(5 - order.rating)}</div>
                                            </div>
                                            <div>
                                                <span style="color: #a0a0a0;">Tutar:</span>
                                                <div style="color: #00d4aa; font-weight: 700; font-size: 1.1rem;">$${order.totalPrice}</div>
                                            </div>
                                        </div>
                                        ${order.customComment ? `
                                        <div style="margin-top: 1rem;">
                                            <span style="color: #a0a0a0; display: block; margin-bottom: 0.5rem;">Özel Yorum:</span>
                                            <div style="color: #ffffff; padding: 0.5rem; background: rgba(51, 51, 68, 0.3); border-radius: 4px; font-style: italic;">
                                                "${order.customComment}"
                                            </div>
                                        </div>
                                        ` : ''}
                                    </div>
                                </div>

                                ${generateCommentDetailsDisplay(commentDetails, order.commentCount)}

                                <div class="order-progress-info">
                                    <h4 style="color: #00d4aa; margin-bottom: 1rem;">İlerleme Durumu</h4>
                                    <div style="background: rgba(51, 51, 68, 0.3); padding: 1rem; border-radius: 8px;">
                                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                            <span style="color: #a0a0a0;">İlerleme</span>
                                            <span style="color: #ffffff; font-weight: 600;">${order.progress || 0}%</span>
                                        </div>
                                        <div style="width: 100%; height: 8px; background: rgba(51, 51, 68, 0.4); border-radius: 4px; overflow: hidden;">
                                            <div style="width: ${order.progress || 0}%; height: 100%; background: linear-gradient(90deg, #00d4aa, #00b894); transition: width 0.3s ease;"></div>
                                        </div>
                                        <div style="margin-top: 0.5rem; color: #a0a0a0; font-size: 0.9rem;">
                                            ${(order.progress || 0) >= 100 ? '🎉 Sipariş tamamlandı!' :
                                              (order.progress || 0) >= 75 ? '🔄 Son aşamada...' :
                                              (order.progress || 0) >= 50 ? '⚡ Hızla ilerliyor...' :
                                              (order.progress || 0) >= 25 ? '🚀 İşlem başladı...' : '📝 Sipariş alındı'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="modal-footer" style="padding: 1.5rem 2rem; border-top: 1px solid rgba(51, 51, 68, 0.4); display: flex; gap: 1rem; justify-content: flex-end;">
                            <button onclick="closeOrderDetailsModal()" style="background: rgba(51, 51, 68, 0.4); color: #a0a0a0; border: 1px solid rgba(51, 51, 68, 0.6); padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">
                                Kapat
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.body.insertAdjacentHTML('beforeend', modalHTML);
        });

    } catch (error) {
        console.error('❌ Sipariş detayları görüntüleme hatası:', error);
        showAlert('Sipariş detayları yüklenirken hata oluştu', 'error');
    }
}

async function loadOrderCommentDetails(orderId) {
    try {
        const response = await fetch('/api/admin/orders', {
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token') || 'guest-token'}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            const order = data.orders.find(o => o.id == orderId);
            return order?.comment_details || [];
        }
    } catch (error) {
        console.error('Yorum detayları yüklenirken hata:', error);
    }
    return [];
}

function generateCommentDetailsDisplay(commentDetails, commentCount) {
    if (!commentDetails || commentDetails.length === 0) {
        return `
            <div class="comment-details-info">
                <h4 style="color: #00d4aa; margin-bottom: 1rem;">💬 Yorum Detayları (${commentCount || 0}/5)</h4>
                <div style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); padding: 1rem; border-radius: 8px; text-align: center;">
                    <i class="fas fa-exclamation-triangle" style="color: #ffc107; font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                    <p style="color: #ffc107; margin: 0; font-weight: 600;">Yorum Detayları Bekleniyor</p>
                    <small style="color: #a0a0a0;">Bu sipariş için ${commentCount || 0} adet yorum detayı girmeniz gerekiyor.</small>
                </div>
            </div>
        `;
    }

    let html = `
        <div class="comment-details-info">
            <h4 style="color: #00d4aa; margin-bottom: 1rem;">💬 Yorum Detayları (${commentDetails.length}/${commentCount || 0})</h4>
            <div style="display: grid; gap: 1rem;">
    `;

    commentDetails.forEach((detail, index) => {
        html += `
            <div class="comment-detail-item" style="background: rgba(0, 212, 170, 0.1); border: 1px solid rgba(0, 212, 170, 0.3); padding: 1rem; border-radius: 8px;">
                <h5 style="color: #00d4aa; margin: 0 0 0.75rem 0; display: flex; align-items: center; gap: 0.5rem;">
                    <i class="fas fa-comment"></i>
                    ${detail.comment_index}. Yorum
                </h5>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                    ${detail.order_number ? `
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-receipt" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Order:</span>
                        <span style="color: #ffffff; font-family: monospace; font-weight: 600;">${detail.order_number}</span>
                    </div>
                    ` : ''}
                    ${detail.tracking_number ? `
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-truck" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Takip:</span>
                        <span style="color: #ffffff; font-family: monospace; font-weight: 600;">${detail.tracking_number}</span>
                    </div>
                    ` : ''}
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-shipping-fast" style="color: #00d4aa; font-size: 0.9rem;"></i>
                        <span style="color: #a0a0a0; font-size: 0.85rem;">Durum:</span>
                        <span style="color: #ffffff; font-weight: 600;">${getShippingStatusDisplayText(detail.shipping_status)}</span>
                    </div>
                </div>
                ${detail.shipping_notes ? `
                <div style="margin-top: 0.75rem; padding-top: 0.75rem; border-top: 1px solid rgba(255, 255, 255, 0.1);">
                    <span style="color: #a0a0a0; font-size: 0.85rem;">Not:</span>
                    <p style="color: #ffffff; margin: 0.25rem 0 0 0; font-style: italic;">${detail.shipping_notes}</p>
                </div>
                ` : ''}
            </div>
        `;
    });

    html += `
            </div>
        </div>
    `;

    return html;
}

function getShippingStatusDisplayText(status) {
    const statusMap = {
        'not_shipped': '🔸 Henüz Kargoya Verilmedi',
        'preparing': '📦 Hazırlanıyor',
        'shipped': '🚚 Kargoya Verildi',
        'in_transit': '🛣️ Dağıtımda',
        'delivered': '✅ Teslim Edildi'
    };
    return statusMap[status] || '❓ Bilinmiyor';
}

function closeOrderDetailsModal() {
    const modal = document.getElementById('orderDetailsModal');
    if (modal) {
        modal.remove();
    }
}

// Real-time sipariş güncellemeleri için gelişmiş listener
function initializeRealTimeOrderUpdates() {
    console.log('🔄 Real-time sipariş güncellemeleri başlatılıyor...');

    // Admin panel ile senkronizasyon
    window.addEventListener('storage', function(e) {
        if (e.key === 'admin-progress-update') {
            try {
                const updateData = JSON.parse(e.newValue || '{}');
                if (updateData.action === 'progress-update') {
                    console.log('📊 Admin panelinden progress güncellemesi alındı:', updateData);

                    // Local orders'ı güncelle
                    const orders = JSON.parse(localStorage.getItem('userOrders') || '[]');
                    const orderIndex = orders.findIndex(o => o.id == updateData.orderId);

                    if (orderIndex !== -1) {
                        orders[orderIndex].progress = updateData.progress;
                        orders[orderIndex].status = updateData.status;
                        localStorage.setItem('userOrders', JSON.stringify(orders));

                        // UI'yi güncelle
                        if (currentSection === 'orders') {
                            updateOrdersDisplay();
                        }
                        updateDashboardStats();

                        // Progress bildirimi
                        if (updateData.progress >= 100) {
                            showAlert(`🎉 Sipariş #${updateData.orderId} tamamlandı!`, 'success');
                        }
                    }
                }
            } catch (error) {
                console.error('Progress update parse error:', error);
            }
        }

        if (e.key === 'admin-order-sync') {
            try {
                const syncData = JSON.parse(e.newValue || '{}');
                if (syncData.action === 'order-created') {
                    console.log('📦 Admin panelinden yeni sipariş sinyali alındı');
                    setTimeout(() => {
                        updateOrdersDisplay();
                        updateDashboardStats();
                    }, 500);
                }
            } catch (error) {
                console.error('Order sync parse error:', error);
            }
        }
    });

    // Periyodik senkronizasyon
    setInterval(() => {
        if (currentSection === 'orders') {
            updateOrdersDisplay();
        }
        updateDashboardStats();
    }, 30000); // 30 saniyede bir kontrol
}

// Shipping status helper fonksiyonları
function getShippingStatusText(status) {
    const statusMap = {
        'not_shipped': 'Henüz Kargoya Verilmedi',
        'preparing': 'Hazırlanıyor',
        'shipped': 'Kargoya Verildi',
        'in_transit': 'Dağıtımda',
        'delivered': 'Teslim Edildi'
    };
    return statusMap[status] || 'Bilinmiyor';
}

function getShippingStatusClass(status) {
    const classMap = {
        'not_shipped': 'pending',
        'preparing': 'processing',
        'shipped': 'processing',
        'in_transit': 'processing',
        'delivered': 'completed'
    };
    return classMap[status] || 'pending';
}

function updatePriceFromProduct(productPrice) {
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
    const dashboardDeliveryOptions = localStorage.getItem('dashboard-delivery-options');

    let deliveryOptions = [];
    if (dashboardDeliveryOptions) {
        deliveryOptions = JSON.parse(dashboardDeliveryOptions);
    } else if (adminDeliveryOptions) {
        const allOptions = JSON.parse(adminDeliveryOptions);
        deliveryOptions = allOptions.filter(opt => opt.active);
    }

    if (deliveryOptions.length > 0) {
        const selectedDeliveryOption = deliveryOptions.find(opt => {
            const optionValue = opt.duration.toLowerCase().includes('24') || opt.duration.toLowerCase().includes('saat') ? '24h' : '3days';
            return optionValue === selectedDelivery;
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
            basePriceElement.textContent = `Yorum Ücreti (${commentCount} yorum × $${(basePrice / commentCount).toFixed(2)})`;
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
        deliveryPriceElement.textContent = deliveryPrice > 0 ? `+$${deliveryPrice}` : 'Ücretsiz';
    }

    if (totalPriceElement) {
        totalPriceElement.textContent = `$${totalPrice}`;
    }
}

window.addEventListener('resize', function() {
    const sidebar = document.querySelector('.sidebar');

    if (window.innerWidth > 1024 && sidebar) {
        sidebar.classList.remove('active');
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            activeModal.classList.remove('active');
        }

        const chatWindow = document.querySelector('.chat-window.active');
        if (chatWindow) {
            chatWindow.classList.remove('active');
        }

        const ticketModal = document.getElementById('ticketModal');
        if (ticketModal) {
            closeTicketModal();
        }
    }

    if (e.ctrlKey && e.key >= '1' && e.key <= '6') {
        e.preventDefault();
        const sections = ['dashboard', 'rating-maker', 'reviews', 'orders', 'profile', 'support'];
        const sectionIndex = parseInt(e.key) - 1;
        if (sections[sectionIndex]) {
            showSection(sections[sectionIndex]);
        }
    }
});

document.addEventListener('visibilitychange', function() {
    if (!document.hidden) {
        console.log('👁️ Sayfa odaklandı, veriler yenileniyor...');
        updateDashboardStats();
    }
});

// Ticket oluşturma fonksiyonu
function createSupportTicket() {
    console.log('Creating support ticket...');

    const modalHTML = `
        <div class="ticket-modal-overlay" id="ticketModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
            <div class="ticket-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto;">
                <div class="modal-header" style="padding: 2rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                    <h3 style="color: #ffffff; margin: 0; display: flex; align-items: center; gap: 0.5rem;">
                        <i class="fas fa-ticket-alt"></i> Yeni Destek Talebi
                    </h3>
                    <button onclick="closeTicketModal()" style="background: none; border: none; color: #a0a0a0; font-size: 1.5rem; cursor: pointer;">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" style="padding: 2rem;">
                    <form id="supportTicketForm">
                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Konu</label>
                            <input type="text" id="ticketSubject" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;" placeholder="Destek talebinizin konusu" required>
                        </div>

                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Kategori</label>
                            <select id="ticketCategory" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;">
                                <option value="teknik">Teknik Sorun</option>
                                <option value="siparis">Sipariş İşlemleri</option>
                                <option value="odeme">Ödeme Sorunları</option>
                                <option value="hesap">Hesap Yönetimi</option>
                                <option value="genel">Genel Bilgi</option>
                                <option value="diger">Diğer</option>
                            </select>
                        </div>

                        <div class="form-group" style="margin-bottom: 1.5rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Öncelik</label>
                            <select id="ticketPriority" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff;">
                                <option value="low">Düşük</option>
                                <option value="medium" selected>Orta</option>
                                <option value="high">Yüksek</option>
                                <option value="urgent">Acil</option>
                            </select>
                        </div>

                        <div class="form-group" style="margin-bottom: 2rem;">
                            <label style="display: block; color: #a0a0a0; margin-bottom: 0.5rem; font-weight: 600;">Mesaj</label>
                            <textarea id="ticketMessage" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; min-height: 120px; resize: vertical;" placeholder="Sorununuzu detaylı bir şekilde açıklayın..." required></textarea>
                        </div>

                        <div style="display: flex; gap: 1rem; justify-content: flex-end;">
                            <button type="button" onclick="closeTicketModal()" class="btn btn-outline">İptal</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-paper-plane"></i> Ticket Gönder
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    // Form submit handler
    document.getElementById('supportTicketForm').addEventListener('submit', function(e) {
        e.preventDefault();
        submitSupportTicket();
    });
}

function closeTicketModal() {
    const modal = document.getElementById('ticketModal');
    if (modal) {
        modal.remove();
    }
}

function submitSupportTicket() {
    const subject = document.getElementById('ticketSubject').value.trim();
    const category = document.getElementById('ticketCategory').value;
    const priority = document.getElementById('ticketPriority').value;
    const message = document.getElementById('ticketMessage').value.trim();

    if (!subject || !message) {
        showAlert('Lütfen konu ve mesaj alanlarını doldurun!', 'error');
        return;
    }

    // Ticket verisini oluştur
    const ticketData = {
        id: 'TRZ-' + Date.now(),
        subject: subject,
        category: category,
        priority: priority,
        message: message,
        status: 'open',
        created_at: new Date().toISOString(),
        user_email: localStorage.getItem('user_email') || 'user@example.com',
        user_name: localStorage.getItem('user_name') || 'Kullanıcı'
    };

    // API'ye ticket gönder
    fetch('/api/support/tickets', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('lansmanpro_token')}`
        },
        body: JSON.stringify(ticketData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showAlert(`✅ Destek talebiniz başarıyla oluşturuldu! Ticket ID: ${ticketData.id}`, 'success');
            closeTicketModal();

            // Admin'e bildirim gönder
            localStorage.setItem('admin-ticket-notification', JSON.stringify({
                action: 'ticket-created',
                ticket: ticketData,
                timestamp: Date.now()
            }));

        } else {
            throw new Error(data.error || 'Ticket oluşturulamadı');
        }
    })
    .catch(error => {
        console.error('Ticket creation error:', error);

        // Fallback: localStorage'a kaydet
        const existingTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');
        existingTickets.unshift(ticketData);
        localStorage.setItem('supportTickets', JSON.stringify(existingTickets));

        showAlert(`✅ Destek talebiniz oluşturuldu! Ticket ID: ${ticketData.id}`, 'success');
        closeTicketModal();

        // Admin'e bildirim gönder
        localStorage.setItem('admin-ticket-notification', JSON.stringify({
            action: 'ticket-created',
            ticket: ticketData,
            timestamp: Date.now()
        }));
    });
}

function loadTickets() {
    console.log('Tüm ticketlar yükleniyor...');
    // Ticket listesini doldur
    const ticketsContainer = document.querySelector('.tickets-container');
    const emptyTickets = document.querySelector('.empty-tickets');

    if (ticketsContainer && emptyTickets) {
        const storedTickets = JSON.parse(localStorage.getItem('supportTickets') || '[]');

        if (storedTickets.length === 0) {
            emptyTickets.style.display = 'block';
            ticketsContainer.innerHTML = '';
            return;
        } else {
            emptyTickets.style.display = 'none';
        }

        let ticketsHTML = '';
        storedTickets.forEach(ticket => {
            ticketsHTML += `
                <div class="ticket-item">
                    <div class="ticket-header">
                        <h4>${ticket.subject}</h4>
                        <span class="ticket-status ${ticket.status}">${ticket.status === 'open' ? 'Açık' : 'Kapalı'}</span>
                    </div>
                    <div class="ticket-details">
                        <span class="ticket-id">ID: ${ticket.id}</span>
                        <span class="ticket-category">${ticket.category}</span>
                        <span class="ticket-date">${new Date(ticket.created_at).toLocaleDateString('tr-TR')}</span>
                    </div>
                    <div class="ticket-message">
                        ${ticket.message.substring(0, 150)}${ticket.message.length > 150 ? '...' : ''}
                    </div>
                </div>
            `;
        });
        ticketsContainer.innerHTML = ticketsHTML;
    }
}

// Bildirim butonu işlevselliği - Global scope'da tanımla
window.toggleNotifications = function() {
    console.log('🔔 toggleNotifications fonksiyonu çağrıldı');

    try {
        // Mevcut paneli kontrol et
        let notificationPanel = document.querySelector('.notification-panel');

        if (notificationPanel) {
            // Panel varsa göster/gizle
            const isVisible = notificationPanel.style.display !== 'none' && notificationPanel.style.display !== '';

            if (isVisible) {
                notificationPanel.style.display = 'none';
                console.log('❌ Bildirim paneli kapatıldı');
            } else {
                notificationPanel.style.display = 'block';
                console.log('✅ Bildirim paneli açıldı');
            }
            return;
        }

        // Panel yoksa oluştur
        console.log('🔨 Yeni bildirim paneli oluşturuluyor...');

        const panel = document.createElement('div');
        panel.className = 'notification-panel';
        panel.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            width: 320px;
            max-height: 400px;
            background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%);
            border: 1px solid rgba(0, 212, 170, 0.3);
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0, 0.3);
            z-index: 9999;
            overflow-y: auto;
            display: block;
            animation: slideIn 0.3s ease;
        `;

        // Bildirimleri yükle
        const notifications = getStoredNotifications();

        let notificationItems = '';
        if (notifications.length === 0) {
            notificationItems = `
                <div class="empty-notifications" style="text-align: center; padding: 2rem; color: #a0a0a0;">
                    <i class="fas fa-bell-slash" style="font-size: 2rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <p>Henüz bildiriminiz yok</p>
                    <small>Siparişleriniz için bildirimler burada görünecek</small>
                </div>
            `;
        } else {
            notificationItems = notifications.slice(0, 10).map(notification => {
                const timeAgo = getTimeAgo(new Date(notification.timestamp));
                const iconClass = getNotificationIcon(notification.type);
                const bgColor = notification.read ? 'rgba(51, 51, 68, 0.3)' : 'rgba(0, 212, 170, 0.1)';

                return `
                    <div class="notification-item" style="padding: 0.75rem; background: ${bgColor}; border-radius: 8px; margin-bottom: 0.5rem; cursor: pointer; transition: all 0.3s ease;" onclick="markNotificationAsRead('${notification.id}')" onmouseover="this.style.background='rgba(0, 212, 170, 0.2)'" onmouseout="this.style.background='${bgColor}'">
                        <div style="display: flex; align-items: flex-start; gap: 0.5rem;">
                            <i class="${iconClass}" style="color: #00d4aa; margin-top: 0.2rem; font-size: 1.1rem;"></i>
                            <div style="flex: 1;">
                                <div style="color: #ffffff; font-weight: 600; margin-bottom: 0.25rem; font-size: 0.9rem;">${notification.title}</div>
                                <div style="color: #a0a0a0; font-size: 0.8rem; line-height: 1.4;">${notification.message}</div>
                                <div style="color: #00d4aa; font-size: 0.7rem; margin-top: 0.25rem; font-weight: 500;">${timeAgo}</div>
                            </div>
                            ${!notification.read ? '<div style="width: 8px; height: 8px; background: #00d4aa; border-radius: 50%; margin-top: 0.5rem; flex-shrink: 0;"></div>' : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        panel.innerHTML = `
            <div class="notification-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4); display: flex; align-items: center; justify-content: space-between;">
                <h4 style="color: #00d4aa; margin: 0; display: flex; align-items: center; gap: 0.5rem; font-size: 1rem;">
                    <i class="fas fa-bell"></i>
                    Bildirimler (${notifications.length})
                </h4>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    ${notifications.some(n => !n.read) ? `<button onclick="markNotificationsAsRead(); window.toggleNotifications();" style="background: none; border: none; color: #00d4aa; cursor: pointer; font-size: 0.8rem; padding: 4px 8px; border-radius: 4px; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(0, 212, 170, 0.2)'" onmouseout="this.style.background='none'">Tümünü Okundu İşaretle</button>` : ''}
                    <button onclick="closeNotifications()" style="background: none; border: none; color: #a0a0a0; cursor: pointer; padding: 4px; border-radius: 4px; transition: all 0.3s ease;" onmouseover="this.style.background='rgba(220, 53, 69, 0.2)'; this.style.color='#dc3545'" onmouseout="this.style.background='none'; this.style.color='#a0a0a0'">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="notification-list" style="padding: 1rem; max-height: 300px; overflow-y: auto;">
                ${notificationItems}
            </div>
        `;

        document.body.appendChild(panel);
        console.log('✅ Bildirim paneli oluşturuldu ve gösterildi');

        // Panel dışına tıklanınca kapat
        setTimeout(() => {
            document.addEventListener('click', function closeOutside(e) {
                const notificationBtn = document.querySelector('.notification-btn');
                if (panel && !panel.contains(e.target) && !notificationBtn.contains(e.target)) {
                    panel.style.display = 'none';
                    console.log('📱 Panel dışına tıklanarak kapatıldı');
                }
            });
        }, 100);

    } catch (error) {
        console.error('❌ Bildirim paneli hatası:', error);
        showAlert('Bildirimler yüklenirken hata oluştu', 'error');
    }
}

function closeNotifications() {
    const panel = document.querySelector('.notification-panel');
    if (panel) {
        panel.style.display = 'none';
    }
}

// Bildirim badge'ini güncelle
function updateNotificationBadge() {
    const badge = document.querySelector('.notification-badge');
    const notifications = getStoredNotifications();
    const unreadCount = notifications.filter(n => !n.read).length;

    if (badge) {
        if (unreadCount > 0) {
            badge.textContent = unreadCount > 9 ? '9+' : unreadCount.toString();
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    }

    console.log(`🔔 Notification badge updated: ${unreadCount} unread notifications`);
}

// Bildirimleri localStorage'dan yükle
function loadNotifications() {
    const notifications = getStoredNotifications();
    console.log(`📱 ${notifications.length} notifications loaded from storage`);
    return notifications;
}

// Bildirimleri localStorage'dan al
function getStoredNotifications() {
    try {
        const stored = localStorage.getItem('user-notifications') || '[]';
        return JSON.parse(stored);
    } catch (error) {
        console.error('Notification loading error:', error);
        return [];
    }
}

// Bildirim ekle
function addNotification(title, message, type = 'info') {
    const notification = {
        id: Date.now().toString(),
        title: title,
        message: message,
        type: type,
        timestamp: new Date().toISOString(),
        read: false
    };

    const notifications = getStoredNotifications();
    notifications.unshift(notification);

    // Son 50 bildirimi tut
    if (notifications.length > 50) {
        notifications.splice(50);
    }

    localStorage.setItem('user-notifications', JSON.stringify(notifications));
    updateNotificationBadge();

    console.log('📬 New notification added:', title);
    return notification;
}

// Bildirimleri okundu olarak işaretle
function markNotificationAsRead(notificationId) {
    const notifications = getStoredNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('user-notifications', JSON.stringify(notifications));
        updateNotificationBadge();
    }
}

// Kullanıcı menüsü işlevselliği
function toggleUserMenu() {
    const existingMenu = document.querySelector('.user-dropdown-menu');

    if (existingMenu) {
        existingMenu.remove();
        return;
    }

    const userData = getUserData();
    const userMenuBtn = document.querySelector('.user-menu-btn');

    const dropdown = document.createElement('div');
    dropdown.className = 'user-dropdown-menu';
    dropdown.style.cssText = `
        position: fixed;
        top: 70px;
        right: 20px;
        width: 280px;
        background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%);
        border: 1px solid rgba(0, 212, 170, 0.3);
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 9999;
        overflow: hidden;
    `;

    dropdown.innerHTML = `
        <div class="user-menu-header" style="padding: 1rem; border-bottom: 1px solid rgba(51, 51, 68, 0.4);">
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div class="user-avatar-large" style="width: 50px; height: 50px; background: rgba(0, 212, 170, 0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #00d4aa; font-size: 1.5rem;">
                    <i class="fas fa-user"></i>
                </div>
                <div>
                    <div style="color: #ffffff; font-weight: 700; margin-bottom: 0.25rem;">${userData.name || 'Kullanıcı'}</div>
                    <div style="color: #a0a0a0; font-size: 0.85rem;">${userData.email || 'email@domain.com'}</div>
                    <div style="display: inline-block; background: rgba(0, 212, 170, 0.2); color: #00d4aa; padding: 0.125rem 0.5rem; border-radius: 10px; font-size: 0.7rem; margin-top: 0.25rem;">Pro Plan</div>
                </div>
            </div>
        </div>
        <div class="user-menu-items" style="padding: 0.5rem 0;">
            <a href="#profile" onclick="showUserProfile()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-user" style="width: 16px; color: #00d4aa;"></i>
                <span>Profil Ayarları</span>
            </a>
            <a href="#orders" onclick="showUserOrders()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-shopping-cart" style="width: 16px; color: #00d4aa;"></i>
                <span>Siparişlerim</span>
            </a>
            <a href="#support" onclick="showUserSupport()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-headset" style="width: 16px; color: #00d4aa;"></i>
                <span>Destek Merkezi</span>
            </a>
            <div style="height: 1px; background: rgba(51, 51, 68, 0.4); margin: 0.5rem 0;"></div>
            <a href="#" onclick="showAccountSettings()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #a0a0a0; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-cog" style="width: 16px; color: #a0a0a0;"></i>
                <span>Hesap Ayarları</span>
            </a>
            <a href="#" onclick="logoutUser()" class="user-menu-item" style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; color: #ff4757; text-decoration: none; transition: all 0.3s ease;">
                <i class="fas fa-sign-out-alt" style="width: 16px; color: #ff4757;"></i>
                <span>Çıkış Yap</span>
            </a>
        </div>
    `;

    document.body.appendChild(dropdown);

    // Hover efektleri ekle
    const menuItems = dropdown.querySelectorAll('.user-menu-item');
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(0, 212, 170, 0.1)';
            this.style.color = '#ffffff';
        });
        item.addEventListener('mouseleave', function() {
            this.style.background = 'transparent';
            this.style.color = this.href.includes('#') && this.onclick.toString().includes('logout') ? '#ff4757' : '#a0a0a0';
        });
    });

    // Dropdown dışına tıklanınca kapat
    setTimeout(() => {
        document.addEventListener('click', function(e) {
            if (!dropdown.contains(e.target) && !userMenuBtn.contains(e.target)) {
                dropdown.remove();
            }
        });
    }, 100);
}

// Kullanıcı menüsü aksiyon fonksiyonları
function showUserProfile() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('profile');
    updateNavigation('profile');
}

function showUserOrders() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('orders');
    updateNavigation('orders');
}

function showUserSupport() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showSection('support');
    updateNavigation('support');
}

function showAccountSettings() {
    document.querySelector('.user-dropdown-menu')?.remove();
    showAlert('Hesap ayarları yakında eklenecek!', 'info');
}

function logoutUser() {
    document.querySelector('.user-dropdown-menu')?.remove();

    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        // Token ve kullanıcı verilerini temizle
        localStorage.removeItem('lansmanpro_token');
        localStorage.removeItem('lansmanpro_user');

        showAlert('Başarıyla çıkış yapıldı!', 'success');

        setTimeout(() => {
            window.location.href = 'auth.html';
        }, 1000);
    }
}

// Zaman farkını hesapla
function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Az önce';
    if (diffMins < 60) return `${diffMins} dakika önce`;
    if (diffHours < 24) return `${diffHours} saat önce`;
    if (diffDays < 7) return `${diffDays} gün önce`;
    return date.toLocaleDateString('tr-TR');
}

// Bildirim türüne göre ikon
function getNotificationIcon(type) {
    const icons = {
        'success': 'fas fa-check-circle',
        'error': 'fas fa-exclamation-triangle',
        'warning': 'fas fa-exclamation-circle',
        'info': 'fas fa-info-circle',
        'order': 'fas fa-shopping-cart',
        'payment': 'fas fa-credit-card',
        'system': 'fas fa-cog'
    };
    return icons[type] || 'fas fa-bell';
}

// Tek bildirimi okundu işaretle
function markNotificationAsRead(notificationId) {
    const notifications = getStoredNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    if (notification) {
        notification.read = true;
        localStorage.setItem('user-notifications', JSON.stringify(notifications));
        updateNotificationBadge();
    }
}

// Hoş geldin bildirimi ekle
function addWelcomeNotification() {
    const notifications = getStoredNotifications();
    const hasWelcome = notifications.some(n => n.type === 'welcome');

    if (!hasWelcome) {
        addNotification(
            'Hoş Geldiniz! 🎉',
            'Dashboard\'a başarıyla giriş yaptınız. İlk siparişinizi vermek için Yorum & Rating bölümünü ziyaret edin.',
            'success'
        );
    }
}

// Sipariş bildirimi ekle
function addOrderNotification(orderData) {
    addNotification(
        '🎯 Yeni Sipariş Oluşturuldu',
        `${orderData.platform.toUpperCase()} platformu için ${orderData.commentCount} yorum siparişiniz alındı. Sipariş ID: ${orderData.id}`,
        'order'
    );
}

// Ödeme bildirimi ekle
function addPaymentNotification(status, message) {
    const title = status === 'success' ? '✅ Ödeme Başarılı' : '❌ Ödeme Başarısız';
    addNotification(title, message, status === 'success' ? 'success' : 'error');
}

console.log('✅ Dashboard başarıyla yüklendi!');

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