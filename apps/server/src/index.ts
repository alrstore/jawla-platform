/** نقطة دخول الخادم — HTTP + Socket.IO على نفس المنفذ. */
import { createServer } from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { attachSocket } from './socket';

const app = createApp();
const httpServer = createServer(app);
attachSocket(httpServer);

httpServer.listen(env.port, env.host, () => {
  // eslint-disable-next-line no-console
  console.log(
    `جولة — الخادم يعمل على http://${env.host}:${env.port} (المرحلة 1: الأساس)`,
  );
});
