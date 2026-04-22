import 'dotenv/config';
import './src/config/env';
import { app } from './src/app';
import { logger } from './src/utils/logger';
import { createServer as createViteServer } from 'vite';
import { createServer as createHttpServer } from 'http';
import { initSocket } from './src/services/websocket.service';
import path from 'path';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const httpServer = createHttpServer(app);

  // Initialize Socket.io
  initSocket(httpServer);

  // Vite integration for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const express = await import('express');
    app.use(express.static(distPath));
    app.get('*', (req: any, res: any) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    logger.info(`Server running on http://localhost:${PORT}`);
  });

  // Graceful shutdown
  const shutdown = () => {
    logger.info('Shutting down gracefully...');
    httpServer.close(() => {
      logger.info('Closed out remaining connections');
      process.exit(0);
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
