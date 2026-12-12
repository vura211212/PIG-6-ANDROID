import { existsSync } from 'node:fs';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const androidDir = path.join(root, 'android');
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function run(command, args) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${command} ${args.join(' ')}`);
  }
}

if (!existsSync(path.join(root, 'www', 'index.html'))) {
  throw new Error('Web assets are missing. Run npm run build:web first.');
}

if (!existsSync(manifestPath)) {
  console.log('Creating the native Android project with Capacitor...');
  run(npx, ['cap', 'add', 'android']);
}

run(npx, ['cap', 'sync', 'android']);

let manifest = await readFile(manifestPath, 'utf8');
if (!manifest.includes('android:screenOrientation="landscape"')) {
  manifest = manifest.replace(/<activity\b([^>]*)>/, (full, attrs) => {
    const cleanAttrs = attrs.replace(/\s+android:screenOrientation="[^"]*"/g, '');
    return `<activity${cleanAttrs} android:screenOrientation="landscape">`;
  });
  await writeFile(manifestPath, manifest, 'utf8');
}

const config = JSON.parse(await readFile(path.join(root, 'capacitor.config.json'), 'utf8'));
const javaDir = path.join(androidDir, 'app', 'src', 'main', 'java', ...config.appId.split('.'));
await mkdir(javaDir, { recursive: true });
const mainActivity = `package ${config.appId};

import android.os.Bundle;
import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        hideSystemUi();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    private void hideSystemUi() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }
}
`;
await writeFile(path.join(javaDir, 'MainActivity.java'), mainActivity, 'utf8');
console.log('Android project prepared: landscape orientation and immersive fullscreen enabled.');
