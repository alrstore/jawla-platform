/** إعداد Express — JSON + CORS + المسارات + معالجة الأخطاء. */
import cors from 'cors';
import express from 'express';
import type { Express } from 'express';
import fs from 'fs';
import path from 'path';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errors';
import { gameRouter } from './routes/game';

export function createApp(): Express {
  const app = express();
  app.use(cors({ origin: env.clientUrl }));
  app.use(express.json({ limit: '1mb' }));

  /** نقطة الصحة — يفحصها النشر والمراقبة. */
  app.get('/health', (_req, res) => {
    res.json({
      success: true,
      service: 'jawla-server',
      version: '0.1.0',
      phase: '1-foundation',
      database: env.databaseUrl ? 'configured' : 'not-configured',
      time: new Date().toISOString(),
    });
  });

  app.use('/api/game', gameRouter);

  /** مسارات لم تُبنَ بعد — ترجع 501 واضح بدل 404 مضلّل. */
  const notImplemented = (_req: express.Request, res: express.Response) => {
    res.status(501).json({
      success: false,
      code: 'NOT_IMPLEMENTED',
      message: 'هذه الواجهة من مرحلة لاحقة — غير مبنية بعد',
    });
  };
  app.use('/api/auth', notImplemented);
  app.use('/api/user', notImplemented);
  app.use('/api/team', notImplemented);
  app.use('/api/tournament', notImplemented);
  app.use('/api/overlay', notImplemented);
  app.use('/api/partner', notImplemented);
  app.use('/api/coins', notImplemented);
  app.use('/api/admin', notImplemented);

  /** الإنتاج: الخادم يقدّم الواجهة المبنية (apps/web/dist) من نفس الرابط،
   *  فيصير للمنصة كلها (واجهة + خادم + غرف) رابط دائم واحد. يعمل فقط عندما
   *  يكون مجلد الواجهة المبنية موجوداً؛ في التطوير المحلي لا يؤثر بشيء. */
  if (env.nodeEnv === 'production') {
    const webDist = path.resolve(__dirname, '..', '..', 'web', 'dist');
    if (fs.existsSync(path.join(webDist, 'index.html'))) {
      app.use(express.static(webDist));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api/') || req.path === '/health') {
          return next();
        }
        res.sendFile(path.join(webDist, 'index.html'));
      });
    }
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
