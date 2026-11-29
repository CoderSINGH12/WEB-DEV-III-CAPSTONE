const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

const startLocalMongo = async () => {
  const dbPath = path.resolve(__dirname, '../tmp-mongo-data/dev-db');
  fs.mkdirSync(dbPath, { recursive: true });

  const server = await MongoMemoryServer.create({
    instance: {
      port: 27017,
      ip: '127.0.0.1',
      dbName: 'skillswap',
      dbPath,
      storageEngine: 'wiredTiger',
    },
  });

  console.log(`Local persistent MongoDB running at ${server.getUri()}skillswap`);
  console.log(`Data directory: ${dbPath}`);
};

startLocalMongo().catch((err) => {
  console.error('Failed to start local MongoDB:', err);
  process.exit(1);
});
