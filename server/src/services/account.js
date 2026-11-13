import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { Resume } from '../models/Resume.js';
import { Application } from '../models/Application.js';
import { User } from '../models/User.js';

export const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

export async function deleteUserCascade(userId) {
  await Application.deleteMany({ user: userId });
  await Resume.deleteMany({ user: userId });
  await User.deleteOne({ _id: userId });
  await fs.rm(path.join(uploadsDir, String(userId)), { recursive: true, force: true });
}
