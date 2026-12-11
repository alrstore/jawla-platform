/** إعدادات البيئة للخادم — قيم افتراضية آمنة للتطوير المحلي. */
import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT ?? 4000),
  host: process.env.HOST ?? '0.0.0.0',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV ?? 'development',
  /** قاعدة البيانات — تُفعّل في مرحلة لاحقة (PostgreSQL). */
  databaseUrl: process.env.DATABASE_URL ?? '',
};
