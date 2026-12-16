import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function startService(name, folder, args) {
  const cwd = path.join(rootDir, folder);
  const isWin = process.platform === 'win32';
  const child = isWin
    ? spawn('cmd.exe', ['/c', 'npm.cmd', ...args], { cwd, stdio: 'inherit' })
    : spawn('npm', args, { cwd, stdio: 'inherit' });

  child.on('exit', (code) => {
    if (code && code !== 0) {
      console.error(`[${name}] exited with code ${code}`);
    }
  });

  return child;
}

const serverProc = startService('server', 'server', ['run', 'dev']);
const clientProc = startService('client', 'client', ['run', 'dev']);

function shutdown() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
