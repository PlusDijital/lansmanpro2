const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// Trust proxy for rate limiting
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https:", "data:", "blob:"],
      styleSrc: ["'self'", "'unsafe-inline'", "https:", "data:"],
      imgSrc: ["'self'", "data:", "https:", "blob:", "*.qrserver.com", "*.ipify.org"],
      fontSrc: ["'self'", "https:", "data:", "*.googleapis.com", "*.gstatic.com", "*.stripe.com"],
      connectSrc: ["'self'", "https:", "wss:", "ws:", "*.ipify.org", "api.qrserver.com"],
      mediaSrc: ["'self'", "https:", "data:"],
      objectSrc: ["'none'"],
      childSrc: ["'self'", "https:"],
      workerSrc: ["'self'", "blob:"],
      frameAncestors: ["'self'", "https://*.replit.dev", "https://*.replit.app"],
      frameSrc: ["'self'", "https://*.replit.dev", "https://*.replit.app"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    },
    reportOnly: false
  },
  crossOriginEmbedderPolicy: false,
  frameguard: { action: 'sameorigin' }
}));

app.use(cors({
  origin: [
    'https://revumesh.com',
    'https://www.revumesh.com',
    /\.replit\.dev$/,
    /\.replit\.app$/
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 200
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  trustProxy: true
});
app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files middleware - public klasörünü öncelikli olarak serve et
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

// Serve static files with explicit path logging
app.use((req, res, next) => {
    if (req.url.includes('.') && !req.url.includes('/api/')) {
        console.log(`📁 Static file served: ${req.path}`);
    }
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', require('./routes/products'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/email', require('./routes/email-test'));

// Support tickets API routes
app.post('/api/support/tickets', async (req, res) => {
  try {
    const { id, subject, category, priority, message, user_email, user_name, status = 'open' } = req.body;

    console.log('🎫 Yeni ticket oluşturma isteği:', { id, subject, user_email });

    // Validation
    if (!id || !subject || !message) {
      return res.status(400).json({
        success: false,
        error: 'ID, konu ve mesaj alanları gerekli'
      });
    }

    const { getDatabase } = require('./config/database');
    const db = await getDatabase();

    // Create tickets table if not exists
    await db.run(`
      CREATE TABLE IF NOT EXISTS support_tickets (
        id TEXT PRIMARY KEY,
        subject TEXT NOT NULL,
        category TEXT DEFAULT 'genel',
        priority TEXT DEFAULT 'medium',
        message TEXT NOT NULL,
        user_email TEXT,
        user_name TEXT,
        status TEXT DEFAULT 'open',
        admin_response TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        resolved_at DATETIME
      )
    `);

    // Insert ticket
    await db.run(`
      INSERT INTO support_tickets (id, subject, category, priority, message, user_email, user_name, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `, [id, subject, category, priority, message, user_email, user_name, status]);

    console.log('✅ Ticket başarıyla oluşturuldu:', id);

    res.json({
      success: true,
      message: 'Ticket başarıyla oluşturuldu',
      ticketId: id
    });

  } catch (error) {
    console.error('❌ Ticket oluşturma hatası:', error);
    res.status(500).json({
      success: false,
      error: 'Ticket oluşturulurken hata oluştu'
    });
  }
});

// Get all tickets (admin)
app.get('/api/support/tickets', async (req, res) => {
  try {
    console.log('🎫 Tickets API çağrıldı');
    const { getDatabase } = require('./config/database');
    const db = await getDatabase();

    const tickets = await db.all(`
      SELECT * FROM support_tickets 
      ORDER BY created_at DESC
    `);

    console.log(`📊 ${tickets.length} ticket bulundu`);

    res.json({
      success: true,
      tickets: tickets,
      count: tickets.length
    });

  } catch (error) {
    console.error('❌ Tickets fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Tickets alınırken hata oluştu'
    });
  }
});

// Get single ticket
app.get('/api/support/tickets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { getDatabase } = require('./config/database');
    const db = await getDatabase();

    const ticket = await db.get(`
      SELECT * FROM support_tickets WHERE id = ?
    `, [id]);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket bulunamadı'
      });
    }

    res.json({
      success: true,
      ticket: ticket
    });

  } catch (error) {
    console.error('❌ Single ticket fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Ticket alınırken hata oluştu'
    });
  }
});

// Respond to ticket
app.post('/api/support/tickets/respond', async (req, res) => {
  try {
    const { ticketId, response, status = 'resolved' } = req.body;

    console.log('🎫 Ticket yanıtı:', { ticketId, status });

    if (!ticketId || !response) {
      return res.status(400).json({
        success: false,
        error: 'Ticket ID ve yanıt gerekli'
      });
    }

    const { getDatabase } = require('./config/database');
    const db = await getDatabase();

    // Update ticket
    const result = await db.run(`
      UPDATE support_tickets 
      SET admin_response = ?, status = ?, resolved_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [response, status, ticketId]);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        error: 'Ticket bulunamadı'
      });
    }

    console.log('✅ Ticket yanıtı başarıyla kaydedildi');

    res.json({
      success: true,
      message: 'Yanıt başarıyla gönderildi'
    });

  } catch (error) {
    console.error('❌ Ticket respond error:', error);
    res.status(500).json({
      success: false,
      error: 'Yanıt gönderilirken hata oluştu'
    });
  }
});

// Update ticket status
app.put('/api/support/tickets/status', async (req, res) => {
  try {
    const { ticketId, status } = req.body;

    console.log('🎫 Ticket durum güncelleme:', { ticketId, status });

    if (!ticketId || !status) {
      return res.status(400).json({
        success: false,
        error: 'Ticket ID ve durum gerekli'
      });
    }

    const { getDatabase } = require('./config/database');
    const db = await getDatabase();

    // Update ticket status
    const result = await db.run(`
      UPDATE support_tickets 
      SET status = ? 
      WHERE id = ?
    `, [status, ticketId]);

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        error: 'Ticket bulunamadı'
      });
    }

    console.log('✅ Ticket durumu başarıyla güncellendi');

    res.json({
      success: true,
      message: 'Durum başarıyla güncellendi'
    });

  } catch (error) {
    console.error('❌ Ticket status update error:', error);
    res.status(500).json({
      success: false,
      error: 'Durum güncellenirken hata oluştu'
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    message: 'Revumesh Backend is running!'
  });
});

// Root route - serve index.html from public directory
app.get('/', (req, res) => {
  console.log('📱 Ana sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve index.html explicitly if requested
app.get('/index.html', (req, res) => {
  console.log('📱 Index sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Admin ve dashboard sayfaları için public klasöründen serve et
app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('/dashboard', (req, res) => {
    console.log('📊 Dashboard sayfa istendi');
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/dashboard.html', (req, res) => {
    console.log('📊 Dashboard.html sayfa istendi');
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/auth', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'auth.html'));
});

// Language-specific routes
app.get('/tr', (req, res) => {
  console.log('📱 TR sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/de', (req, res) => {
  console.log('📱 DE sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/es', (req, res) => {
  console.log('📱 ES sayfa istendi:', req.url);
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Language-specific sub-routes
app.get('/tr/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/de/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/es/*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Catch-all route for SPA routing - HTML dosyaları için
app.get('*', (req, res, next) => {
  // Eğer istek bir API endpoint'ine ise, next() ile devam et
  if (req.path.startsWith('/api/')) {
    return next();
  }

  console.log('📄 Catch-all route triggered for:', req.path);

  // HTML dosyası istekleri için index.html serve et
  if (req.path.endsWith('.html') || !req.path.includes('.')) {
    console.log('📱 Serving index.html for:', req.path);
    // Ensure we serve from the public directory
    return res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }

  // Diğer static dosyalar için next()
  console.log('📁 Passing to static middleware:', req.path);
  next();
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error occurred:', err.stack);

  // Ensure we always send JSON response for API routes
  if (req.path.startsWith('/api/')) {
    res.status(err.status || 500).json({ 
      error: 'Something went wrong!',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
      timestamp: new Date().toISOString()
    });
  } else {
    // For non-API routes, send to next middleware
    next(err);
  }
});

// 404 handler - sadece API istekleri için
app.use('/api/*', (req, res) => {
  console.log(`❌ 404 - API Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    error: 'API Route not found',
    method: req.method,
    path: req.originalUrl,
    message: 'The requested API endpoint does not exist'
  });
});

// Debug startup
console.log('🚀 Revumesh Server Starting...');
console.log('📁 Current working directory:', process.cwd());
console.log('🔢 Node version:', process.version);
console.log('🌐 Environment:', process.env.NODE_ENV || 'development');

// Function to start server with retry mechanism
function startServer(port = PORT, retries = 3) {
  port = parseInt(port); // Ensure port is always a number
  console.log(`🔄 Attempting to start server on port ${port}...`);

  // Kill any existing processes on the port first
  try {
    const { execSync } = require('child_process');
    execSync(`lsof -ti:${port} | xargs kill -9 2>/dev/null || true`, { stdio: 'inherit' });
  } catch (e) {
    // Ignore errors
  }

  try {
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`🚀 ✅ Revumesh Backend Server running on port ${port}`);
      console.log(`📊 Health check: http://0.0.0.0:${port}/api/health`);
      console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:' + port}`);

      // Get actual Replit environment variables
      const replSlug = process.env.REPL_SLUG || process.env.REPLIT_SLUG || 'revumesh-backend';
      const replOwner = process.env.REPL_OWNER || process.env.REPLIT_OWNER || 'plusdijital54';

      console.log(`🌐 Repl URL: https://${replSlug}.${replOwner}.replit.dev`);
      console.log(`✅ Server successfully bound to 0.0.0.0:${port}`);
      console.log(`🔗 Web interface: https://${replSlug}.${replOwner}.replit.dev`);
      console.log(`🔧 Port ${port} -> External Port 80`);
      console.log(`🎯 Server is ready and accepting connections!`);

      // Prevent multiple instances
      process.title = `revumesh-server-${port}`;
    });

    server.on('error', (error) => {
      console.error(`❌ Server error on port ${port}:`, error.message);
      console.error(`❌ Error code:`, error.code);
      console.error(`❌ Full error:`, error);

      if (error.code === 'EADDRINUSE' && retries > 0) {
        const nextPort = parseInt(port) + 1;
        console.log(`🔄 Port ${port} in use, trying port ${nextPort}...`);
        server.close();
        setTimeout(() => {
          startServer(nextPort, retries - 1);
        }, 2000);
      } else if (retries <= 0) {
        console.error('❌ All port attempts failed. Exiting...');
        process.exit(1);
      }
    });

    return server;
  } catch (error) {
    console.error('❌ Critical error starting server:', error);
    process.exit(1);
  }
}

// Add process error handlers
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start server with retry mechanism
console.log('🎯 Starting server initialization...');
const server = startServer();

process.on('SIGTERM', () => {
  console.log('🛑 Server kapatılıyor...');
  if (server) {
    server.close(() => {
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});

process.on('SIGINT', () => {
  console.log('🛑 Server kapatılıyor...');
  if (server) {
    server.close(() => {
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
});