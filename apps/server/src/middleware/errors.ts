/** معالجة الأخطاء الموحدة — كل خطأ يرجع JSON بنفس الشكل. */
import type { NextFunction, Request, Response } from 'express';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    code: 'NOT_FOUND',
    message: 'المسار غير موجود',
  });
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({
      success: false,
      code: 'ERROR',
      message: err.message,
    });
    return;
  }
  // لا نكشف تفاصيل الخطأ الداخلي للعميل
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({
    success: false,
    code: 'INTERNAL_ERROR',
    message: 'خطأ داخلي بالخادم',
  });
}
