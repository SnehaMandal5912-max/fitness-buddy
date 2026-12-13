import dotenv from 'dotenv';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const projectRoot = path.resolve(serverRoot, '..');
dotenv.config({ path: path.join(projectRoot, '.env') });

export const dataDir = process.env.DATA_DIR || path.join(serverRoot, '.data');
fs.mkdirSync(dataDir, { recursive: true });

function jwtSecret(): string {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const file = path.join(dataDir, 'jwt.secret');
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(48).toString('hex'), { mode: 0o600 });
  return fs.readFileSync(file, 'utf8');
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: jwtSecret(),
  ibm: {
    apiKey: process.env.IBM_CLOUD_API_KEY || '',
    projectId: process.env.WATSONX_PROJECT_ID || '',
    url: (process.env.WATSONX_URL || 'https://us-south.ml.cloud.ibm.com').replace(/\/$/, ''),
    modelId: process.env.GRANITE_MODEL_ID || 'ibm/granite-4-h-small',
  },
  supabase: { url: process.env.SUPABASE_URL || '', key: process.env.SUPABASE_SERVICE_ROLE_KEY || '' },
};

export const aiLive = () => Boolean(config.ibm.apiKey && config.ibm.projectId);
