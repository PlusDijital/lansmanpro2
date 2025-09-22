

// Multi-language support system - Sadece Türkçe
const LANGUAGES = {
    tr: {
        // Header
        login: 'Giriş Yap',
        register: 'Kayıt Ol',
        dashboard: 'Dashboard',
        logout: 'Çıkış Yap',
        
        // Navigation
        home: 'Anasayfa',
        services: 'Hizmetler',
        packages: 'Paketler',
        contact: 'İletişim',
        
        // Hero Section
        hero_badge: '🚀 Lansman Pro\'ya Hoş Geldiniz: Markanızı Büyütün ve Satışları Artırın',
        hero_title: 'Yapay Zeka ile Tek Tıkla<br><span class="text-primary">E-ticaret Başarısı</span>',
        hero_description: 'Lansman Pro\'yu keşfettiğin için şanslısın! En başarılı satıcıların, en iyi mağazaların ve e-ticaret uzmanlarının tercihi olan Lansman Pro ile Etsy, eBay ve Fiverr\'da satışlarını artır!',
        
        // Live Stats
        active_users: 'Aktif Kullanıcı',
        total_ratings: 'Toplam Rating',
        sales_increase: 'Ortalama Satış Artışı',
        
        // Features
        features_title: 'Satışlarını Artır<br><span class="text-primary">Lansman Hizmeti</span>',
        features_description: 'Tüm platformları tek panelde yönet. Lansman Pro ile Etsy, eBay ve Fiverr\'da satışlarını artır!',
        
        // Footer
        footer_description: 'E-ticaret başarınız için güvenilir yorum ve rating hizmetleri',
        footer_copyright: '© 2025 Lansman Pro. Tüm hakları saklıdır.',
        
        // CTA
        cta_title: 'Başarıya Giden Yolculuğunuz<br><span class="text-primary">Bugün Başlasın</span>',
        cta_description: 'Hemen üye olun ve Lansman Pro\'nun gücünü keşfedin',
        
        // Buttons
        btn_register: 'Kayıt Ol',
        btn_login: 'Giriş Yap',
        btn_start_now: 'Hemen Kayıt Ol',
        
        // Feature Cards
        feature_detailed_analysis: 'Ayrıntılı Veri Analizi',
        feature_detailed_analysis_desc: 'Detaylı raporlar sayesinde kampanya ve stratejilerin başarısını ölçümle.',
        feature_ai_optimization: 'AI Tabanlı Optimizasyon',
        feature_ai_optimization_desc: 'Mağazanızı Öne Çıkarın. Algoritmalayı optimize ederek performansı artırın.',
        feature_current_reports: 'Güncel Raporlar',
        feature_current_reports_desc: 'Gelişmiş raporlama sistemi ile anlık takip sistemi',
        feature_review_rating_boost: 'Yorum ve Rating ile Satışlarını Artır',
        feature_review_rating_boost_desc: 'Müşteri yorumları ve yüksek puanlarla güven kazanın, satışlarınızı artırın.',
        feature_real_transactions: 'Gerçek İşlemlerle Satış Artışı',
        feature_real_transactions_desc: 'Gerçek işlemler ve hesabının performansıyla satışlarını sürekli artır.',
        
        // Messages
        language_changed: 'Sayfa Türkçe dilinde görüntüleniyor'
    }
};

// Language management functions - Sadece Türkçe destekli
let currentLanguage = 'tr';

function getCurrentLanguage() {
    return 'tr';
}

function setLanguage(lang) {
    // Sadece Türkçe kabul et
    currentLanguage = 'tr';
    localStorage.setItem('preferred_language', 'tr');
    return true;
}

function getTranslation(key) {
    return LANGUAGES.tr[key] || key;
}

function translatePage() {
    // Tüm elementleri Türkçe çevir
    document.querySelectorAll('[data-lang]').forEach(element => {
        const key = element.getAttribute('data-lang');
        const translation = getTranslation(key);
        
        if (element.tagName === 'INPUT' && element.type === 'submit') {
            element.value = translation;
        } else if (element.tagName === 'INPUT') {
            element.placeholder = translation;
        } else {
            element.innerHTML = translation;
        }
    });
    
    // Belirli elementleri güncelle
    updateElementContent('.hero-badge', getTranslation('hero_badge'));
    updateElementContent('.hero-title', getTranslation('hero_title'));
    updateElementContent('.hero-description', getTranslation('hero_description'));
    updateElementContent('.features .section-title', getTranslation('features_title'));
    updateElementContent('.features .section-description', getTranslation('features_description'));
    updateElementContent('.footer-description', getTranslation('footer_description'));
    updateElementContent('.footer-bottom p', getTranslation('footer_copyright'));
    updateElementContent('.cta-title', getTranslation('cta_title'));
    updateElementContent('.cta-description', getTranslation('cta_description'));
    
    // Sayfa meta bilgilerini güncelle
    updatePageMeta();
    
    console.log('🌍 Sayfa Türkçe dilinde görüntüleniyor');
}

function updateElementContent(selector, content) {
    const element = document.querySelector(selector);
    if (element && content) {
        element.innerHTML = content;
    }
}

function updatePageMeta() {
    const title = 'Lansman Pro - Tek Panelde E-ticaret Başarısı';
    const description = 'Etsy, eBay ve Fiverr\'da satışlarınızı artırmak için güvenilir yorumlar ve yüksek ratingler alın.';
    
    document.title = title;
    document.documentElement.lang = 'tr';
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute('content', description);
    }
    
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
        ogTitle.setAttribute('content', title);
    }
    
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
        ogDesc.setAttribute('content', description);
    }
}

// URL'den dil algılama - her zaman Türkçe döndür
function getLanguageFromURL() {
    return 'tr';
}

// Sayfa meta etiketlerini Türkçe için güncelle
function updatePageMetaForURL() {
    const title = 'Lansman Pro - Tek Panelde E-ticaret Başarısı';
    const description = 'Etsy, eBay ve Fiverr\'da satışlarınızı artırmak için güvenilir yorumlar ve yüksek ratingler alın.';
    
    document.documentElement.lang = 'tr';
    document.title = title;
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute('content', description);
    }
    
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
        ogTitle.setAttribute('content', title);
    }
    
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
        ogDesc.setAttribute('content', description);
    }
    
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
        canonical.setAttribute('href', 'https://lansmanpro.com.tr');
    }
}

// Dil sistemini başlat - her zaman Türkçe
function initializeLanguageSystem() {
    currentLanguage = 'tr';
    localStorage.setItem('preferred_language', 'tr');
    
    setTimeout(() => {
        translatePage();
        updatePageMetaForURL();
    }, 100);
    
    console.log('🌍 Dil sistemi Türkçe olarak başlatıldı');
}

// Global fonksiyonları dışa aktar
window.LANGUAGES = LANGUAGES;
window.getCurrentLanguage = getCurrentLanguage;
window.setLanguage = setLanguage;
window.getTranslation = getTranslation;
window.translatePage = translatePage;
window.initializeLanguageSystem = initializeLanguageSystem;

