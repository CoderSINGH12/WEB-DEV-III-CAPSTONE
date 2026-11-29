const http = require('http');
const { Server } = require('socket.io');
const env = require('./config/env');
const connectDB = require('./config/db');
const { seedCategories } = require('./config/seed');
const createApp = require('./app');
const { initSockets } = require('./sockets');

const startServer = async () => {
  try {
    await connectDB();
    console.log('MongoDB connected successfully.');

    await seedCategories();

    const app = createApp();
    const httpServer = http.createServer(app);

    const io = new Server(httpServer, {
      cors: {
        origin: env.clientUrl === '*' ? true : [env.clientUrl, 'http://localhost:5173'],
        credentials: true,
      },
    });

    initSockets(io);

    httpServer.listen(env.port, () => {
      console.log(`SkillSwap server running on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error('Failed to start SkillSwap server:', error);
    process.exit(1);
  }
};

startServer();
