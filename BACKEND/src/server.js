import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config({
  path: path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.env'),
});

import app from './app.js';
import connectDatabase from './config/db.js';
import config from './config/index.js';
import { createServer } from 'node:http';
import attachSocketServer from './socket/index.js';

const startServer = async () => {
  try {
    console.log('');
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║         DIRECT FARM Backend Server Starting            ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('');
    
    await connectDatabase();

    const PORT = config.port;

    const httpServer = createServer(app);
    attachSocketServer(httpServer);
    
    httpServer.listen(PORT, '0.0.0.0', () => {
      console.log('');
      console.log('╔════════════════════════════════════════════════════════╗');
      console.log(`║  ✅ Server running on port ${PORT}                         ║`);
      console.log(`║  📍 Backend API: http://localhost:${PORT}/api/v1      ║`);
      console.log('║  🚀 Ready to accept requests                           ║');
      console.log('╚════════════════════════════════════════════════════════╝');
      console.log('');
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('');
      console.log('⚠️  SIGTERM signal received: closing HTTP server');
      httpServer.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
      });
    });

  } catch (error) {
    console.error('');
    console.error('❌ FATAL ERROR - Server startup failed');
    console.error(error.message);
    console.error('');
    process.exit(1);
  }
};

startServer();
