import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// One .env file at the repository root configures the API.
// The client reads that same file, but Vite only exposes VITE_ variables.
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
dotenv.config({ path: path.join(rootDir, '.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careernexus',
  jwtSecret: process.env.JWT_SECRET || '',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  openaiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  isProd: process.env.NODE_ENV === 'production',
};

export function assertRuntimeEnv() {
  if (!env.jwtSecret || env.jwtSecret.length < 16) {
    console.error(
      'JWT_SECRET is missing or shorter than 16 characters.\n' +
        'Copy .env.example to .env and set a long random JWT_SECRET before starting the server.',
    );
    process.exit(1);
  }

  if (env.isProd && env.jwtSecret.includes('replace-this')) {
    console.error('Refusing to start in production with the example JWT_SECRET.');
    process.exit(1);
  }

  if (!env.isProd && env.jwtSecret.includes('replace-this')) {
    console.warn(
      'Warning: you are using the example JWT_SECRET. That is fine on your own computer. Change it before you deploy.',
    );
  }
}
