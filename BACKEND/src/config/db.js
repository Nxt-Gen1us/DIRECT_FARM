import mongoose from 'mongoose';
import config from './index.js';
import dns from 'dns';
import https from 'https';

const PUBLIC_DNS_SERVERS = ['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1'];

/**
 * Configure public DNS resolvers for mongodb+srv:// URIs when local/ISP DNS refuses SRV lookups.
 */
export const configureMongoDns = (uri = config.mongoUri) => {
  if (typeof uri === 'string' && uri.startsWith('mongodb+srv://')) {
    dns.setServers(PUBLIC_DNS_SERVERS);
  }
};

export const MONGO_CONNECT_OPTIONS = {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  family: 4, // Use IPv4, skip IPv6
  maxPoolSize: 10,
  minPoolSize: 2,
  retryWrites: true,
  w: 'majority',
  // SSL/TLS Configuration for MongoDB Atlas
  ssl: true,
  tls: true,
  tlsAllowInvalidCertificates: false,
  tlsAllowInvalidHostnames: false,
  replicaSet: 'atlas-9nbjnn-shard-0',
  authSource: 'admin'
};

/**
 * Redact credentials from a MongoDB URI before logging.
 */
export const maskMongoUri = (uri = '') =>
  uri.replace(/(mongodb(?:\+srv)?:\/\/)([^:@/]+):([^@/]+)@/i, '$1***:***@');

const parseUriSummary = (uri = '') => {
  const masked = maskMongoUri(uri);
  try {
    const normalized = masked.replace(/^mongodb\+srv:\/\//i, 'https://').replace(/^mongodb:\/\//i, 'http://');
    const parsed = new URL(normalized);
    return {
      host: parsed.host || 'unknown',
      dbName: parsed.pathname.replace(/^\//, '') || 'default',
      masked
    };
  } catch {
    return { host: 'unknown', dbName: 'unknown', masked };
  }
};

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 3000; // 3 seconds between retries

// Connect to MongoDB with bounded retry logic
const connectDatabase = async (retryCount = 0) => {
  configureMongoDns(config.mongoUri);
  const { host, dbName, masked } = parseUriSummary(config.mongoUri);

  try {
    console.log('');
    console.log('🔗 Connecting to MongoDB...');
    console.log(`📍 Database: ${dbName}`);
    console.log(`📌 Host: ${host}`);
    console.log(`📌 Connection String: ${masked}`);
    console.log(`🔄 Attempt ${retryCount + 1}/${MAX_RETRIES + 1}`);
    console.log('');

    const conn = await mongoose.connect(config.mongoUri, MONGO_CONNECT_OPTIONS);

    console.log('');
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║          ✅ MongoDB Connected Successfully!            ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`📊 Host: ${conn.connection.host}`);
    console.log(`📊 Port: ${conn.connection.port}`);
    console.log('');
    
    // Auto-seed database if empty
    const User = (await import('../models/user.model.js')).default;
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🌱 Database is empty. Auto-seeding with demo accounts...');
      const { seedDatabase } = await import('../seed.js');
      await seedDatabase();
      console.log('✅ Database seeding completed');
      console.log('');
    } else {
      console.log(`📊 Found ${userCount} existing users in database`);
      console.log('');
    }
    
    return { mode: 'mongo', connection: conn };
  } catch (error) {
    console.error('');
    console.error('❌ MongoDB Connection Failed');
    console.error(`Error: ${error.message}`);
    console.error('');

    // Retry logic
    if (retryCount < MAX_RETRIES) {
      const attempt = retryCount + 2;
      console.log(`🔄 Retrying in ${RETRY_DELAY / 1000} seconds (Attempt ${attempt}/${MAX_RETRIES + 1})...`);
      console.log('');
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return connectDatabase(retryCount + 1);
    }

    // Final error - CRITICAL
    console.error('');
    console.error('╔════════════════════════════════════════════════════════╗');
    console.error('║       ❌ FATAL: MongoDB Connection Failed             ║');
    console.error(`║    After ${MAX_RETRIES + 1} attempts - Cannot proceed without MongoDB ║`);
    console.error('╚════════════════════════════════════════════════════════╝');
    console.error('');
    console.error('TROUBLESHOOTING STEPS:');
    console.error('');
    console.error('1️⃣  VERIFY ATLAS NETWORK ACCESS (IP WHITELIST) & CLUSTER STATUS');
    console.error('   - Go to: https://cloud.mongodb.com → Project → Network Access');
    console.error('   - Add your current public IP (or 0.0.0.0/0 for dev) and wait until Status is Active');
    console.error('   - Check Database → Clusters to ensure the cluster is not paused');
    console.error('');
    console.error('2️⃣  CHECK NETWORK / FIREWALL / DNS');
    console.error('   - Ensure outbound TCP port 27017 is not blocked by your ISP, VPN, or firewall');
    console.error('');
    console.error('3️⃣  VERIFY CREDENTIALS & CONNECTION STRING');
    console.error(`   - Current URI: ${masked}`);
    console.error('');
    console.error('📝 Error Details:');
    console.error(`   ${error.message}`);
    console.error('');
    
    // Exit with error - NO MOCK DATABASE
    process.exit(1);
  }
};

export default connectDatabase;
