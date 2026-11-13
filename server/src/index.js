import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { assertRuntimeEnv, env } from './config/env.js';

assertRuntimeEnv();

try {
  await connectDb();
  const app = createApp();
  app.listen(env.port, () => {
    console.log(`CareerNexus API listening on http://localhost:${env.port}`);
  });
} catch (error) {
  console.error('Could not connect to MongoDB.');
  console.error('Check your MongoDB Atlas connection or start MongoDB locally.');
  console.error(error.message);
  process.exit(1);
}
