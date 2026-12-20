import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import express, { NextFunction, Request, Response } from 'express';
import * as fs from 'fs';
import helmet from 'helmet';
import * as path from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  const config = app.get(ConfigService);
  const port = Number(config.get<string>('PORT') || '4000');
  const corsOrigins = (config.get<string>('CORS_ORIGINS') || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const expressApp = app.getHttpAdapter().getInstance() as express.Application;
  expressApp.set('trust proxy', 1);

  app.setGlobalPrefix('api/v1');
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    }),
  );
  app.use(cookieParser());
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Unified static frontend serving (used on Render single-URL deployment when SERVE_STATIC_WEB=true)
  if (config.get<string>('SERVE_STATIC_WEB') === 'true') {
    const candidates = [
      config.get<string>('STATIC_WEB_DIR'),
      path.resolve(process.cwd(), 'apps/web/dist'),
      path.resolve(__dirname, '../../web/dist'),
    ].filter((p): p is string => Boolean(p));

    const staticDir = candidates.find((dir) => fs.existsSync(path.join(dir, 'index.html')));
    if (staticDir) {
      const indexHtml = path.join(staticDir, 'index.html');
      expressApp.use(
        express.static(staticDir, {
          index: false,
          maxAge: '1y',
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('index.html')) {
              res.setHeader('Cache-Control', 'no-cache');
            }
          },
        }),
      );
      expressApp.use((req: Request, res: Response, next: NextFunction) => {
        if (
          (req.method === 'GET' || req.method === 'HEAD') &&
          !req.path.startsWith('/api/')
        ) {
          return res.sendFile(indexHtml);
        }
        return next();
      });
      logger.log(`Serving unified frontend bundle from ${staticDir}`);
    } else {
      logger.warn('SERVE_STATIC_WEB=true but web dist/index.html was not found.');
    }
  }

  app.enableShutdownHooks();

  const server = await app.listen(port);
  // Keep-alive slightly above typical Ingress / LB 60s timeout to avoid 502 under burst load
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  logger.log(`VYORA Studio API listening on http://localhost:${port}/api/v1`);
}

bootstrap();
