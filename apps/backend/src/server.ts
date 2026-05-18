import { connectDatabase } from './config/db';
import { env } from './config/env';
import { createApp } from './app';

const bootstrap = async () => {
  await connectDatabase();
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`API server running on port ${env.port}`);
  });
};

bootstrap().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});