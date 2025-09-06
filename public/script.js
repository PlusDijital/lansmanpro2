// Header dropdown functionality
document.addEventListener('DOMContentLoaded', function() {
    // Dropdown menu functionality
    const dropdownItems = document.querySelectorAll('.nav-item');

    dropdownItems.forEach(item => {
        const dropdown = item.querySelector('.dropdown-menu');
        if (dropdown) {
            item.addEventListener('mouseenter', function() {
                dropdown.style.opacity = '1';
                dropdown.style.visibility = 'visible';
                dropdown.style.transform = 'translateY(0)';
            });

            item.addEventListener('mouseleave', function() {
                dropdown.style.opacity = '0';
                dropdown.style.visibility = 'hidden';
                dropdown.style.transform = 'translateY(-10px)';
            });
        }
    });

    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.nav-mobile');

    if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileNav.classList.toggle('active');
            this.classList.toggle('active');
        });
    }

    // Responsive header check
    function checkResponsive() {
        const windowWidth = window.innerWidth;
        const desktopElements = document.querySelectorAll('.desktop-only');
        const mobileElements = document.querySelectorAll('.mobile-only');

        if (windowWidth <= 768) {
            desktopElements.forEach(el => el.style.display = 'none');
            mobileElements.forEach(el => el.style.display = 'flex');
        } else {
            desktopElements.forEach(el => el.style.display = 'flex');
            mobileElements.forEach(el => el.style.display = 'none');
        }
    }

    window.addEventListener('resize', checkResponsive);
    checkResponsive(); // Initial check
});

// Counter animation for statistics
function animateCounter(element, target, duration = 800) {
    let start = 0;
    const increment = target / (duration / 32);

    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            start = target;
            clearInterval(timer);
        }

        if (element.textContent.includes('%')) {
            element.textContent = Math.floor(start) + '%';
        } else if (element.textContent.includes('+')) {
            element.textContent = '+' + Math.floor(start) + '%';
        } else {
            element.textContent = Math.floor(start).toLocaleString();
        }
    }, 32);
}

// Initialize counters when page loads
document.addEventListener('DOMContentLoaded', function() {
    // Counter elements and their target values
    const counters = [
        { element: document.getElementById('totalReviews'), target: 1247 },
        { element: document.getElementById('activeUsers'), target: 12847 },
        { element: document.getElementById('totalRatings'), target: 847293 },
        { element: document.getElementById('salesIncrease'), target: 187 },
        { element: document.getElementById('avgDelivery'), target: 2.4 },
        { element: document.getElementById('ctaUsers'), target: 12847 },
        { element: document.getElementById('ctaSuccess'), target: 94 },
        { element: document.getElementById('ctaGrowth'), target: 187 }
    ];

    // Start counter animations with delay
    setTimeout(() => {
        counters.forEach(counter => {
            if (counter.element) {
                animateCounter(counter.element, counter.target);
            }
        });
    }, 500);

    // Initialize charts with proper timing
    if (document.readyState === 'complete') {
        setTimeout(initializeCharts, 500);
    } else {
        window.addEventListener('load', () => {
            setTimeout(initializeCharts, 1000);
        });
    }

    // Fallback initialization
    setTimeout(() => {
        if (typeof Chart !== 'undefined') {
            initializeCharts();
        }
    }, 3000);
});

// Chart initialization
function initializeCharts() {
    console.log('Initializing charts...');

    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
        console.log('Chart.js library not loaded, skipping chart initialization');
        return;
    }

    // Only initialize charts if we're on a page that has chart elements
    const chartSection = document.querySelector('.chart-section');
    if (!chartSection) {
        console.log('Chart section not found, skipping chart initialization');
        return;
    }

    // Sales Chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx) {
        console.log('Sales chart initialized');
        // Chart initialization code here
    }

    // Sales Chart implementation
    if (salesCtx) {
        try {
            new Chart(salesCtx, {
                type: 'line',
                data: {
                    labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'],
                    datasets: [{
                        label: 'Satış Artışı (%)',
                        data: [45, 78, 92, 134, 156, 187],
                        borderColor: '#00d4aa',
                        backgroundColor: 'rgba(0, 212, 170, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        }
                    }
                }
            });
            console.log('Sales chart initialized successfully');
        } catch (error) {
            console.error('Error initializing sales chart:', error);
        }
    } else {
        console.log('Sales chart canvas not found');
    }

    // Platform Chart
    const platformCtx = document.getElementById('platformChart');
    if (platformCtx) {
        try {
            new Chart(platformCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Etsy', 'eBay', 'Fiverr'],
                    datasets: [{
                        data: [45, 35, 20],
                        backgroundColor: ['#ffa500', '#007bff', '#28a745'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: '#a0a0a0',
                                padding: 20
                            }
                        }
                    }
                }
            });
            console.log('Platform chart initialized successfully');
        } catch (error) {
            console.error('Error initializing platform chart:', error);
        }
    } else {
        console.log('Platform chart canvas not found');
    }

    // Satisfaction Chart
    const satisfactionCtx = document.getElementById('satisfactionChart');
    if (satisfactionCtx) {
        try {
            new Chart(satisfactionCtx, {
                type: 'bar',
                data: {
                    labels: ['5 Yıldız', '4 Yıldız', '3 Yıldız', '2 Yıldız', '1 Yıldız'],
                    datasets: [{
                        label: 'Değerlendirme Sayısı',
                        data: [2847, 891, 245, 67, 23],
                        backgroundColor: '#00d4aa',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        }
                    }
                }
            });
            console.log('Satisfaction chart initialized successfully');
        } catch (error) {
            console.error('Error initializing satisfaction chart:', error);
        }
    } else {
        console.log('Satisfaction chart canvas not found');
    }

    // Growth Chart
    const growthCtx = document.getElementById('growthChart');
    if (growthCtx) {
        try {
            new Chart(growthCtx, {
                type: 'bar',
                data: {
                    labels: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz'],
                    datasets: [{
                        label: 'Büyüme (%)',
                        data: [23, 34, 45, 67, 78, 89],
                        backgroundColor: 'rgba(0, 212, 170, 0.8)',
                        borderRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        },
                        y: {
                            grid: {
                                color: 'rgba(51, 51, 68, 0.4)'
                            },
                            ticks: {
                                color: '#a0a0a0'
                            }
                        }
                    }
                }
            });
            console.log('Growth chart initialized successfully');
        } catch (error) {
            console.error('Error initializing growth chart:', error);
        }
    } else {
        console.log('Growth chart canvas not found');
    }
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            // Close mobile menu if open
            const mobileNav = document.getElementById('mobileNav');
            if (mobileNav.classList.contains('active')) {
                mobileNav.classList.remove('active');
            }
        }
    });
});

// Add scroll effect to header
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(10, 11, 30, 0.95)';
    } else {
        header.style.background = 'rgba(10, 11, 30, 0.8)';
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animateElements = document.querySelectorAll('.feature-card, .pricing-card, .testimonial-card, .stat-card, .chart-card');

    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Button click handlers
document.addEventListener('DOMContentLoaded', function() {
    // Giriş durumunu kontrol et
    checkUserStatus();

    // Login buttons
    const loginButtons = document.querySelectorAll('.btn');
    loginButtons.forEach(button => {
        if (button.textContent.includes('Giriş Yap')) {
            button.addEventListener('click', function() {
                window.location.href = 'auth.html';
            });
        }
    });

    // Register buttons
    const registerButtons = document.querySelectorAll('.btn');
    registerButtons.forEach(button => {
        if (button.textContent.includes('Kayıt Ol') || button.textContent.includes('Hemen Kayıt')) {
            button.addEventListener('click', function() {
                window.location.href = 'auth.html';
            });
        }
    });

    // Package selection buttons
    const packageButtons = document.querySelectorAll('.pricing-btn');
    packageButtons.forEach(button => {
        button.addEventListener('click', function() {
            const packageTitle = this.closest('.pricing-card').querySelector('.pricing-title').textContent;
            alert(`${packageTitle} paketi seçildi! Ödeme sayfası yakında açılacak.`);
        });
    });
});

// Giriş durumu kontrolü
function checkUserStatus() {
    const token = localStorage.getItem('trustreviewz_token');
    const user = localStorage.getItem('trustreviewz_user');

    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const dashboardBtn = document.getElementById('dashboardBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    if (token && user) {
        // Kullanıcı giriş yapmış
        if (loginBtn) loginBtn.style.display = 'none';
        if (registerBtn) registerBtn.style.display = 'none';
        if (dashboardBtn) dashboardBtn.style.display = 'inline-block';
        if (logoutBtn) logoutBtn.style.display = 'inline-block';
    } else {
        // Kullanıcı giriş yapmamış
        if (loginBtn) loginBtn.style.display = 'inline-block';
        if (registerBtn) registerBtn.style.display = 'inline-block';
        if (dashboardBtn) dashboardBtn.style.display = 'none';
        if (logoutBtn) logoutBtn.style.display = 'none';
    }
}

// Ana sayfadan çıkış yapma
function logoutFromHome() {
    if (confirm('Çıkış yapmak istediğinizden emin misiniz?')) {
        localStorage.removeItem('trustreviewz_token');
        localStorage.removeItem('trustreviewz_user');
        localStorage.removeItem('userOrders');
        localStorage.removeItem('notifications');

        // Butonları güncelle
        checkUserStatus();

        alert('Başarıyla çıkış yapıldı!');
    }
}

// Load admin data and apply to site
function loadAdminData() {
    const adminData = localStorage.getItem('adminData');
    if (adminData) {
        try {
            const data = JSON.parse(adminData);
            applyAdminData(data);
        } catch (error) {
            console.log('Admin data not found or invalid, using defaults');
        }
    }
}

function applyAdminData(data) {
    // Apply hero section data
    if (data.hero) {
        const heroBadge = document.querySelector('.hero-badge');
        const heroTitle = document.querySelector('.hero h1');
        const heroDescription = document.querySelector('.hero p');
        const heroBtn1 = document.querySelector('.hero .cta-buttons .btn-primary');
        const heroBtn2 = document.querySelector('.hero .cta-buttons .btn-secondary');

        if (heroBadge && data.hero.badge) heroBadge.textContent = data.hero.badge;
        if (heroTitle && data.hero.title) heroTitle.innerHTML = data.hero.title.replace(/\n/g, '<br>');
        if (heroDescription && data.hero.description) heroDescription.textContent = data.hero.description;
        if (heroBtn1 && data.hero.btn1) heroBtn1.textContent = data.hero.btn1;
        if (heroBtn2 && data.hero.btn2) heroBtn2.textContent = data.hero.btn2;
    }

    // Apply features section data
    if (data.features) {
        const featuresTitle = document.querySelector('.features h2');
        const featuresDescription = document.querySelector('.features .section-subtitle');

        if (featuresTitle && data.features.title) featuresTitle.innerHTML = data.features.title.replace(/\n/g, '<br>');
        if (featuresDescription && data.features.description) featuresDescription.textContent = data.features.description;

        // Apply feature items
        if (data.features.items && data.features.items.length > 0) {
            updateFeatureItems(data.features.items);
        }
    }

    // Apply pricing section data
    if (data.pricing) {
        const pricingTitle = document.querySelector('.pricing h2');
        const pricingDescription = document.querySelector('.pricing .section-subtitle');

        if (pricingTitle && data.pricing.title) pricingTitle.innerHTML = data.pricing.title.replace(/\n/g, '<br>');
        if (pricingDescription && data.pricing.description) pricingDescription.textContent = data.pricing.description;

        // Apply pricing packages
        if (data.pricing.packages && data.pricing.packages.length > 0) {
            updatePricingPackages(data.pricing.packages);
        }
    }

    // Apply testimonials section data
    if (data.testimonials) {
        const testimonialsTitle = document.querySelector('.testimonials .section-title');

        if (testimonialsTitle && data.testimonials.title) testimonialsTitle.innerHTML = data.testimonials.title.replace(/\n/g, '<br>');

        // Apply testimonial items
        if (data.testimonials.items && data.testimonials.items.length > 0) {
            updateTestimonialItems(data.testimonials.items);
        }
    }

    // Apply header data
    if (data.header) {
        const logoText = document.querySelector('.logo span');
        const headerBtn1 = document.querySelector('.auth-buttons .btn-outline');
        const headerBtn2 = document.querySelector('.auth-buttons .btn-primary');

        if (logoText && data.header.logoText) logoText.textContent = data.header.logoText;
        if (headerBtn1 && data.header.btn1) headerBtn1.textContent = data.header.btn1;
        if (headerBtn2 && data.header.btn2) headerBtn2.textContent = data.header.btn2;

        // Apply navigation items
        if (data.header.navigation && data.header.navigation.length > 0) {
            updateNavigationItems(data.header.navigation);
        }
    }

    // Apply footer data
    if (data.footer) {
        const footerDescription = document.querySelector('.footer-content .footer-section:first-child p');
        const copyrightText = document.querySelector('.footer-bottom p');

        if (footerDescription && data.footer.description) footerDescription.textContent = data.footer.description;
        if (copyrightText && data.footer.copyright) copyrightText.textContent = data.footer.copyright;

        // Apply footer sections
        if (data.footer.sections && data.footer.sections.length > 0) {
            updateFooterSections(data.footer.sections);
        }
    }

    // Apply CTA section data
    if (data.cta) {
        const ctaTitle = document.querySelector('.final-cta h2');
        const ctaDescription = document.querySelector('.final-cta .cta-description');
        const ctaUrgency = document.querySelector('.urgency-text');
        const ctaGuarantee = document.querySelector('.guarantee-text');

        if (ctaTitle && data.cta.title) ctaTitle.innerHTML = data.cta.title.replace(/\n/g, '<br>');
        if (ctaDescription && data.cta.description) ctaDescription.textContent = data.cta.description;
        if (ctaUrgency && data.cta.urgency) ctaUrgency.textContent = data.cta.urgency;
        if (ctaGuarantee && data.cta.guarantee) ctaGuarantee.textContent = data.cta.guarantee;

        // Apply CTA stats
        if (data.cta.stats && data.cta.stats.length > 0) {
            updateCtaStats(data.cta.stats);
        }
    }

    // Apply live stats data
    if (data.liveStats && data.liveStats.length > 0) {
        updateLiveStatsData(data.liveStats);
    }

    // Apply head and footer codes
    if (data.codes) {
        if (data.codes.headCode) {
            // Remove existing custom head code
            const existingHeadCode = document.getElementById('custom-head-code');
            if (existingHeadCode) {
                existingHeadCode.remove();
            }

            // Add new head code
            const headCodeDiv = document.createElement('div');
            headCodeDiv.id = 'custom-head-code';
            headCodeDiv.innerHTML = data.codes.headCode;
            document.head.appendChild(headCodeDiv);
        }

        if (data.codes.footerCode) {
            // Remove existing custom footer code
            const existingFooterCode = document.getElementById('custom-footer-code');
            if (existingFooterCode) {
                existingFooterCode.remove();
            }

            // Add new footer code before closing body tag
            const footerCodeDiv = document.createElement('div');
            footerCodeDiv.id = 'custom-footer-code';
            footerCodeDiv.innerHTML = data.codes.footerCode;
            document.body.appendChild(footerCodeDiv);
        }
    }

    console.log('✅ Site içeriği başarıyla güncellendi');
}

// Helper functions
function updateHeroStats(stats) {
    const statsContainer = document.querySelector('.hero-stats');
    if (statsContainer && stats.length > 0) {
        statsContainer.innerHTML = '';
        stats.forEach(stat => {
            const statElement = document.createElement('div');
            statElement.className = 'stat-item';
            statElement.innerHTML = `
                <div class="stat-number">${stat.number}</div>
                <div class="stat-label">${stat.label}</div>
            `;
            statsContainer.appendChild(statElement);
        });
    }
}

function updateServiceCards(services) {
    const servicesContainer = document.querySelector('.services-grid');
    if (servicesContainer && services.length > 0) {
        servicesContainer.innerHTML = '';
        services.forEach(service => {
            const serviceElement = document.createElement('div');
            serviceElement.className = 'service-card';
            serviceElement.innerHTML = `
                <div class="service-icon">
                    <i class="${service.icon}"></i>
                </div>
                <h3>${service.title}</h3>
                <p>${service.description}</p>
                <div class="service-price">${service.price}</div>
            `;
            servicesContainer.appendChild(serviceElement);
        });
    }
}

function updateTestimonials(testimonials) {
    const testimonialsContainer = document.querySelector('.testimonials-grid');
    if (testimonialsContainer && testimonials.length > 0) {
        testimonialsContainer.innerHTML = '';
        testimonials.forEach(testimonial => {
            const testimonialElement = document.createElement('div');
            testimonialElement.className = 'testimonial-card';
            testimonialElement.innerHTML = `
                <div class="testimonial-content">
                    <p>"${testimonial.content}"</p>
                </div>
                <div class="testimonial-author">
                    <img src="${testimonial.avatar}" alt="${testimonial.name}">
                    <div class="author-info">
                        <h4>${testimonial.name}</h4>
                        <span>${testimonial.role}</span>
                    </div>
                </div>
                <div class="testimonial-rating">
                    ${'★'.repeat(testimonial.rating)}
                </div>
            `;
            testimonialsContainer.appendChild(testimonialElement);
        });
    }
}

function updatePricingCards(pricing) {
    const pricingContainer = document.querySelector('.pricing-grid');
    if (pricingContainer && pricing.length > 0) {
        pricingContainer.innerHTML = '';
        pricing.forEach(plan => {
            const planElement = document.createElement('div');
            planElement.className = `pricing-card ${plan.featured ? 'featured' : ''}`;
            planElement.innerHTML = `
                ${plan.featured ? '<div class="featured-badge">En Popüler</div>' : ''}
                <h3>${plan.name}</h3>
                <div class="price">
                    <span class="currency">$</span>
                    <span class="amount">${plan.price}</span>
                    <span class="period">/${plan.period}</span>
                </div>
                <ul class="features">
                    ${plan.features.map(feature => `<li><i class="fas fa-check"></i> ${feature}</li>`).join('')}
                </ul>
                <button class="btn btn-primary">Başla</button>
            `;
            pricingContainer.appendChild(planElement);
        });
    }
}

function updateFooterSections(sections) {
    const footerContent = document.querySelector('.footer-content');
    if (footerContent && sections.length > 0) {
        // Keep logo section, update others
        const logoSection = footerContent.querySelector('.footer-section:first-child');
        footerContent.innerHTML = '';
        if (logoSection) footerContent.appendChild(logoSection);

        sections.forEach(section => {
            const sectionElement = document.createElement('div');
            sectionElement.className = 'footer-section';
            sectionElement.innerHTML = `
                <h4 class="footer-title">${section.title}</h4>
                <ul class="footer-links">
                    ${section.links.map(link => `<li><a href="${link.url}">${link.text}</a></li>`).join('')}
                </ul>
            `;
            footerContent.appendChild(sectionElement);
        });
    }
}

function updateCtaStats(stats) {
    const ctaStatsContainer = document.querySelector('.cta-stats');
    if (ctaStatsContainer && stats.length > 0) {
        ctaStatsContainer.innerHTML = '';
        stats.forEach(stat => {
            const statElement = document.createElement('div');
            statElement.className = 'cta-stat';
            statElement.innerHTML = `
                <div class="stat-number">${stat.number}</div>
                <div class="stat-label">${stat.label}</div>
            `;
            ctaStatsContainer.appendChild(statElement);
        });
    }
}

function updateLiveStatsData(liveStats) {
    const liveStatsContainer = document.querySelector('.live-stats');
    if (liveStatsContainer && liveStats.length > 0) {
        liveStatsContainer.innerHTML = '';
        liveStats.forEach(stat => {
            const statElement = document.createElement('div');
            statElement.className = 'live-stat-item';
            statElement.innerHTML = `
                <span class="stat-icon">${stat.icon}</span>
                <span class="stat-text">${stat.text}</span>
                <span class="stat-value">${stat.value}</span>
            `;
            liveStatsContainer.appendChild(statElement);
        });
    }
}

function updateFeatureItems(features) {
    const featuresGrid = document.querySelector('.features-grid');
    if (!featuresGrid) return;

    featuresGrid.innerHTML = '';

    features.forEach(feature => {
        const featureCard = document.createElement('div');
        featureCard.className = 'feature-card';
        featureCard.innerHTML = `
            <div class="feature-icon">
                <i class="${feature.icon || 'fas fa-star'}"></i>
            </div>
            <h3>${feature.title}</h3>
            <p>${feature.description}</p>
        `;
        featuresGrid.appendChild(featureCard);
    });
}

function updatePricingPackages(packages) {
    const pricingCards = document.querySelector('.pricing-cards');
    if (!pricingCards) return;

    pricingCards.innerHTML = '';

    packages.forEach(pkg => {
        const pricingCard = document.createElement('div');
        pricingCard.className = 'pricing-card';

        const featuresHtml = pkg.features.map(feature => `<li>${feature}</li>`).join('');

        pricingCard.innerHTML = `
            <div class="pricing-header">
                <h3>${pkg.name}</h3>
                <div class="price">${pkg.price}</div>
            </div>
            <ul class="features-list">
                ${featuresHtml}
            </ul>
            <button class="btn btn-primary">Başla</button>
        `;
        pricingCards.appendChild(pricingCard);
    });
}

function updateTestimonialItems(testimonials) {
    const testimonialsGrid = document.querySelector('.testimonials-grid');
    if (!testimonialsGrid) return;

    testimonialsGrid.innerHTML = '';

    testimonials.forEach(testimonial => {
        const testimonialCard = document.createElement('div');
        testimonialCard.className = 'testimonial-card';
        testimonialCard.innerHTML = `
            <div class="testimonial-rating">
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
                <i class="fas fa-star"></i>
            </div>
            <p class="testimonial-text">
                "${testimonial.text}"
            </p>
            <div class="testimonial-author">
                <div class="author-info">
                    <div class="author-name">${testimonial.name}</div>
                    <div class="author-role">${testimonial.role}</div>
                </div>
                <span class="platform-badge ${testimonial.platform}">${testimonial.platform.charAt(0).toUpperCase() + testimonial.platform.slice(1)}</span>
            </div>
        `;
        testimonialsGrid.appendChild(testimonialCard);
    });
}

function updateNavigationItems(navItems) {
    const navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    // Keep existing auth buttons, only update navigation items
    const authButtons = navLinks.querySelector('.auth-buttons');
    navLinks.innerHTML = '';

    navItems.forEach(item => {
        const navLink = document.createElement('a');
        navLink.href = item.link;
        navLink.textContent = item.name;
        navLinks.appendChild(navLink);
    });

    if (authButtons) {
        navLinks.appendChild(authButtons);
    }
}

function updateFooterSections(sections) {
    const footerContent = document.querySelector('.footer-content');
    if (!footerContent) return;

    // Keep the first section (company info), update the rest
    const firstSection = footerContent.querySelector('.footer-section:first-child');
    footerContent.innerHTML = '';

    if (firstSection) {
        footerContent.appendChild(firstSection);
    }

    sections.forEach(section => {
        const footerSection = document.createElement('div');
        footerSection.className = 'footer-section';

        const linksHtml = section.links.map(link => {
            const linkText = link.trim();
            return `<li>${linkText}</li>`;
        }).join('');

        footerSection.innerHTML = `
            <h3 class="footer-title">${section.title}</h3>
            <ul class="footer-links">
                ${linksHtml}
            </ul>
        `;
        footerContent.appendChild(footerSection);
    });
}

function updateCtaStats(stats) {
    const statsContainer = document.querySelector('.cta-stats');
    if (!statsContainer) return;

    statsContainer.innerHTML = '';

    stats.forEach(stat => {
        const statItem = document.createElement('div');
        statItem.className = 'stat-item';
        statItem.innerHTML = `
            <div class="stat-number">${stat.value}</div>
            <div class="stat-label">${stat.name}</div>
        `;
        statsContainer.appendChild(statItem);
    });
}

function updateLiveStatsData(liveStats) {
    const statsContainer = document.querySelector('.live-stats .stats-container');
    if (!statsContainer) return;

    statsContainer.innerHTML = '';

    liveStats.forEach(stat => {
        const statCard = document.createElement('div');
        statCard.className = 'stat-card';
        statCard.innerHTML = `
            <div class="stat-icon">
                <i class="${stat.icon || 'fas fa-chart-line'}"></i>
            </div>
            <div class="stat-content">
                <div class="stat-number">${stat.value}</div>
                <div class="stat-label">${stat.title}</div>
                <div class="stat-trend">${stat.trend}</div>
            </div>
        `;
        statsContainer.appendChild(statCard);
    });
}

// Initialize header scroll effect
function initializeHeaderScrollEffect() {
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 100) {
                header.style.background = 'rgba(10, 11, 30, 0.95)';
            } else {
                header.style.background = 'rgba(10, 11, 30, 0.8)';
            }
        });
    }
}

// Initialize live stats
function initializeLiveStats() {
    // Live stats are already initialized with counter animations
    console.log('Live stats initialized');
}

// Initialize modal handlers
function initializeModalHandlers() {
    // Modal functionality will be added here
    console.log('Modal handlers initialized');
}

// Initialize form validation
function initializeFormValidation() {
    // Form validation will be added here
    console.log('Form validation initialized');
}

// Initialize animations
function initializeAnimations() {
    // Animation functionality already exists in Intersection Observer section
    console.log('Animations initialized');
}

// Initialize testimonials
function initializeTestimonials() {
    // Testimonials are loaded from admin data
    console.log('Testimonials initialized');
}

// Initialize mobile auth buttons
function initializeMobileAuthButtons() {
    // Mobile auth buttons are already handled by general header logic
    console.log('Mobile auth buttons initialized');
}

// Function to get the current language from the URL
function getCurrentLanguageFromURL() {
    const pathSegments = window.location.pathname.split('/').filter(segment => segment !== '');
    // Assuming language code is the first segment, e.g., /en/page or /tr/page
    if (pathSegments.length > 0 && ['en', 'tr', 'de', 'es'].includes(pathSegments[0])) {
        return pathSegments[0];
    }
    // Default to Turkish if no language code is found in the URL
    return 'tr';
}

// Function to update the active language link in the dropdown
function updateActiveLanguageLink() {
    const currentLang = getCurrentLanguageFromURL();
    const languageLinks = document.querySelectorAll('#languageDropdown .language-option');

    languageLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-lang') === currentLang) {
            link.classList.add('active');
        }
    });

    // Update the current language display in the button
    const currentLangDisplay = document.getElementById('currentLanguage');
    if (currentLangDisplay) {
        let langText;
        switch(currentLang) {
            case 'tr': langText = 'TR'; break;
            case 'en': langText = 'EN'; break;
            case 'de': langText = 'DE'; break;
            case 'es': langText = 'ES'; break;
            default: langText = 'EN';
        }
        currentLangDisplay.textContent = langText;
    }
}

// Initialize language system (assuming this function exists and handles translation loading)
function initializeLanguageSystem() {
    const lang = getCurrentLanguageFromURL();
    console.log(`🌍 Initializing language system for: ${lang}`);
    // In a real scenario, you would load translation files based on 'lang' here.
    // For this example, we'll just log.
    if (typeof setLanguage === 'function') {
        setLanguage(lang); // Assuming setLanguage exists and applies translations
    } else {
        console.log('⚠️ setLanguage function not found. Translation might not be applied.');
    }
}

// View order function for admin panel
function viewOrder(orderId) {
    console.log('Viewing order:', orderId);
    // This function will be called from admin panel
}

// FAQ Toggle Function
function toggleFAQ(element) {
    const answer = element.nextElementSibling;
    const icon = element.querySelector('i');

    // Close all other FAQs
    const allFAQs = document.querySelectorAll('.faq-item');
    allFAQs.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        const icon = question.querySelector('i');

        if (question !== element) {
            answer.classList.remove('active');
            question.classList.remove('active');
            icon.style.transform = 'rotate(0deg)';
        }
    });

    // Toggle current FAQ
    if (answer.classList.contains('active')) {
        answer.classList.remove('active');
        element.classList.remove('active');
        icon.style.transform = 'rotate(0deg)';
    } else {
        answer.classList.add('active');
        element.classList.add('active');
        icon.style.transform = 'rotate(180deg)';
    }
}

// Language system is now URL-based, no dropdown needed

// URL-based language system - no testing needed

// Initialize site
function initializeSite() {
    console.log('Revumesh site initialized');
}

document.addEventListener('DOMContentLoaded', function() {
    // Load language system first
    if (typeof initializeLanguageSystem === 'function') {
        initializeLanguageSystem();
    }

    // Update active language link (if language system is loaded)
    setTimeout(() => {
        if (typeof updateActiveLangLink === 'function') {
            updateActiveLangLink();
        }
    }, 200);

    // Load admin data first
    loadAdminData();

    // Initialize the site
    initializeSite();
    initializeHeaderScrollEffect();
    initializeLiveStats();
    initializeModalHandlers();
    initializeFormValidation();
    initializeAnimations();
    initializeTestimonials();
    initializeMobileAuthButtons();
    initializeCharts();

    // Listen for admin data updates
    window.addEventListener('adminDataUpdated', function(event) {
        console.log('Admin data updated, applying changes to site...');
        applyAdminData(event.detail);
    });

    // Auto-refresh admin data every 5 seconds if on index page
    if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
        setInterval(() => {
            loadAdminData();
        }, 5000);
    }

    // Mobile auth buttons are now used instead of hamburger menu
    console.log('Mobile auth buttons loaded');
});

// Function to get a value from local storage by key
function getValue(key) {
    return localStorage.getItem(key);
}

// Set default values if they don't exist in local storage
function setDefaultValues() {
    const metaTitle = getValue('meta-title') || 'TrustReviewz - E-ticaret Başarısı';
    const metaDescription = getValue('meta-description') || 'E-ticaret sitenizin başarısını TrustReviewz ile artırın.';
    const heroBadge = getValue('hero-badge') || 'YENİ';
    const heroTitle = getValue('hero-title') || 'E-ticaret\nBaşarınızı\nKatlayın';
    const heroDescription = getValue('hero-description') || 'TrustReviewz ile satışlarınızı artırın, müşteri memnuniyetini yükseltin ve markanızı güçlendirin.';
    const heroBtn1 = getValue('hero-btn1') || 'Ücretsiz Deneyin';
    const heroBtn2 = getValue('hero-btn2') || 'Daha Fazla Bilgi';
    const featuresTitle = getValue('features-title') || 'Neden TrustReviewz?';
    const featuresDescription = getValue('features-description') || 'İşte TrustReviewz kullanmanız için bazı nedenler:';
    const pricingTitle = getValue('pricing-title') || 'Fiyatlandırma';
    const pricingDescription = getValue('pricing-description') || 'İhtiyaçlarınıza uygun bir plan seçin:';
    const testimonialsTitle = getValue('testimonials-title') || 'Müşteri Yorumları';
    const logoText = getValue('logo-text') || 'TrustReviewz';
    const headerBtn1 = getValue('header-btn1') || 'Giriş Yap';
    const headerBtn2 = getValue('header-btn2') || 'Kayıt Ol';
    const footerDescription = getValue('footer-description') || 'TrustReviewz, e-ticaret işletmelerinin müşteri geri bildirimlerini daha iyi yönetmelerine ve işlerini büyütmelerine yardımcı olur.';
    const copyrightText = getValue('copyright-text') || '© 2024 TrustReviewz. Tüm hakları saklıdır.';
    const ctaTitle = getValue('cta-title') || 'Hemen Başlayın!';
    const ctaDescription = getValue('cta-description') || 'TrustReviewz ile e-ticaret başarınızı katlayın.';
    const ctaUrgency = getValue('cta-urgency') || 'Sınırlı Süre İçin!';
    const ctaGuarantee = getValue('cta-guarantee') || '30 Gün Para İade Garantisi';
}
// Loading Animation
window.addEventListener('load', function() {
    document.body.classList.add('loaded');
});