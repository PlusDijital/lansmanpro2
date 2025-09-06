
const express = require('express');
const { sendEmail } = require('../config/email');
const router = express.Router();

// Test email endpoint
router.post('/test', async (req, res) => {
  try {
    const { to, subject, content } = req.body;
    
    if (!to || !subject) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email adresi ve konu gerekli' 
      });
    }

    const testHtml = content || `
      <h1>Test Email</h1>
      <p>Bu bir test emailidir.</p>
      <p>Gönderilme zamanı: ${new Date().toLocaleString('tr-TR')}</p>
    `;

    const result = await sendEmail(to, subject, testHtml);
    
    res.json({
      success: result.success,
      message: result.success ? 'Email başarıyla gönderildi' : 'Email gönderilemedi',
      messageId: result.messageId,
      error: result.error
    });

  } catch (error) {
    console.error('Test email error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Test email gönderilemedi' 
    });
  }
});

module.exports = router;
