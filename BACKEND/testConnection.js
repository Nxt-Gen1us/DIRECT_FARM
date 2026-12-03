import mongoose from 'mongoose';
import config from './src/config/index.js';
import { configureMongoDns, maskMongoUri, MONGO_CONNECT_OPTIONS } from './src/config/db.js';

configureMongoDns(config.mongoUri);
console.log('URI:', maskMongoUri(config.mongoUri));

try {
  await mongoose.connect(config.mongoUri, MONGO_CONNECT_OPTIONS);
  console.log('✅ Connected Successfully!');
  process.exit(0);
} catch (err) {
  console.error('❌ Full Error:');
  console.error(err);
  process.exit(1);
}