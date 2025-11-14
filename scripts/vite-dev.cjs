// Polyfill for crypto.hash if not available, then start Vite
const path = require('path');
const crypto = require('node:crypto');
if (typeof crypto.hash !== 'function') {
  const native = require('crypto');
  // Create a sync hash function compatible with Vite's usage
  crypto.hash = function (algorithm, data, encoding) {
    return native.createHash(algorithm).update(data).digest(encoding);
  };
}
// Resolve local vite binary in node_modules/.bin and execute it so the local
// installed CLI is used. This avoids requiring internal vite paths that
// aren't exported in newer vite package.json "exports".
try {
  const spawn = require('child_process').spawn;
  const viteBin = process.platform === 'win32' 
    ? path.resolve(__dirname, '..', 'node_modules', '.bin', 'vite.cmd')
    : path.resolve(__dirname, '..', 'node_modules', '.bin', 'vite');
  const cp = spawn(viteBin, process.argv.slice(2), {
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32'
  });
  cp.on('exit', (code) => process.exit(code));
  cp.on('error', (err) => {
    console.error('Failed to spawn Vite process:', err);
    process.exit(1);
  });
} catch (err) {
  console.error('Failed to start Vite via wrapper script:', err);
  process.exit(1);
}
