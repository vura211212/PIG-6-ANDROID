import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const required = [
  'package.json',
  'capacitor.config.json',
  'game/index.html',
  'scripts/build-web.mjs',
  'scripts/prepare-android.mjs'
];

for (const item of required) {
  try {
    await access(path.join(root, item));
  } catch {
    throw new Error(`Required project file is missing: ${item}`);
  }
}

const html = await readFile(path.join(root, 'game/index.html'), 'utf8');
if (!html.includes('./vendor/three.min.js')) {
  throw new Error('The game must load Three.js from ./vendor/three.min.js for offline APK use.');
}
if (!html.includes('touchUI')) {
  throw new Error('Mobile touch controls were not found in game/index.html.');
}

const config = JSON.parse(await readFile(path.join(root, 'capacitor.config.json'), 'utf8'));
if (!config.appId || !config.appName || config.webDir !== 'www') {
  throw new Error('capacitor.config.json is missing appId, appName, or webDir.');
}

console.log('Project check passed: game, local Three.js loader, touch controls, and Capacitor config are present.');
