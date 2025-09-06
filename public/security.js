
// Advanced Security System
class SecurityManager {
    constructor() {
        this.rateLimits = new Map();
        this.suspiciousActivities = [];
        this.twoFactorEnabled = false;
        this.init();
    }

    init() {
        console.log('🔒 Güvenlik sistemi başlatılıyor...');
        this.setupRateLimit();
        this.setupSecurityHeaders();
        this.setupActivityMonitoring();
        this.setupTwoFactorAuth();
    }

    setupRateLimit() {
        // API rate limiting
        this.rateLimit = {
            windowMs: 15 * 60 * 1000, // 15 minutes
            max: 100, // limit each IP to 100 requests per windowMs
            attempts: new Map()
        };

        // Override fetch to add rate limiting
        const originalFetch = window.fetch;
        window.fetch = async (url, options = {}) => {
            if (this.isRateLimited(url)) {
                throw new Error('Rate limit exceeded. Please try again later.');
            }

            this.recordRequest(url);
            return originalFetch(url, options);
        };
    }

    isRateLimited(url) {
        const now = Date.now();
        const clientId = this.getClientId();
        const key = `${clientId}-${url}`;

        if (!this.rateLimits.has(key)) {
            this.rateLimits.set(key, { count: 0, resetTime: now + this.rateLimit.windowMs });
            return false;
        }

        const limit = this.rateLimits.get(key);
        
        if (now > limit.resetTime) {
            limit.count = 0;
            limit.resetTime = now + this.rateLimit.windowMs;
        }

        if (limit.count >= this.rateLimit.max) {
            this.logSuspiciousActivity('RATE_LIMIT_EXCEEDED', { url, clientId });
            return true;
        }

        return false;
    }

    recordRequest(url) {
        const clientId = this.getClientId();
        const key = `${clientId}-${url}`;
        
        if (this.rateLimits.has(key)) {
            this.rateLimits.get(key).count++;
        }
    }

    getClientId() {
        // Simple client identification (in production, use more sophisticated methods)
        return localStorage.getItem('client-id') || 
               (localStorage.setItem('client-id', 'client-' + Date.now()), localStorage.getItem('client-id'));
    }

    setupSecurityHeaders() {
        // CSP and other security headers would be set on server side
        // This is client-side security validation
        this.validateSecureConnection();
        this.setupXSSProtection();
    }

    validateSecureConnection() {
        if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
            console.warn('⚠️ Güvensiz bağlantı tespit edildi!');
            this.showSecurityWarning('Güvensiz bağlantı kullanıyorsunuz. HTTPS kullanın.');
        }
    }

    setupXSSProtection() {
        // Basic XSS protection
        const originalInnerHTML = Element.prototype.innerHTML;
        
        Object.defineProperty(Element.prototype, 'innerHTML', {
            set: function(value) {
                if (typeof value === 'string' && this.sanitizeHTML) {
                    value = this.sanitizeHTML(value);
                }
                return originalInnerHTML.call(this, value);
            }
        });
    }

    setupActivityMonitoring() {
        // Monitor suspicious activities
        this.monitorLoginAttempts();
        this.monitorAdminAccess();
        this.monitorDataExports();
    }

    monitorLoginAttempts() {
        const loginForm = document.getElementById('admin-login-form');
        if (loginForm) {
            let loginAttempts = 0;
            
            loginForm.addEventListener('submit', (e) => {
                loginAttempts++;
                
                if (loginAttempts > 5) {
                    this.logSuspiciousActivity('EXCESSIVE_LOGIN_ATTEMPTS', {
                        attempts: loginAttempts,
                        timestamp: new Date().toISOString()
                    });
                    
                    // Temporary lockout
                    this.temporaryLockout(300000); // 5 minutes
                }
            });
        }
    }

    monitorAdminAccess() {
        // Log admin panel access
        if (window.location.pathname.includes('admin')) {
            this.logActivity('ADMIN_ACCESS', {
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                ip: this.getClientIP()
            });
        }
    }

    async getClientIP() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip;
        } catch {
            return 'unknown';
        }
    }

    setupTwoFactorAuth() {
        this.twoFactor = {
            secret: null,
            enabled: localStorage.getItem('2fa-enabled') === 'true',
            backupCodes: JSON.parse(localStorage.getItem('2fa-backup-codes') || '[]')
        };
    }

    async enableTwoFactorAuth() {
        try {
            // Generate secret and QR code
            const secret = this.generateSecret();
            const qrCode = await this.generateQRCode(secret);
            
            this.show2FASetupModal(qrCode, secret);
            
        } catch (error) {
            console.error('2FA setup error:', error);
            this.showSecurityError('2FA kurulumu sırasında hata oluştu');
        }
    }

    generateSecret() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        let secret = '';
        for (let i = 0; i < 32; i++) {
            secret += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return secret;
    }

    async generateQRCode(secret) {
        const issuer = 'TrustReviewz';
        const accountName = 'admin@trustreviewz.com';
        const otpauthURL = `otpauth://totp/${issuer}:${accountName}?secret=${secret}&issuer=${issuer}`;
        
        // In production, use a proper QR code library
        return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpauthURL)}`;
    }

    show2FASetupModal(qrCodeUrl, secret) {
        const modalHTML = `
            <div class="security-modal-overlay" id="twoFAModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10000;">
                <div class="security-modal" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #00d4aa; border-radius: 16px; width: 90%; max-width: 500px; padding: 2rem;">
                    <div class="modal-header" style="text-align: center; margin-bottom: 2rem;">
                        <h3 style="color: #ffffff; margin-bottom: 1rem;">🔒 İki Faktörlü Kimlik Doğrulama</h3>
                        <p style="color: #a0a0a0;">Hesabınızı daha güvenli hale getirin</p>
                    </div>
                    
                    <div class="modal-body" style="text-align: center;">
                        <div style="margin-bottom: 1.5rem;">
                            <img src="${qrCodeUrl}" alt="2FA QR Code" style="border-radius: 8px; background: white; padding: 1rem;">
                        </div>
                        
                        <div style="margin-bottom: 1.5rem;">
                            <label style="color: #ffffff; display: block; margin-bottom: 0.5rem;">Gizli Anahtar (Manuel Giriş İçin):</label>
                            <input type="text" value="${secret}" readonly style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; text-align: center; font-family: monospace;">
                        </div>
                        
                        <div style="margin-bottom: 1.5rem;">
                            <label style="color: #ffffff; display: block; margin-bottom: 0.5rem;">Doğrulama Kodu Girin:</label>
                            <input type="text" id="verification-code" placeholder="6 haneli kod" style="width: 100%; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border: 1px solid rgba(51, 51, 68, 0.6); border-radius: 8px; color: #ffffff; text-align: center;">
                        </div>
                        
                        <div style="display: flex; gap: 1rem; justify-content: center;">
                            <button onclick="securityManager.verify2FA('${secret}')" style="background: #00d4aa; color: #0a0b1e; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600;">Doğrula ve Aktifleştir</button>
                            <button onclick="securityManager.close2FAModal()" style="background: transparent; color: #a0a0a0; border: 1px solid rgba(51, 51, 68, 0.6); padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">İptal</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    verify2FA(secret) {
        const code = document.getElementById('verification-code').value;
        
        if (this.validateTOTP(code, secret)) {
            this.twoFactor.secret = secret;
            this.twoFactor.enabled = true;
            this.twoFactor.backupCodes = this.generateBackupCodes();
            
            localStorage.setItem('2fa-enabled', 'true');
            localStorage.setItem('2fa-secret', secret);
            localStorage.setItem('2fa-backup-codes', JSON.stringify(this.twoFactor.backupCodes));
            
            this.close2FAModal();
            this.showSecuritySuccess('İki faktörlü kimlik doğrulama başarıyla aktifleştirildi!');
            this.showBackupCodes();
            
        } else {
            this.showSecurityError('Geçersiz doğrulama kodu!');
        }
    }

    validateTOTP(token, secret) {
        // Simple TOTP validation (in production, use proper TOTP library)
        const timeStep = Math.floor(Date.now() / 30000);
        const expectedToken = this.generateTOTP(secret, timeStep);
        return token === expectedToken;
    }

    generateTOTP(secret, timeStep) {
        // Simplified TOTP generation (use proper crypto library in production)
        const hash = this.simpleHash(secret + timeStep.toString());
        return (hash % 1000000).toString().padStart(6, '0');
    }

    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return Math.abs(hash);
    }

    generateBackupCodes() {
        const codes = [];
        for (let i = 0; i < 10; i++) {
            codes.push(Math.random().toString(36).substr(2, 8).toUpperCase());
        }
        return codes;
    }

    showBackupCodes() {
        const modalHTML = `
            <div class="backup-codes-modal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.8); display: flex; align-items: center; justify-content: center; z-index: 10001;">
                <div style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 2px solid #ffc107; border-radius: 16px; width: 90%; max-width: 500px; padding: 2rem;">
                    <h3 style="color: #ffc107; text-align: center; margin-bottom: 1rem;">⚠️ Yedek Kodlarınız</h3>
                    <p style="color: #a0a0a0; text-align: center; margin-bottom: 1.5rem;">Bu kodları güvenli bir yerde saklayın. Telefonunuza erişiminizi kaybettiğinizde kullanabilirsiniz.</p>
                    
                    <div style="background: rgba(51, 51, 68, 0.3); border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem;">
                        ${this.twoFactor.backupCodes.map(code => `
                            <div style="color: #ffffff; font-family: monospace; text-align: center; margin: 0.5rem 0; font-size: 1.1rem;">${code}</div>
                        `).join('')}
                    </div>
                    
                    <div style="display: flex; gap: 1rem; justify-content: center;">
                        <button onclick="securityManager.downloadBackupCodes()" style="background: #00d4aa; color: #0a0b1e; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">İndir</button>
                        <button onclick="this.parentElement.parentElement.parentElement.remove()" style="background: transparent; color: #a0a0a0; border: 1px solid rgba(51, 51, 68, 0.6); padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer;">Kapat</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    downloadBackupCodes() {
        const content = `TrustReviewz İki Faktörlü Kimlik Doğrulama Yedek Kodları\n\n${this.twoFactor.backupCodes.join('\n')}\n\nBu kodları güvenli bir yerde saklayın!`;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'trustreviewz-backup-codes.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    close2FAModal() {
        const modal = document.getElementById('twoFAModal');
        if (modal) modal.remove();
    }

    temporaryLockout(duration) {
        const lockoutEnd = Date.now() + duration;
        localStorage.setItem('security-lockout', lockoutEnd.toString());
        
        this.showSecurityError(`Güvenlik nedeniyle ${Math.floor(duration / 60000)} dakika boyunca erişim kısıtlandı.`);
        
        // Disable login form
        const loginForm = document.getElementById('admin-login-form');
        if (loginForm) {
            loginForm.style.pointerEvents = 'none';
            loginForm.style.opacity = '0.5';
        }
        
        setTimeout(() => {
            localStorage.removeItem('security-lockout');
            if (loginForm) {
                loginForm.style.pointerEvents = '';
                loginForm.style.opacity = '';
            }
        }, duration);
    }

    logSuspiciousActivity(type, data) {
        const activity = {
            type,
            data,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };
        
        this.suspiciousActivities.push(activity);
        console.warn('🚨 Şüpheli aktivite tespit edildi:', activity);
        
        // Store in localStorage (in production, send to server)
        const stored = JSON.parse(localStorage.getItem('security-alerts') || '[]');
        stored.push(activity);
        localStorage.setItem('security-alerts', JSON.stringify(stored.slice(-100))); // Keep last 100
        
        // Show admin notification if this is admin panel
        if (window.addAdminNotification) {
            window.addAdminNotification('security', `🚨 Güvenlik uyarısı: ${type}`, null);
        }
    }

    logActivity(type, data) {
        const activity = {
            type,
            data,
            timestamp: new Date().toISOString()
        };
        
        const stored = JSON.parse(localStorage.getItem('security-logs') || '[]');
        stored.push(activity);
        localStorage.setItem('security-logs', JSON.stringify(stored.slice(-1000))); // Keep last 1000
    }

    showSecurityWarning(message) {
        this.showSecurityAlert(message, 'warning', '#ffc107');
    }

    showSecurityError(message) {
        this.showSecurityAlert(message, 'error', '#dc3545');
    }

    showSecuritySuccess(message) {
        this.showSecurityAlert(message, 'success', '#28a745');
    }

    showSecurityAlert(message, type, color) {
        const alert = document.createElement('div');
        alert.style.cssText = `
            position: fixed; top: 20px; right: 20px; z-index: 10000;
            background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%);
            border: 2px solid ${color}; border-radius: 12px; padding: 1rem;
            color: #ffffff; max-width: 400px; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        `;
        
        alert.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <i class="fas fa-shield-alt" style="color: ${color}; font-size: 1.2rem;"></i>
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 0.25rem;">Güvenlik ${type === 'error' ? 'Uyarısı' : type === 'warning' ? 'Bildirimi' : 'Onayı'}</div>
                    <div style="font-size: 0.9rem; opacity: 0.9;">${message}</div>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: ${color}; cursor: pointer; font-size: 1.1rem;">×</button>
            </div>
        `;
        
        document.body.appendChild(alert);
        
        setTimeout(() => {
            if (alert.parentNode) alert.remove();
        }, 10000);
    }

    // Security dashboard
    getSecurityDashboard() {
        const alerts = JSON.parse(localStorage.getItem('security-alerts') || '[]');
        const logs = JSON.parse(localStorage.getItem('security-logs') || '[]');
        
        return {
            twoFactorEnabled: this.twoFactor.enabled,
            recentAlerts: alerts.slice(-10),
            totalAlerts: alerts.length,
            recentLogs: logs.slice(-50),
            securityScore: this.calculateSecurityScore()
        };
    }

    calculateSecurityScore() {
        let score = 60; // Base score
        
        if (this.twoFactor.enabled) score += 30;
        if (location.protocol === 'https:') score += 10;
        
        const alerts = JSON.parse(localStorage.getItem('security-alerts') || '[]');
        const recentAlerts = alerts.filter(a => 
            Date.now() - new Date(a.timestamp).getTime() < 24 * 60 * 60 * 1000
        );
        
        score -= recentAlerts.length * 5; // Deduct for recent alerts
        
        return Math.max(0, Math.min(100, score));
    }
}

// Global security manager
window.securityManager = new SecurityManager();

// Security dashboard component
function renderSecurityDashboard() {
    const dashboard = securityManager.getSecurityDashboard();
    
    return `
        <div class="security-dashboard" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 1.5rem;">
            <h3 style="color: #00d4aa; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem;">
                <i class="fas fa-shield-alt"></i> Güvenlik Durumu
            </h3>
            
            <div class="security-score" style="text-align: center; margin-bottom: 2rem;">
                <div style="width: 100px; height: 100px; border-radius: 50%; background: conic-gradient(#00d4aa 0deg ${dashboard.securityScore * 3.6}deg, rgba(51, 51, 68, 0.3) ${dashboard.securityScore * 3.6}deg 360deg); display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">
                    <div style="width: 80px; height: 80px; border-radius: 50%; background: #1a1b2e; display: flex; align-items: center; justify-content: center; color: #ffffff; font-size: 1.5rem; font-weight: bold;">
                        ${dashboard.securityScore}%
                    </div>
                </div>
                <p style="color: #a0a0a0; margin: 0;">Güvenlik Skoru</p>
            </div>
            
            <div class="security-features" style="display: grid; gap: 1rem; margin-bottom: 2rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border-radius: 8px;">
                    <span style="color: #ffffff;">İki Faktörlü Kimlik Doğrulama</span>
                    <span style="color: ${dashboard.twoFactorEnabled ? '#28a745' : '#dc3545'};">
                        ${dashboard.twoFactorEnabled ? '✓ Aktif' : '✗ Pasif'}
                    </span>
                </div>
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; background: rgba(51, 51, 68, 0.3); border-radius: 8px;">
                    <span style="color: #ffffff;">HTTPS Bağlantısı</span>
                    <span style="color: ${location.protocol === 'https:' ? '#28a745' : '#dc3545'};">
                        ${location.protocol === 'https:' ? '✓ Güvenli' : '✗ Güvensiz'}
                    </span>
                </div>
            </div>
            
            <div class="security-actions" style="display: grid; gap: 0.75rem;">
                ${!dashboard.twoFactorEnabled ? `
                    <button onclick="securityManager.enableTwoFactorAuth()" style="background: #00d4aa; color: #0a0b1e; border: none; padding: 0.75rem; border-radius: 8px; cursor: pointer; font-weight: 600;">
                        🔒 İki Faktörlü Kimlik Doğrulamayı Aktifleştir
                    </button>
                ` : ''}
                <button onclick="securityManager.showSecurityLogs()" style="background: transparent; border: 1px solid rgba(51, 51, 68, 0.6); color: #a0a0a0; padding: 0.75rem; border-radius: 8px; cursor: pointer;">
                    📋 Güvenlik Loglarını Görüntüle
                </button>
            </div>
            
            ${dashboard.recentAlerts.length > 0 ? `
                <div class="recent-alerts" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid rgba(51, 51, 68, 0.4);">
                    <h4 style="color: #ffc107; margin-bottom: 1rem;">⚠️ Son Güvenlik Uyarıları</h4>
                    ${dashboard.recentAlerts.slice(0, 3).map(alert => `
                        <div style="background: rgba(255, 193, 7, 0.1); border: 1px solid rgba(255, 193, 7, 0.3); border-radius: 6px; padding: 0.75rem; margin-bottom: 0.5rem;">
                            <div style="color: #ffffff; font-weight: 600; margin-bottom: 0.25rem;">${alert.type}</div>
                            <div style="color: #a0a0a0; font-size: 0.85rem;">${new Date(alert.timestamp).toLocaleString('tr-TR')}</div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `;
}
