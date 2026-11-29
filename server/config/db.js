const mongoose = require('mongoose');
const env = require('./env');

const connectDB = async (uri = env.mongoUri) => {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  return conn;
};

module.exports = connectDB;
