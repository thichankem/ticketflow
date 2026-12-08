import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import apiRouter from './routes/index.js';
import { sanitizerMiddleware } from './middleware/sanitizer.middleware.js';
import { centralizedErrorHandler } from './middleware/error.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../../frontend/dist');
const publicUploadsPath = path.resolve(__dirname, '../public/uploads');
const publicDocsPath = path.resolve(__dirname, '../public/documents');

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// Trust proxy for rate limiting behind reverse proxies / Vercel
app.set('trust proxy', 1);

// Security headers (helmet) — applied to API responses and to the SPA assets served
// locally by this process. Hides X-Powered-By and enforces CSP, nosniff, frameguard,
// referrer policy, HSTS (production only) and cross-origin isolation headers.
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'"],
        'script-src-attr': ["'none'"],
        'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'https://fonts.gstatic.com', 'data:'],
        // Supabase Storage serves event covers/banners and PDF attachments
        'img-src': ["'self'", 'data:', 'blob:', 'https:'],
        'connect-src': ["'self'", 'https:', 'wss:'],
        'frame-src': ["'self'", 'https:'],
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'frame-ancestors': ["'self'"],
        // Never force https upgrades during local development
        'upgrade-insecure-requests': isProduction ? [] : null,
      },
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    // HSTS is only meaningful behind HTTPS; browsers ignore it on http://localhost
    hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
  })
);

// CORS configuration with strict domain allowlist (SEC-03 remediation)
const allowedOrigins = process.env.CORS_ALLOWED_ORIGINS
  ? process.env.CORS_ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      'http://127.0.0.1:5175',
    ];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'x-order-token',
    'x-signature',
    'x-webhook-signature',
  ],
}));

// Body & Cookie Parsers with extended payload limit for optimized image uploads
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(cookieParser());

// DOMPurify XSS input sanitizer
app.use(sanitizerMiddleware);

// Mount API routes (supports both /api/* and direct serverless rewrites)
app.use('/api', apiRouter);

// Serve local upload fallback & static documents when running locally without external object storage
if (fs.existsSync(publicUploadsPath)) {
  app.use('/uploads', express.static(publicUploadsPath));
} else {
  app.use('/uploads', (req, res, next) => {
    if (fs.existsSync(publicUploadsPath)) {
      return express.static(publicUploadsPath)(req, res, next);
    }
    return next();
  });
}
if (fs.existsSync(publicDocsPath)) {
  app.use('/documents', express.static(publicDocsPath));
}

// Serve static compiled frontend assets if available locally
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || path.extname(req.path)) {
      return next();
    }
    const indexHtmlPath = path.join(distPath, 'index.html');
    res.sendFile(indexHtmlPath, (err) => {
      if (err) {
        next();
      }
    });
  });
}

// Centralized Error Handling
app.use(centralizedErrorHandler);

export default app;
