const { chmodSync, existsSync } = require('node:fs');
const { dirname, join } = require('node:path');

if (process.platform === 'darwin') {
  // node-pty 1.1.0's macOS prebuild ships its helper without execute bits.
  const root = dirname(require.resolve('node-pty/package.json'));
  const helper = join(root, 'prebuilds', `darwin-${process.arch}`, 'spawn-helper');
  if (existsSync(helper)) chmodSync(helper, 0o755);
}
