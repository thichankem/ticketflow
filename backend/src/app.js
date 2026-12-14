import './config/env.js';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import apiRouter from './routes/index.js';
import { sanitizerMiddleware } from './middleware/sanitizer.middleware.js';
import { compressionMiddleware } from './middleware/compression.middleware.js';
import { centralizedErrorHandler } from './middleware/error.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../../frontend/dist');
const publicUploadsPath = path.resolve(__dirname, '../public/uploads');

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
const envAllowedOrigins = process.env.CORS_ALLOWED_ORIGINS
  ? process.env.CORS_ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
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

const vercelOrigins = [
  process.env.FRONTEND_URL,
  process.env.APP_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
  process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : null,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : null,
].filter(Boolean);

const allowedOrigins = Array.from(new Set([...envAllowedOrigins, ...vercelOrigins]));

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
    'x-visitor-id',
  ],
}));

// Body & Cookie Parsers with extended payload limit for optimized image uploads
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));
app.use(cookieParser());

// HTTP Response Compression (br / gzip / deflate)
app.use(compressionMiddleware({ threshold: 1024 }));

// DOMPurify XSS input sanitizer
app.use(sanitizerMiddleware);

// Mount API routes (supports both /api/* and direct serverless rewrites)
app.use('/api', apiRouter);

// Serve local upload fallback when running locally without external object storage
const isServerlessRuntime = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const uploadStaticOpts = { maxAge: '1h', etag: true };
if (!isServerlessRuntime) {
  fs.mkdirSync(publicUploadsPath, { recursive: true });
  app.use('/uploads', express.static(publicUploadsPath, uploadStaticOpts));
} else if (fs.existsSync(publicUploadsPath)) {
  app.use('/uploads', express.static(publicUploadsPath, uploadStaticOpts));
}

// Serve static compiled frontend assets when running locally outside serverless
if (!isServerlessRuntime && fs.existsSync(distPath)) {
  app.use('/assets', express.static(path.join(distPath, 'assets'), {
    maxAge: '7d',
    immutable: true,
    etag: true,
  }));
  app.use(express.static(distPath, {
    etag: true,
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('index.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || path.extname(req.path)) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-cache');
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
