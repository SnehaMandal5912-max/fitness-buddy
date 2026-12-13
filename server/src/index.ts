import { createApp } from './app.js';
import { aiLive, config } from './config.js';
import { usingSupabase } from './database/index.js';

createApp().listen(config.port, () => {
  console.log(`Fitness Buddy API on http://localhost:${config.port}`);
  console.log(`AI: ${aiLive() ? `IBM Granite (${config.ibm.modelId})` : 'DEMO MODE (add IBM credentials to .env)'}`);
  console.log(`Database: ${usingSupabase ? 'Supabase' : 'local file (server/.data/db.json)'}`);
});
