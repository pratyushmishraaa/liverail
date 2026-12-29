import express from 'express';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import trainRoutes from './routes/trains.js';
import { init, handleWatch, handleUnwatch, handleDisconnect } from './services/trackingManager.js';

export function createApp() {
  const app        = express();
  const httpServer = createServer(app);

  // ── Socket.IO ──────────────────────────────────────────────────────────────
  const io = new SocketIO(httpServer, {
    cors: {
      origin:  process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  // Wire the tracking manager to this io instance
  init(io);

  io.on('connection', (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    // Client starts watching a train
    socket.on('train:watch', (number) => {
      console.log(`[Socket] ${socket.id} → watch ${number}`);
      handleWatch(socket, number);
    });

    // Client stops watching a train
    socket.on('train:unwatch', (number) => {
      console.log(`[Socket] ${socket.id} → unwatch ${number}`);
      handleUnwatch(socket, number);
    });

    // Clean up all watches on disconnect
    socket.on('disconnect', () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
      handleDisconnect(socket);
    });
  });

  // ── Express middleware ─────────────────────────────────────────────────────
  app.use(express.json());

  // CORS for REST endpoints
  app.use((req, res, next) => {
    const origin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // ── Routes ─────────────────────────────────────────────────────────────────
  app.use('/api/trains', trainRoutes);

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });

  // 404 fallback
  app.use((req, res) => {
    res.status(404).json({ error: 'Not found.' });
  });

  return { app, httpServer };
}
