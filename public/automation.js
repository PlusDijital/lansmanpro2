
// Advanced Automation System
class AutomationManager {
    constructor() {
        this.emailTemplates = {};
        this.smsTemplates = {};
        this.scheduledTasks = [];
        this.progressRules = [];
        this.init();
    }

    init() {
        console.log('🤖 Otomasyon sistemi başlatılıyor...');
        this.setupEmailTemplates();
        this.setupSMSTemplates();
        this.setupProgressRules();
        this.startScheduler();
        this.setupEventListeners();
    }

    setupEmailTemplates() {
        this.emailTemplates = {
            orderConfirmation: {
                subject: 'Siparişiniz Onaylandı - TrustReviewz',
                template: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
                        <div style="background: linear-gradient(135deg, #00d4aa, #00b894); color: white; padding: 30px; border-radius: 10px; text-align: center;">
                            <h1 style="margin: 0; font-size: 28px;">🎉 Siparişiniz Onaylandı!</h1>
                            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">TrustReviewz ile güvenilir yorumlar</p>
                        </div>
                        
                        <div style="background: white; padding: 30px; border-radius: 10px; margin-top: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                            <h2 style="color: #333; margin-bottom: 20px;">Sipariş Detayları</h2>
                            
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Sipariş No:</td>
                                    <td style="padding: 10px 0; color: #333;">{{ORDER_ID}}</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Platform:</td>
                                    <td style="padding: 10px 0; color: #333;">{{PLATFORM}}</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Yorum Sayısı:</td>
                                    <td style="padding: 10px 0; color: #333;">{{COMMENT_COUNT}} yorum</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Tutar:</td>
                                    <td style="padding: 10px 0; color: #00d4aa; font-weight: bold;">${{TOTAL_PRICE}}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Teslimat:</td>
                                    <td style="padding: 10px 0; color: #333;">{{DELIVERY_TIME}}</td>
                                </tr>
                            </table>

                            <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                                <h3 style="color: #333; margin-bottom: 10px;">📋 Sonraki Adımlar</h3>
                                <ul style="color: #666; line-height: 1.6;">
                                    <li>Siparişiniz işleme alındı</li>
                                    <li>Yorumlar hazırlanmaya başlandı</li>
                                    <li>İlerlemeyi dashboard'unuzdan takip edebilirsiniz</li>
                                    <li>Tamamlandığında bilgilendirileceksiniz</li>
                                </ul>
                            </div>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="{{DASHBOARD_URL}}" style="background: #00d4aa; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Dashboard'a Git</a>
                            </div>
                        </div>

                        <div style="text-align: center; color: #666; font-size: 14px; margin-top: 20px;">
                            <p>Bu e-posta TrustReviewz tarafından gönderilmiştir.</p>
                            <p>Sorularınız için: support@trustreviewz.com</p>
                        </div>
                    </div>
                `
            },

            progressUpdate: {
                subject: 'Sipariş Güncellemesi - {{PROGRESS}}% Tamamlandı',
                template: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
                        <div style="background: linear-gradient(135deg, #17a2b8, #138496); color: white; padding: 30px; border-radius: 10px; text-align: center;">
                            <h1 style="margin: 0; font-size: 28px;">📊 İlerleme Güncellemesi</h1>
                            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Siparişiniz {{PROGRESS}}% tamamlandı</p>
                        </div>
                        
                        <div style="background: white; padding: 30px; border-radius: 10px; margin-top: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                            <div style="background: #f8f9fa; border-radius: 10px; padding: 20px; text-align: center; margin-bottom: 20px;">
                                <div style="background: #e9ecef; height: 20px; border-radius: 10px; overflow: hidden; margin-bottom: 10px;">
                                    <div style="background: linear-gradient(90deg, #00d4aa, #00b894); height: 100%; width: {{PROGRESS}}%; transition: width 0.3s ease;"></div>
                                </div>
                                <h2 style="color: #00d4aa; margin: 0; font-size: 24px;">{{PROGRESS}}% Tamamlandı</h2>
                                <p style="color: #666; margin: 5px 0 0 0;">Sipariş #{{ORDER_ID}}</p>
                            </div>

                            <div style="background: #e7f3ff; border-left: 4px solid #007bff; padding: 15px; margin: 20px 0;">
                                <h3 style="color: #007bff; margin: 0 0 10px 0;">🔄 Mevcut Durum</h3>
                                <p style="color: #333; margin: 0;">{{STATUS_MESSAGE}}</p>
                            </div>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="{{DASHBOARD_URL}}" style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Detayları Görüntüle</a>
                            </div>
                        </div>
                    </div>
                `
            },

            orderCompleted: {
                subject: '✅ Siparişiniz Tamamlandı - TrustReviewz',
                template: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
                        <div style="background: linear-gradient(135deg, #28a745, #20c997); color: white; padding: 30px; border-radius: 10px; text-align: center;">
                            <h1 style="margin: 0; font-size: 28px;">🎉 Sipariş Tamamlandı!</h1>
                            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Tüm yorumlarınız başarıyla gönderildi</p>
                        </div>
                        
                        <div style="background: white; padding: 30px; border-radius: 10px; margin-top: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                            <div style="text-align: center; margin-bottom: 30px;">
                                <div style="width: 100px; height: 100px; background: #28a745; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 20px;">
                                    <span style="font-size: 48px;">✅</span>
                                </div>
                                <h2 style="color: #28a745; margin: 0;">Başarıyla Tamamlandı!</h2>
                            </div>

                            <div style="background: #d4edda; border: 1px solid #c3e6cb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                                <h3 style="color: #155724; margin: 0 0 15px 0;">📊 Özet</h3>
                                <ul style="color: #155724; margin: 0; padding-left: 20px;">
                                    <li>{{COMMENT_COUNT}} yorum gönderildi</li>
                                    <li>{{PLATFORM}} platformunda yayınlandı</li>
                                    <li>Ortalama rating: {{RATING}} yıldız</li>
                                    <li>Teslim süresi: {{DELIVERY_TIME}}</li>
                                </ul>
                            </div>

                            <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 20px; margin: 20px 0;">
                                <h3 style="color: #856404; margin: 0 0 10px 0;">💡 Önemli Bilgiler</h3>
                                <p style="color: #856404; margin: 0; line-height: 1.6;">
                                    Yorumlarınızın platformda görünmesi 1-2 saat sürebilir. 
                                    Herhangi bir sorun yaşarsanız destek ekibimizle iletişime geçin.
                                </p>
                            </div>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="{{DASHBOARD_URL}}" style="background: #28a745; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; margin-right: 10px;">Dashboard</a>
                                <a href="{{NEW_ORDER_URL}}" style="background: #007bff; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Yeni Sipariş</a>
                            </div>
                        </div>

                        <div style="text-align: center; color: #666; font-size: 14px; margin-top: 20px;">
                            <p>🌟 TrustReviewz'i tercih ettiğiniz için teşekkürler!</p>
                            <p>Memnuniyetiniz bizim önceliğimizdir.</p>
                        </div>
                    </div>
                `
            },

            paymentReminder: {
                subject: '💰 Ödeme Hatırlatması - TrustReviewz',
                template: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
                        <div style="background: linear-gradient(135deg, #ffc107, #e0a800); color: #856404; padding: 30px; border-radius: 10px; text-align: center;">
                            <h1 style="margin: 0; font-size: 28px;">💰 Ödeme Hatırlatması</h1>
                            <p style="margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Ödemenizi tamamlayarak siparişinizi aktif hale getirin</p>
                        </div>
                        
                        <div style="background: white; padding: 30px; border-radius: 10px; margin-top: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                            <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                                <h3 style="color: #856404; margin: 0 0 10px 0;">⏰ Ödeme Bekleniyor</h3>
                                <p style="color: #856404; margin: 0;">
                                    Sipariş #{{ORDER_ID}} için ödemeniz henüz tamamlanmadı. 
                                    Siparişinizin işleme alınması için ödemeyi tamamlamanız gerekmektedir.
                                </p>
                            </div>

                            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Sipariş No:</td>
                                    <td style="padding: 10px 0; color: #333;">{{ORDER_ID}}</td>
                                </tr>
                                <tr style="border-bottom: 1px solid #eee;">
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Tutar:</td>
                                    <td style="padding: 10px 0; color: #dc3545; font-weight: bold; font-size: 18px;">${{TOTAL_PRICE}}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 10px 0; font-weight: bold; color: #666;">Son Ödeme:</td>
                                    <td style="padding: 10px 0; color: #dc3545;">{{PAYMENT_DEADLINE}}</td>
                                </tr>
                            </table>

                            <div style="text-align: center; margin: 30px 0;">
                                <a href="{{PAYMENT_URL}}" style="background: #dc3545; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block; font-size: 16px;">
                                    💳 Ödemeyi Tamamla
                                </a>
                            </div>

                            <div style="background: #f8f9fa; border-radius: 8px; padding: 15px; margin: 20px 0;">
                                <h4 style="color: #333; margin: 0 0 10px 0;">💡 Ödeme Seçenekleri</h4>
                                <ul style="color: #666; margin: 0; padding-left: 20px; line-height: 1.6;">
                                    <li>Kredi kartı ile güvenli ödeme</li>
                                    <li>PayPal ile hızlı ödeme</li>
                                    <li>WhatsApp ile ödeme talimatı</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                `
            }
        };
    }

    setupSMSTemplates() {
        this.smsTemplates = {
            orderConfirmation: 'TrustReviewz: Sipariş #{{ORDER_ID}} onaylandı! {{COMMENT_COUNT}} yorum {{DELIVERY_TIME}} içinde teslim edilecek. Dashboard: {{SHORT_URL}}',
            
            progressUpdate: 'TrustReviewz: Sipariş #{{ORDER_ID}} %{{PROGRESS}} tamamlandı. {{STATUS_MESSAGE}} Dashboard: {{SHORT_URL}}',
            
            orderCompleted: 'TrustReviewz: 🎉 Sipariş #{{ORDER_ID}} tamamlandı! {{COMMENT_COUNT}} yorum başarıyla gönderildi. Dashboard: {{SHORT_URL}}',
            
            paymentReminder: 'TrustReviewz: 💰 Sipariş #{{ORDER_ID}} için ödeme bekleniyor (${{TOTAL_PRICE}}). Son tarih: {{PAYMENT_DEADLINE}}. Öde: {{PAYMENT_URL}}'
        };
    }

    setupProgressRules() {
        this.progressRules = [
            {
                trigger: 'order_created',
                delay: 0,
                actions: ['send_email:orderConfirmation', 'send_sms:orderConfirmation']
            },
            {
                trigger: 'progress_25',
                delay: 0,
                actions: ['send_email:progressUpdate']
            },
            {
                trigger: 'progress_50',
                delay: 0,
                actions: ['send_email:progressUpdate', 'send_sms:progressUpdate']
            },
            {
                trigger: 'progress_75',
                delay: 0,
                actions: ['send_email:progressUpdate']
            },
            {
                trigger: 'progress_100',
                delay: 0,
                actions: ['send_email:orderCompleted', 'send_sms:orderCompleted']
            },
            {
                trigger: 'payment_overdue',
                delay: 24 * 60 * 60 * 1000, // 24 hours
                actions: ['send_email:paymentReminder', 'send_sms:paymentReminder']
            },
            {
                trigger: 'payment_final_reminder',
                delay: 72 * 60 * 60 * 1000, // 72 hours
                actions: ['send_email:paymentReminder']
            }
        ];
    }

    setupEventListeners() {
        // Listen for order events
        document.addEventListener('orderCreated', (event) => {
            this.handleEvent('order_created', event.detail);
        });

        document.addEventListener('progressUpdated', (event) => {
            const progress = event.detail.progress;
            if (progress >= 25 && progress < 50) {
                this.handleEvent('progress_25', event.detail);
            } else if (progress >= 50 && progress < 75) {
                this.handleEvent('progress_50', event.detail);
            } else if (progress >= 75 && progress < 100) {
                this.handleEvent('progress_75', event.detail);
            } else if (progress >= 100) {
                this.handleEvent('progress_100', event.detail);
            }
        });

        // Listen for storage changes for cross-tab communication
        window.addEventListener('storage', (e) => {
            if (e.key === 'automation-trigger') {
                const triggerData = JSON.parse(e.newValue || '{}');
                this.handleEvent(triggerData.event, triggerData.data);
            }
        });
    }

    handleEvent(eventType, data) {
        console.log(`🤖 Otomasyon tetiklendi: ${eventType}`, data);

        const rules = this.progressRules.filter(rule => rule.trigger === eventType);
        
        rules.forEach(rule => {
            if (rule.delay > 0) {
                this.scheduleTask(rule, data, Date.now() + rule.delay);
            } else {
                this.executeActions(rule.actions, data);
            }
        });
    }

    scheduleTask(rule, data, executeAt) {
        const task = {
            id: `task_${Date.now()}_${Math.random()}`,
            rule,
            data,
            executeAt,
            status: 'scheduled'
        };

        this.scheduledTasks.push(task);
        console.log(`⏰ Görev zamanlandı: ${rule.trigger} - ${new Date(executeAt).toLocaleString()}`);
    }

    startScheduler() {
        setInterval(() => {
            this.processScheduledTasks();
        }, 60000); // Check every minute
    }

    processScheduledTasks() {
        const now = Date.now();
        const dueTasks = this.scheduledTasks.filter(task => 
            task.status === 'scheduled' && task.executeAt <= now
        );

        dueTasks.forEach(task => {
            console.log(`⚡ Zamanlanmış görev çalıştırılıyor: ${task.rule.trigger}`);
            this.executeActions(task.rule.actions, task.data);
            task.status = 'completed';
        });

        // Clean up completed tasks
        this.scheduledTasks = this.scheduledTasks.filter(task => task.status !== 'completed');
    }

    executeActions(actions, data) {
        actions.forEach(action => {
            const [actionType, actionTarget] = action.split(':');
            
            switch (actionType) {
                case 'send_email':
                    this.sendEmail(actionTarget, data);
                    break;
                case 'send_sms':
                    this.sendSMS(actionTarget, data);
                    break;
                case 'update_progress':
                    this.updateOrderProgress(data);
                    break;
                case 'create_notification':
                    this.createNotification(actionTarget, data);
                    break;
                default:
                    console.warn('Unknown action type:', actionType);
            }
        });
    }

    async sendEmail(templateName, data) {
        try {
            const template = this.emailTemplates[templateName];
            if (!template) {
                console.error('Email template not found:', templateName);
                return;
            }

            const emailData = {
                to: data.email || data.user_email,
                subject: this.replaceTemplateVars(template.subject, data),
                html: this.replaceTemplateVars(template.template, data)
            };

            // Send email via API
            const response = await fetch('/api/automation/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(emailData)
            });

            if (response.ok) {
                console.log(`📧 Email gönderildi: ${templateName} -> ${emailData.to}`);
                this.logAutomationActivity('email_sent', { templateName, to: emailData.to });
            } else {
                console.error('Email gönderme hatası:', await response.text());
            }

        } catch (error) {
            console.error('Email automation error:', error);
        }
    }

    async sendSMS(templateName, data) {
        try {
            const template = this.smsTemplates[templateName];
            if (!template) {
                console.error('SMS template not found:', templateName);
                return;
            }

            const smsData = {
                to: data.phone || data.user_phone,
                message: this.replaceTemplateVars(template, data)
            };

            // Send SMS via API
            const response = await fetch('/api/automation/send-sms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(smsData)
            });

            if (response.ok) {
                console.log(`📱 SMS gönderildi: ${templateName} -> ${smsData.to}`);
                this.logAutomationActivity('sms_sent', { templateName, to: smsData.to });
            } else {
                console.error('SMS gönderme hatası:', await response.text());
            }

        } catch (error) {
            console.error('SMS automation error:', error);
        }
    }

    replaceTemplateVars(template, data) {
        let result = template;
        
        // Standard variables
        const vars = {
            '{{ORDER_ID}}': data.orderId || data.id || 'N/A',
            '{{PLATFORM}}': (data.platform || 'Unknown').toUpperCase(),
            '{{COMMENT_COUNT}}': data.commentCount || data.comment_count || 0,
            '{{TOTAL_PRICE}}': data.totalPrice || data.total_price || 0,
            '{{PROGRESS}}': data.progress || 0,
            '{{RATING}}': data.rating || 5,
            '{{DELIVERY_TIME}}': data.deliveryTime || data.delivery || '1-7 gün',
            '{{STATUS_MESSAGE}}': this.getStatusMessage(data.progress || 0),
            '{{DASHBOARD_URL}}': `${window.location.origin}/dashboard.html`,
            '{{NEW_ORDER_URL}}': `${window.location.origin}/#pricing`,
            '{{PAYMENT_URL}}': `${window.location.origin}/dashboard.html#orders`,
            '{{SHORT_URL}}': 'app.trustreviewz.com',
            '{{PAYMENT_DEADLINE}}': this.formatDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
        };

        Object.keys(vars).forEach(key => {
            result = result.replace(new RegExp(key, 'g'), vars[key]);
        });

        return result;
    }

    getStatusMessage(progress) {
        if (progress >= 100) return 'Sipariş başarıyla tamamlandı!';
        if (progress >= 75) return 'Son aşamada, yakında tamamlanacak';
        if (progress >= 50) return 'Yorumlar aktif olarak gönderiliyor';
        if (progress >= 25) return 'Yorumlar hazırlanıyor ve işleniyor';
        return 'Sipariş işleme alındı';
    }

    formatDate(date) {
        return date.toLocaleDateString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    logAutomationActivity(type, data) {
        const activity = {
            type,
            data,
            timestamp: new Date().toISOString()
        };

        const logs = JSON.parse(localStorage.getItem('automation-logs') || '[]');
        logs.push(activity);
        localStorage.setItem('automation-logs', JSON.stringify(logs.slice(-1000))); // Keep last 1000
    }

    // Manual triggers for testing
    triggerOrderCreated(orderData) {
        this.handleEvent('order_created', orderData);
    }

    triggerProgressUpdate(orderData) {
        document.dispatchEvent(new CustomEvent('progressUpdated', { detail: orderData }));
    }

    triggerPaymentReminder(orderData) {
        this.handleEvent('payment_overdue', orderData);
    }

    // Automation dashboard
    getAutomationStats() {
        const logs = JSON.parse(localStorage.getItem('automation-logs') || '[]');
        const last24h = logs.filter(log => 
            Date.now() - new Date(log.timestamp).getTime() < 24 * 60 * 60 * 1000
        );

        const stats = {
            totalEmails: logs.filter(log => log.type === 'email_sent').length,
            totalSMS: logs.filter(log => log.type === 'sms_sent').length,
            last24hEmails: last24h.filter(log => log.type === 'email_sent').length,
            last24hSMS: last24h.filter(log => log.type === 'sms_sent').length,
            scheduledTasks: this.scheduledTasks.filter(task => task.status === 'scheduled').length,
            recentLogs: logs.slice(-20)
        };

        return stats;
    }

    // Test automation
    testEmailTemplate(templateName, sampleData) {
        const template = this.emailTemplates[templateName];
        if (!template) {
            console.error('Template not found:', templateName);
            return;
        }

        const testData = {
            orderId: 'TEST123',
            platform: 'etsy',
            commentCount: 5,
            totalPrice: 40,
            progress: 75,
            rating: 5,
            deliveryTime: '24 saat',
            email: 'test@example.com',
            ...sampleData
        };

        const html = this.replaceTemplateVars(template.template, testData);
        const subject = this.replaceTemplateVars(template.subject, testData);

        // Open preview in new window
        const previewWindow = window.open('', '_blank');
        previewWindow.document.write(`
            <html>
                <head>
                    <title>Email Preview: ${subject}</title>
                    <style>body { margin: 0; padding: 20px; background: #f5f5f5; }</style>
                </head>
                <body>
                    ${html}
                </body>
            </html>
        `);
    }
}

// Global automation manager
window.automationManager = new AutomationManager();

// Test functions for development
window.testAutomation = {
    orderCreated: () => automationManager.triggerOrderCreated({
        orderId: 'TEST123',
        platform: 'etsy',
        commentCount: 5,
        totalPrice: 40,
        email: 'test@example.com',
        phone: '+90 555 123 4567'
    }),
    
    progressUpdate: (progress) => automationManager.triggerProgressUpdate({
        orderId: 'TEST123',
        progress: progress || 50,
        email: 'test@example.com'
    }),
    
    paymentReminder: () => automationManager.triggerPaymentReminder({
        orderId: 'TEST123',
        totalPrice: 40,
        email: 'test@example.com'
    }),

    emailPreview: (templateName) => automationManager.testEmailTemplate(templateName)
};

console.log('🤖 Otomasyon sistemi yüklendi. Test için: window.testAutomation');
