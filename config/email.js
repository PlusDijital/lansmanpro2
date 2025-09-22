
const nodemailer = require('nodemailer');
require('dotenv').config();

// Email transporter configuration
const createTransporter = () => {
  // Gmail için
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD // App password gerekli
      }
    });
  }
  
  // SendGrid için
  if (process.env.EMAIL_SERVICE === 'sendgrid') {
    return nodemailer.createTransporter({
      host: 'smtp.sendgrid.net',
      port: 587,
      secure: false,
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY
      }
    });
  }
  
  // Mailgun için
  if (process.env.EMAIL_SERVICE === 'mailgun') {
    return nodemailer.createTransporter({
      host: 'smtp.mailgun.org',
      port: 587,
      secure: false,
      auth: {
        user: process.env.MAILGUN_USERNAME,
        pass: process.env.MAILGUN_PASSWORD
      }
    });
  }
  
  // Varsayılan SMTP
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });
};

module.exports = {
  createTransporter,
  
  // Email gönderme fonksiyonu
  async sendEmail(to, subject, htmlContent, textContent = '') {
    try {
      const transporter = createTransporter();
      
      const mailOptions = {
        from: `"${process.env.EMAIL_FROM_NAME || 'Lansman Pro'}" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to: to,
        subject: subject,
        html: htmlContent,
        text: textContent || htmlContent.replace(/<[^>]*>/g, '') // HTML'den text çıkar
      };
      
      console.log('📧 Email gönderiliyor:', { to, subject });
      const result = await transporter.sendMail(mailOptions);
      console.log('✅ Email başarıyla gönderildi:', result.messageId);
      
      return {
        success: true,
        messageId: result.messageId
      };
      
    } catch (error) {
      console.error('❌ Email gönderme hatası:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
};
