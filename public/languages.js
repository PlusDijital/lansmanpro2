
// Multi-language support system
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
        feature_ai_optimization_desc: 'Mağazanızı Öne Çıkarın. Aligoritmayı optimize ederek performansı artırın.',
        feature_current_reports: 'Güncel Raporlar',
        feature_current_reports_desc: 'Gelişmiş raporlama sistemi ile Anlık takip Sistemi',
        feature_review_rating_boost: 'Yorum ve Rating ile Satışlarını Artır',
        feature_review_rating_boost_desc: 'Müşteri yorumları ve yüksek puanlarla güven kazanın, satışlarınızı artırın.',
        feature_real_transactions: 'Gerçek İşlemlerle Satış Artışı',
        feature_real_transactions_desc: 'Gerçek işlemler ve hesabının performansıyla satışlarını sürekli artır.',
        
        // Messages
        language_changed: 'Dil Türkçe olarak değiştirildi'
    },
    
    en: {
        // Header
        login: 'Sign In',
        register: 'Sign Up',
        dashboard: 'Dashboard',
        logout: 'Logout',
        
        // Navigation
        home: 'Home',
        services: 'Services',
        packages: 'Packages',
        contact: 'Contact',
        
        // Hero Section
        hero_badge: '🚀 Welcome to Lansman Pro: Grow Your Brand and Boost Sales',
        hero_title: 'One-Click E-commerce Success<br><span class="text-primary">with Artificial Intelligence</span>',
        hero_description: 'You\'re lucky to discover Lansman Pro! Boost your sales on Etsy, eBay, and Fiverr with Lansman Pro, the choice of the most successful sellers, best stores, and e-commerce experts!',
        
        // Live Stats
        active_users: 'Active Users',
        total_ratings: 'Total Ratings',
        sales_increase: 'Average Sales Increase',
        
        // Features
        features_title: 'Boost Your Sales<br><span class="text-primary">Launch Service</span>',
        features_description: 'Manage all platforms in one panel. Increase your sales on Etsy, eBay and Fiverr with Lansman Pro!',
        
        // Footer
        footer_description: 'Reliable review and rating services for your e-commerce success',
        footer_copyright: '© 2025 Lansman Pro. All rights reserved.',
        
        // CTA
        cta_title: 'Your Journey to Success<br><span class="text-primary">Starts Today</span>',
        cta_description: 'Sign up now and discover the power of Lansman Pro',
        
        // Buttons
        btn_register: 'Sign Up',
        btn_login: 'Sign In',
        btn_start_now: 'Register Now',
        
        // Feature Cards
        feature_detailed_analysis: 'Detailed Data Analysis',
        feature_detailed_analysis_desc: 'Measure the success of campaigns and strategies with detailed reports.',
        feature_ai_optimization: 'AI-Based Optimization',
        feature_ai_optimization_desc: 'Highlight Your Store. Optimize the algorithm to increase performance.',
        feature_current_reports: 'Current Reports',
        feature_current_reports_desc: 'Advanced reporting system with instant tracking system',
        feature_review_rating_boost: 'Boost Sales with Reviews and Ratings',
        feature_review_rating_boost_desc: 'Gain trust with customer reviews and high scores, increase your sales.',
        feature_real_transactions: 'Sales Increase with Real Transactions',
        feature_real_transactions_desc: 'Continuously increase your sales with real transactions and account performance.',
        
        // Messages
        language_changed: 'Language changed to English'
    },
    
    de: {
        // Header
        login: 'Anmelden',
        register: 'Registrieren',
        dashboard: 'Dashboard',
        logout: 'Abmelden',
        
        // Navigation
        home: 'Startseite',
        services: 'Dienstleistungen',
        packages: 'Pakete',
        contact: 'Kontakt',
        
        // Hero Section
        hero_badge: '🚀 Willkommen bei Lansman Pro: Wachsen Sie Ihre Marke und Steigern Sie Verkäufe',
        hero_title: 'Ein-Klick E-Commerce Erfolg<br><span class="text-primary">mit Künstlicher Intelligenz</span>',
        hero_description: 'Sie haben Glück, Lansman Pro zu entdecken! Steigern Sie Ihre Verkäufe auf Etsy, eBay und Fiverr mit Lansman Pro, der Wahl der erfolgreichsten Verkäufer, besten Geschäfte und E-Commerce-Experten!',
        
        // Live Stats
        active_users: 'Aktive Benutzer',
        total_ratings: 'Gesamtbewertungen',
        sales_increase: 'Durchschnittliche Verkaufssteigerung',
        
        // Features
        features_title: 'Steigern Sie Ihre Verkäufe<br><span class="text-primary">Launch-Service</span>',
        features_description: 'Verwalten Sie alle Plattformen in einem Panel. Steigern Sie Ihre Verkäufe auf Etsy, eBay und Fiverr mit Lansman Pro!',
        
        // Footer
        footer_description: 'Zuverlässige Bewertungs- und Rating-Services für Ihren E-Commerce-Erfolg',
        footer_copyright: '© 2025 Lansman Pro. Alle Rechte vorbehalten.',
        
        // CTA
        cta_title: 'Ihre Reise zum Erfolg<br><span class="text-primary">Beginnt Heute</span>',
        cta_description: 'Melden Sie sich jetzt an und entdecken Sie die Kraft von Lansman Pro',
        
        // Buttons
        btn_register: 'Registrieren',
        btn_login: 'Anmelden',
        btn_start_now: 'Jetzt Registrieren',
        
        // Feature Cards
        feature_detailed_analysis: 'Detaillierte Datenanalyse',
        feature_detailed_analysis_desc: 'Messen Sie den Erfolg von Kampagnen und Strategien mit detaillierten Berichten.',
        feature_ai_optimization: 'KI-basierte Optimierung',
        feature_ai_optimization_desc: 'Heben Sie Ihren Shop hervor. Optimieren Sie den Algorithmus zur Leistungssteigerung.',
        feature_current_reports: 'Aktuelle Berichte',
        feature_current_reports_desc: 'Erweiterte Berichterstattung mit sofortigem Tracking-System',
        feature_review_rating_boost: 'Verkäufe mit Bewertungen und Ratings steigern',
        feature_review_rating_boost_desc: 'Gewinnen Sie Vertrauen durch Kundenbewertungen und hohe Bewertungen, steigern Sie Ihre Verkäufe.',
        feature_real_transactions: 'Verkaufssteigerung durch echte Transaktionen',
        feature_real_transactions_desc: 'Steigern Sie kontinuierlich Ihre Verkäufe mit echten Transaktionen und Kontoleistung.',
        
        // Messages
        language_changed: 'Sprache auf Deutsch geändert'
    },
    
    es: {
        // Header
        login: 'Iniciar Sesión',
        register: 'Registrarse',
        dashboard: 'Panel',
        logout: 'Cerrar Sesión',
        
        // Navigation
        home: 'Inicio',
        services: 'Servicios',
        packages: 'Paquetes',
        contact: 'Contacto',
        
        // Hero Section
        hero_badge: '🚀 Bienvenido a Lansman Pro: Haz Crecer Tu Marca y Aumenta las Ventas',
        hero_title: 'Éxito en E-commerce de Un Clic<br><span class="text-primary">con Inteligencia Artificial</span>',
        hero_description: '¡Tienes suerte de descubrir Lansman Pro! Aumenta tus ventas en Etsy, eBay y Fiverr con Lansman Pro, la elección de los vendedores más exitosos, las mejores tiendas y expertos en e-commerce!',
        
        // Live Stats
        active_users: 'Usuarios Activos',
        total_ratings: 'Calificaciones Totales',
        sales_increase: 'Aumento Promedio de Ventas',
        
        // Features
        features_title: 'Aumenta Tus Ventas<br><span class="text-primary">Servicio de Lanzamiento</span>',
        features_description: 'Gestiona todas las plataformas en un panel. ¡Aumenta tus ventas en Etsy, eBay y Fiverr con Lansman Pro!',
        
        // Footer
        footer_description: 'Servicios confiables de reseñas y calificaciones para tu éxito en e-commerce',
        footer_copyright: '© 2025 Lansman Pro. Todos los derechos reservados.',
        
        // CTA
        cta_title: 'Tu Viaje al Éxito<br><span class="text-primary">Comienza Hoy</span>',
        cta_description: 'Regístrate ahora y descubre el poder de Lansman Pro',
        
        // Buttons
        btn_register: 'Registrarse',
        btn_login: 'Iniciar Sesión',
        btn_start_now: 'Registrarse Ahora',
        
        // Feature Cards
        feature_detailed_analysis: 'Análisis Detallado de Datos',
        feature_detailed_analysis_desc: 'Mide el éxito de campañas y estrategias con informes detallados.',
        feature_ai_optimization: 'Optimización Basada en IA',
        feature_ai_optimization_desc: 'Destaca tu Tienda. Optimiza el algoritmo para aumentar el rendimiento.',
        feature_current_reports: 'Informes Actuales',
        feature_current_reports_desc: 'Sistema de informes avanzado con sistema de seguimiento instantáneo',
        feature_review_rating_boost: 'Aumenta Ventas con Reseñas y Calificaciones',
        feature_review_rating_boost_desc: 'Gana confianza con reseñas de clientes y puntuaciones altas, aumenta tus ventas.',
        feature_real_transactions: 'Aumento de Ventas con Transacciones Reales',
        feature_real_transactions_desc: 'Aumenta continuamente tus ventas con transacciones reales y rendimiento de cuenta.',
        
        // Messages
        language_changed: 'Idioma cambiado a Español'
    }
};

// Language management functions
let currentLanguage = 'tr';

function getCurrentLanguage() {
    return currentLanguage;
}

function setLanguage(lang) {
    if (LANGUAGES[lang]) {
        currentLanguage = lang;
        localStorage.setItem('preferred_language', lang);
        return true;
    }
    return false;
}

function getTranslation(key) {
    return LANGUAGES[currentLanguage][key] || LANGUAGES['en'][key] || key;
}

function translatePage() {
    // Update all elements with data-lang attribute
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
    
    // Update specific elements by ID or class
    updateElementContent('.hero-badge', getTranslation('hero_badge'));
    updateElementContent('.hero-title', getTranslation('hero_title'));
    updateElementContent('.hero-description', getTranslation('hero_description'));
    updateElementContent('.features .section-title', getTranslation('features_title'));
    updateElementContent('.features .section-description', getTranslation('features_description'));
    updateElementContent('.footer-description', getTranslation('footer_description'));
    updateElementContent('.footer-bottom p', getTranslation('footer_copyright'));
    updateElementContent('.cta-title', getTranslation('cta_title'));
    updateElementContent('.cta-description', getTranslation('cta_description'));
    
    // Update language indicator
    const langIndicator = document.getElementById('currentLanguage');
    if (langIndicator) {
        langIndicator.textContent = currentLanguage.toUpperCase();
    }
    
    // Update document title and meta description
    updatePageMeta();
    
    console.log(`🌍 Sayfa ${currentLanguage.toUpperCase()} diline çevrildi`);
}

function updateElementContent(selector, content) {
    const element = document.querySelector(selector);
    if (element && content) {
        element.innerHTML = content;
    }
}

function updatePageMeta() {
    const titles = {
        tr: 'Lansman Pro - Tek Panelde E-ticaret Başarısı',
        en: 'Lansman Pro - E-commerce Success in One Panel',
        de: 'Lansman Pro - E-Commerce Erfolg in einem Panel',
        es: 'Lansman Pro - Éxito en E-commerce en Un Panel'
    };
    
    const descriptions = {
        tr: 'Etsy, eBay ve Fiverr\'da satışlarınızı artırmak için güvenilir yorumlar ve yüksek ratingler alın.',
        en: 'Get reliable reviews and high ratings to boost your sales on Etsy, eBay, and Fiverr.',
        de: 'Erhalten Sie zuverlässige Bewertungen und hohe Ratings, um Ihre Verkäufe auf Etsy, eBay und Fiverr zu steigern.',
        es: 'Obtén reseñas confiables y altas calificaciones para aumentar tus ventas en Etsy, eBay y Fiverr.'
    };
    
    document.title = titles[currentLanguage];
    
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute('content', descriptions[currentLanguage]);
    }
    
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
        ogTitle.setAttribute('content', titles[currentLanguage]);
    }
    
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
        ogDesc.setAttribute('content', descriptions[currentLanguage]);
    }
}

// Language switching functions for UI
function toggleLanguageDropdown() {
    const dropdown = document.getElementById('languageDropdown');
    if (dropdown) {
        dropdown.classList.toggle('active');
    }
}

function changeLanguage(lang) {
    if (setLanguage(lang)) {
        translatePage();
        
        // Close dropdown
        const dropdown = document.getElementById('languageDropdown');
        if (dropdown) {
            dropdown.classList.remove('active');
        }
        
        // Show success message
        showLanguageChangeMessage(getTranslation('language_changed'));
        
        // Dispatch custom event for other scripts
        window.dispatchEvent(new CustomEvent('languageChanged', { 
            detail: { language: lang } 
        }));
    }
}

function showLanguageChangeMessage(message) {
    // Create and show a temporary message
    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #00d4aa, #00b894);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 212, 170, 0.3);
        z-index: 10000;
        font-size: 14px;
        font-weight: 500;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `;
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    setTimeout(() => messageDiv.style.transform = 'translateX(0)', 100);
    setTimeout(() => {
        messageDiv.style.transform = 'translateX(400px)';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

// Get language from URL path
function getLanguageFromURL() {
    const path = window.location.pathname;
    
    // Check if URL starts with language code
    if (path.startsWith('/en/') || path === '/en') {
        return 'en';
    } else if (path.startsWith('/de/') || path === '/de') {
        return 'de';
    } else if (path.startsWith('/es/') || path === '/es') {
        return 'es';
    }
    
    // Default to Turkish for root path or other paths
    return 'tr';
}

// Update page meta tags based on language and URL
function updatePageMetaForURL() {
    const lang = currentLanguage;
    
    const titles = {
        tr: 'Lansman Pro - Tek Panelde E-ticaret Başarısı',
        en: 'Lansman Pro - E-commerce Success in One Panel',
        de: 'Lansman Pro - E-Commerce Erfolg in einem Panel',
        es: 'Lansman Pro - Éxito en E-commerce en Un Panel'
    };
    
    const descriptions = {
        tr: 'Etsy, eBay ve Fiverr\'da satışlarınızı artırmak için güvenilir yorumlar ve yüksek ratingler alın.',
        en: 'Get reliable reviews and high ratings to boost your sales on Etsy, eBay, and Fiverr.',
        de: 'Erhalten Sie zuverlässige Bewertungen und hohe Ratings, um Ihre Verkäufe auf Etsy, eBay und Fiverr zu steigern.',
        es: 'Obtén reseñas confiables y altas calificaciones para aumentar tus ventas en Etsy, eBay y Fiverr.'
    };
    
    // Update document language
    document.documentElement.lang = lang;
    
    // Update title
    document.title = titles[lang];
    
    // Update meta description
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute('content', descriptions[lang]);
    }
    
    // Update OG tags
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
        ogTitle.setAttribute('content', titles[lang]);
    }
    
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
        ogDesc.setAttribute('content', descriptions[lang]);
    }
    
    // Update canonical URL
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
        const baseURL = 'https://lansmanpro.com.tr';
        const canonicalURL = lang === 'en' ? baseURL : `${baseURL}/${lang}`;
        canonical.setAttribute('href', canonicalURL);
    }
}

// Initialize language system based on URL
function initializeLanguageSystem() {
    // Get language from URL path
    currentLanguage = getLanguageFromURL();
    
    // Store in localStorage for consistency
    localStorage.setItem('preferred_language', currentLanguage);
    
    // Apply translations
    setTimeout(() => {
        translatePage();
        updatePageMetaForURL();
        updateActiveLangLink();
    }, 100);
    
    console.log(`🌍 Dil sistemi başlatıldı. URL'den tespit edilen dil: ${currentLanguage.toUpperCase()}`);
    console.log(`🌍 Mevcut URL: ${window.location.pathname}`);
}

// Update active language link
function updateActiveLangLink() {
    const langLinks = document.querySelectorAll('.lang-link');
    const currentLang = getCurrentLanguage();
    
    langLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-lang') === currentLang) {
            link.classList.add('active');
        }
    });
}

// Language redirect function
function redirectToLanguage(langCode) {
    const currentPath = window.location.pathname;
    const currentSearch = window.location.search;
    const currentHash = window.location.hash;
    
    let newPath;
    
    if (langCode === 'en') {
        // For English, use root path
        if (currentPath.startsWith('/tr/') || currentPath.startsWith('/de/') || currentPath.startsWith('/es/')) {
            newPath = currentPath.substring(3) || '/';
        } else if (currentPath === '/tr' || currentPath === '/de' || currentPath === '/es') {
            newPath = '/';
        } else {
            newPath = currentPath;
        }
    } else {
        // For other languages, add language prefix
        if (currentPath.startsWith('/tr/') || currentPath.startsWith('/de/') || currentPath.startsWith('/es/')) {
            newPath = `/${langCode}${currentPath.substring(3)}`;
        } else if (currentPath === '/tr' || currentPath === '/de' || currentPath === '/es') {
            newPath = `/${langCode}`;
        } else if (currentPath === '/') {
            newPath = `/${langCode}`;
        } else {
            newPath = `/${langCode}${currentPath}`;
        }
    }
    
    const newURL = newPath + currentSearch + currentHash;
    window.location.href = newURL;
}

// Export functions for global use
window.LANGUAGES = LANGUAGES;
window.getCurrentLanguage = getCurrentLanguage;
window.setLanguage = setLanguage;
window.getTranslation = getTranslation;
window.translatePage = translatePage;
window.toggleLanguageDropdown = toggleLanguageDropdown;
window.changeLanguage = changeLanguage;
window.initializeLanguageSystem = initializeLanguageSystem;
