import 'dotenv/config';
import { connectDB } from './src/config/db.js';
import { createApp } from './src/app.js';

const PORT = parseInt(process.env.PORT ?? '3001', 10);

async function main() {
  try {
    await connectDB();

    const { httpServer } = createApp();

    httpServer.listen(PORT, () => {
      console.log(`[Server] LiveRail backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  }
}

main();
