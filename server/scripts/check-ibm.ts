import { config, aiLive } from '../src/config.js';
import { complete, iamToken } from '../src/services/granite.js';

if (!aiLive()) {
  console.log('Set IBM_CLOUD_API_KEY and WATSONX_PROJECT_ID in .env first.');
  process.exit(1);
}
try {
  await iamToken();
  console.log('API key accepted.');
  const res = await fetch(`${config.ibm.url}/ml/v1/foundation_model_specs?version=2024-05-31&filters=function_text_chat&limit=100`);
  const data: any = await res.json();
  const granite = (data.resources ?? []).map((m: any) => m.model_id).filter((id: string) => id.includes('granite'));
  console.log('Granite chat models in this region:', granite.join(', ') || 'none listed');
  console.log(`Testing ${config.ibm.modelId} ...`);
  console.log('Reply:', await complete([{ role: 'user', content: 'Say hello in five words.' }], 40));
  console.log('IBM Granite is connected.');
} catch (err: any) {
  console.error('Failed:', err.message);
  process.exit(1);
}
