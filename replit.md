# Overview

Lansman Pro is a comprehensive e-commerce review and rating management platform designed to help sellers boost their sales on platforms like Etsy, eBay, and Fiverr. The application provides a full-stack solution with user authentication, order management, admin controls, and real-time analytics for managing review campaigns and tracking performance metrics.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend follows a multi-page application (MPA) pattern with separate HTML files for different user flows:
- **Landing Page (index.html)**: Marketing homepage with service showcase
- **Authentication (auth.html)**: Combined login/register forms with tab switching
- **Dashboard (dashboard.html)**: Main user interface for creating and managing review orders
- **Admin Panel (admin.html)**: Administrative interface for managing users and orders
- **Database Viewer (db-viewer.html)**: Admin tool for direct database inspection

The frontend uses vanilla JavaScript with modular architecture, separating concerns into specialized files like analytics.js, automation.js, and security.js for advanced features.

## Backend Architecture
Built on Node.js with Express.js framework, the backend implements a RESTful API structure:
- **Route-based organization**: Separate route modules for auth, users, orders, admin, payments, and products
- **Middleware-based authentication**: JWT token validation and role-based access control
- **Database abstraction**: Centralized database connection management through config/database.js
- **Security-first approach**: Helmet for security headers, CORS configuration, and rate limiting

## Authentication & Authorization
- **JWT-based authentication**: Stateless token system for user sessions
- **Role-based access control**: Separate admin and user permissions
- **Password security**: bcryptjs hashing with salt rounds
- **Token management**: Configurable expiration and refresh mechanisms

## Data Storage
- **SQLite database**: Lightweight, file-based database for development and small-scale deployment
- **Schema design**: Normalized tables for users, orders, and relationships
- **Migration system**: Automated database initialization and schema updates
- **Foreign key constraints**: Referential integrity enforcement

The database schema includes:
- Users table with profile information and plan management
- Orders table linking users to review requests with detailed specifications
- Support for order status tracking and progress monitoring

# External Dependencies

## Core Framework Dependencies
- **Express.js**: Web application framework for API development
- **SQLite3**: Database engine with Node.js bindings
- **bcryptjs**: Password hashing and verification
- **jsonwebtoken**: JWT token generation and validation
- **cors**: Cross-origin resource sharing configuration
- **helmet**: Security middleware for HTTP headers
- **express-rate-limit**: API rate limiting protection

## Frontend Libraries
- **Font Awesome**: Icon library for UI components
- **Chart.js**: Data visualization for analytics dashboard
- **Vanilla JavaScript**: No major frontend framework dependencies

## Payment Integration
- **Cryptomus API**: Cryptocurrency payment processing
- **Axios**: HTTP client for external API communications

## Development Tools
- **nodemon**: Development server with auto-restart
- **dotenv**: Environment variable management

## Security & Monitoring
- **Rate limiting**: Request throttling for API protection
- **CORS policies**: Cross-origin request management
- **Content Security Policy**: XSS protection headers
- **Socket.io**: Real-time communication capabilities

## PWA Features
- **Service Worker**: Offline functionality and caching
- **Web App Manifest**: Progressive web app configuration
- **Multi-language support**: Internationalization system

The application is designed to be easily deployable on platforms like Replit with minimal configuration requirements.