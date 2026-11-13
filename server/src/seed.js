import { connectDb } from './config/db.js';
import { assertRuntimeEnv } from './config/env.js';
import { Job } from './models/Job.js';
import { SAMPLE_JOBS } from './data/sampleData.js';
import mongoose from 'mongoose';

assertRuntimeEnv();

async function seed() {
  console.log('Connecting to database for seeding...');
  await connectDb();

  console.log(`Seeding ${SAMPLE_JOBS.length} jobs...`);
  let created = 0;
  let updated = 0;

  for (const job of SAMPLE_JOBS) {
    const existing = await Job.findOne({ seedKey: job.seedKey });
    if (existing) {
      Object.assign(existing, job);
      await existing.save();
      updated += 1;
    } else {
      await Job.create(job);
      created += 1;
    }
  }

  console.log(`Job seeding complete: ${created} created, ${updated} updated.`);
  await mongoose.disconnect();
  console.log('Database disconnected.');
}

seed().catch((error) => {
  console.error('Seeding failed:', error.message);
  process.exit(1);
});
