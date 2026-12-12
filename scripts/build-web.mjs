import { cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const gameFile = path.join(root, 'game', 'index.html');
const threeFile = path.join(root, 'node_modules', 'three', 'build', 'three.min.js');
const webDir = path.join(root, 'www');

if (!existsSync(gameFile)) throw new Error(`Game HTML not found: ${gameFile}`);
if (!existsSync(threeFile)) throw new Error('Three.js is missing. Run npm install first.');

await rm(webDir, { recursive: true, force: true });
await mkdir(path.join(webDir, 'vendor'), { recursive: true });
await cp(gameFile, path.join(webDir, 'index.html'));
await cp(threeFile, path.join(webDir, 'vendor', 'three.min.js'));

console.log('Web assets prepared in ./www. Three.js is bundled locally for offline startup.');
