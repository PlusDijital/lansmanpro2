
const express = require('express');
const { getDatabase } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { sendEmail } = require('../config/email');
const router = express.Router();

// Get user orders
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();
    const orders = await db.all(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );

    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Siparişler getirilemedi' });
  }
});

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      platform,
      productUrl,
      commentCount,
      rating,
      customComment,
      keywords,
      deliveryOption,
      totalPrice
    } = req.body;

    const db = await getDatabase();
    const result = await db.run(
      `INSERT INTO orders (user_id, platform, product_url, comment_count, rating, custom_comment, keywords, delivery_option, total_price, status, progress)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0)`,
      [req.user.userId, platform, productUrl, commentCount, rating, customComment, keywords, deliveryOption, totalPrice]
    );

    const newOrder = await db.get('SELECT * FROM orders WHERE id = ?', [result.lastID]);
    
    // Kullanıcı bilgilerini al
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.user.userId]);

    // Email gönder
    if (user && user.email) {
      await sendOrderConfirmationEmail(user, newOrder);
    }

    res.status(201).json({
      message: 'Sipariş başarıyla oluşturuldu',
      order: newOrder
    });

  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Sipariş oluşturulamadı' });
  }
});

// Update order status (admin only in real implementation)
router.patch('/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status, progress } = req.body;
    const orderId = req.params.id;

    const db = await getDatabase();
    const updatedOrder = await db.run(
      `UPDATE orders SET status = ?, progress = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ? AND user_id = ?`,
      [status, progress, orderId, req.user.userId]
    );

    if (updatedOrder.changes === 0) {
      return res.status(404).json({ error: 'Sipariş bulunamadı' });
    }

    const order = await db.get('SELECT * FROM orders WHERE id = ?', [orderId]);
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.user.userId]);

    // Progress/status değişikliği için email gönder
    if (user && user.email) {
      await sendOrderUpdateEmail(user, order);
    }

    res.json({
      message: 'Sipariş durumu güncellendi',
      order: order
    });

  } catch (error) {
    console.error('Update order error:', error);
    res.status(500).json({ error: 'Sipariş güncellenemedi' });
  }
});

// Email Template Functions
async function sendOrderConfirmationEmail(user, order) {
  const deliveryTime = {
    '3days': '3 gün',
    '5days': '5 gün',
    '7days': '7 gün'
  };

  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Sipariş Onayı - Lansman Pro</title>
    </head>
    <body style="margin: 0; padding: 20px; font-family: Arial, sans-serif; background-color: #f8f9fa;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
                <h1 style="margin: 0; font-size: 28px;">🎉 Sipariş Onayı</h1>
                <p style="margin: 10px 0 0 0; opacity: 0.9;">Siparişiniz başarıyla oluşturuldu!</p>
            </div>

            <!-- Content -->
            <div style="padding: 30px;">
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #333;">📋 Sipariş Detayları</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px 0; color: #666; width: 40%;">Sipariş No:</td>
                            <td style="padding: 8px 0; font-weight: bold;">#${order.id}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #666;">Platform:</td>
                            <td style="padding: 8px 0; font-weight: bold; text-transform: uppercase;">${order.platform}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #666;">Yorum Sayısı:</td>
                            <td style="padding: 8px 0; font-weight: bold;">${order.comment_count} adet</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #666;">Puan:</td>
                            <td style="padding: 8px 0; font-weight: bold;">${'⭐'.repeat(order.rating)} (${order.rating}/5)</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #666;">Teslimat:</td>
                            <td style="padding: 8px 0; font-weight: bold;">${deliveryTime[order.delivery_option] || order.delivery_option}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; color: #666;">Toplam Tutar:</td>
                            <td style="padding: 8px 0; font-weight: bold; color: #28a745; font-size: 18px;">$${order.total_price}</td>
                        </tr>
                    </table>
                </div>

                <div style="background: #e7f3ff; border: 1px solid #b8daff; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                    <h4 style="margin: 0 0 10px 0; color: #004085;">💬 Özel Yorumunuz</h4>
                    <p style="margin: 0; color: #004085; font-style: italic;">"${order.custom_comment}"</p>
                </div>

                ${order.keywords ? `
                <div style="margin-bottom: 20px;">
                    <h4 style="margin: 0 0 10px 0; color: #333;">🔍 Anahtar Kelimeler</h4>
                    <p style="margin: 0; color: #666;">${order.keywords}</p>
                </div>
                ` : ''}

                <div style="text-align: center; margin: 30px 0;">
                    <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin-bottom: 20px;">
                        <strong style="color: #856404;">⏳ Sipariş durumunu takip etmek için dashboard'unuzu kontrol edin</strong>
                    </div>
                    <a href="${process.env.FRONTEND_URL || 'https://lansmanpro.com.tr'}/dashboard" 
                       style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        📊 Dashboard'a Git
                    </a>
                </div>

                <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center; color: #666; font-size: 14px;">
                    <p>Sorularınız için bizimle iletişime geçebilirsiniz.</p>
                    <p style="margin: 0;">
                        📧 <a href="mailto:support@lansmanpro.com.tr" style="color: #667eea;">support@lansmanpro.com.tr</a> | 
                        🌐 <a href="${process.env.FRONTEND_URL || 'https://lansmanpro.com.tr'}" style="color: #667eea;">lansmanpro.com.tr</a>
                    </p>
                </div>
            </div>
        </div>
    </body>
    </html>
  `;

  await sendEmail(
    user.email,
    `🎉 Sipariş Onayı #${order.id} - Lansman Pro`,
    htmlTemplate
  );
}

async function sendOrderUpdateEmail(user, order) {
  const statusMessages = {
    'pending': { emoji: '⏳', text: 'Bekleniyor', color: '#ffc107' },
    'processing': { emoji: '🔄', text: 'İşleniyor', color: '#17a2b8' },
    'completed': { emoji: '✅', text: 'Tamamlandı', color: '#28a745' },
    'cancelled': { emoji: '❌', text: 'İptal Edildi', color: '#dc3545' }
  };

  const statusInfo = statusMessages[order.status] || { emoji: '📋', text: order.status, color: '#6c757d' };

  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Sipariş Güncelleme - Lansman Pro</title>
    </head>
    <body style="margin: 0; padding: 20px; font-family: Arial, sans-serif; background-color: #f8f9fa;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            
            <!-- Header -->
            <div style="background: linear-gradient(135deg, ${statusInfo.color}, ${statusInfo.color}dd); color: white; padding: 30px; text-align: center;">
                <h1 style="margin: 0; font-size: 28px;">${statusInfo.emoji} Sipariş Güncellemesi</h1>
                <p style="margin: 10px 0 0 0; opacity: 0.9;">Sipariş #${order.id} durumu güncellendi</p>
            </div>

            <!-- Progress Bar -->
            <div style="padding: 30px;">
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #333;">📊 İlerleme Durumu</h3>
                    <div style="background: #e9ecef; height: 20px; border-radius: 10px; overflow: hidden; margin-bottom: 10px;">
                        <div style="background: linear-gradient(90deg, #667eea, #764ba2); height: 100%; width: ${order.progress}%; transition: width 0.3s ease;"></div>
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: bold; color: ${statusInfo.color};">${statusInfo.text}</span>
                        <span style="font-weight: bold; color: #667eea;">${order.progress}%</span>
                    </div>
                </div>

                ${order.progress === 100 ? `
                <div style="background: #d4edda; border: 1px solid #c3e6cb; border-radius: 8px; padding: 20px; margin-bottom: 20px; text-align: center;">
                    <h3 style="margin: 0 0 10px 0; color: #155724;">🎉 Siparişiniz Tamamlandı!</h3>
                    <p style="margin: 0; color: #155724;">Tüm yorumlarınız başarıyla gönderildi. Teşekkür ederiz!</p>
                </div>
                ` : ''}

                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.FRONTEND_URL || 'https://lansmanpro.com.tr'}/dashboard" 
                       style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
                        📊 Detayları Görüntüle
                    </a>
                </div>

                <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center; color: #666; font-size: 14px;">
                    <p>Sorularınız için bizimle iletişime geçebilirsiniz.</p>
                    <p style="margin: 0;">
                        📧 <a href="mailto:support@lansmanpro.com.tr" style="color: #667eea;">support@lansmanpro.com.tr</a>
                    </p>
                </div>
            </div>
        </div>
    </body>
    </html>
  `;

  await sendEmail(
    user.email,
    `${statusInfo.emoji} Sipariş #${order.id} Güncellendi - ${statusInfo.text}`,
    htmlTemplate
  );
}

// Migrate existing orders from localStorage to database
router.post('/migrate-existing', async (req, res) => {
  try {
    const { orders } = req.body;
    
    console.log('📦 Geçmiş siparişler migrate ediliyor:', orders.length, 'adet');
    
    const db = await getDatabase();
    let migratedCount = 0;
    let errors = [];

    for (const order of orders) {
      try {
        // Kullanıcı ID'sini bul veya varsayılan değer kullan
        let userId = order.user_id || 1; // Default user ID
        
        // Eğer order'da email varsa, kullanıcıyı bul
        if (order.email) {
          const user = await db.get('SELECT id FROM users WHERE email = ?', [order.email]);
          if (user) {
            userId = user.id;
          }
        }

        // Sipariş zaten var mı kontrol et
        const existingOrder = await db.get(
          'SELECT id FROM orders WHERE id = ? OR (platform = ? AND product_url = ? AND created_at = ?)',
          [order.id, order.platform, order.productUrl, order.createdAt || order.timestamp]
        );

        if (existingOrder) {
          console.log('⚠️ Sipariş zaten mevcut, atlanıyor:', order.id);
          continue;
        }

        // Yeni sipariş ekle
        await db.run(
          `INSERT INTO orders (user_id, platform, product_url, comment_count, rating, custom_comment, keywords, delivery_option, total_price, status, progress, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            order.platform || 'etsy',
            order.productUrl || order.product_url || '',
            order.commentCount || order.comment_count || 5,
            order.rating || 5,
            order.customComment || order.custom_comment || '',
            order.keywords || '',
            order.delivery || order.delivery_option || '3days',
            order.totalPrice || order.total_price || 0,
            order.status || 'pending',
            order.progress || 0,
            order.createdAt || order.timestamp || new Date().toISOString()
          ]
        );

        migratedCount++;
        console.log('✅ Sipariş migrate edildi:', order.id);

      } catch (orderError) {
        console.error('❌ Sipariş migrate hatası:', orderError, order);
        errors.push({
          order: order.id,
          error: orderError.message
        });
      }
    }

    res.json({
      message: `${migratedCount} sipariş başarıyla migrate edildi`,
      migratedCount,
      totalOrders: orders.length,
      errors: errors.length > 0 ? errors : undefined
    });

  } catch (error) {
    console.error('Migrate orders error:', error);
    res.status(500).json({ error: 'Siparişler migrate edilemedi: ' + error.message });
  }
});

module.exports = router;
