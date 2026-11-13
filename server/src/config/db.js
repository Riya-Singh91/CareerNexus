import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export async function connectDb() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return;
  }

  mongoose.set('strictQuery', true);

  const connectionOptions = {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    autoIndex: true,
  };

  try {
    await mongoose.connect(env.mongoUri, connectionOptions);
    isConnected = true;
    console.log('Successfully connected to MongoDB Atlas.');

    // Seed default job catalog if database is empty
    try {
      const { Job } = await import('../models/Job.js');
      const { SAMPLE_JOBS } = await import('../data/sampleData.js');
      const count = await Job.countDocuments();
      if (count === 0 && SAMPLE_JOBS && SAMPLE_JOBS.length > 0) {
        console.log(`Initializing job catalog with ${SAMPLE_JOBS.length} jobs...`);
        for (const job of SAMPLE_JOBS) {
          await Job.create(job);
        }
        console.log('Job catalog initialized successfully.');
      }
    } catch (seedErr) {
      console.warn('Note: Could not check/seed job catalog on connect:', seedErr.message);
    }
  } catch (error) {
    isConnected = false;

    const isWhitelistOrTls =
      error.message?.includes('SSL alert number 80') ||
      error.message?.includes('tlsv1 alert internal error') ||
      error.message?.includes('whitelist') ||
      error.name === 'MongooseServerSelectionError';

    if (isWhitelistOrTls) {
      console.error('\n' + '='.repeat(64));
      console.error('⚠️  MONGODB ATLAS CONNECTION REJECTED (TLS ALERT 80 / IP WHITELIST)');
      console.error('MongoDB Atlas rejected the TLS connection because your current IP address');
      console.error('is not added to your Atlas cluster\'s Network Access IP Whitelist.');
      console.error('');
      console.error('To resolve this in 30 seconds:');
      console.error('1. Log into https://cloud.mongodb.com');
      console.error('2. Under "Security", click "Network Access" in the left sidebar');
      console.error('3. Click "Add IP Address"');
      console.error('4. Click "Add Current IP Address" (or allow access from anywhere: 0.0.0.0/0)');
      console.error('5. Click "Confirm"');
      console.error('='.repeat(64) + '\n');
    }

    throw error;
  }
}

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.warn('MongoDB connection lost. Reconnecting...');
});

mongoose.connection.on('reconnected', () => {
  isConnected = true;
  console.log('MongoDB reconnected successfully.');
});
