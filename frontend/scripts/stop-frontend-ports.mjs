import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const defaultPorts = ['5173', '5174'];
const ports = process.argv.slice(2).length ? process.argv.slice(2) : defaultPorts;

const processes = new Map();

for (const port of ports) {
  const pids = await findPidsForPort(port);

  for (const pid of pids) {
    processes.set(pid, port);
  }
}

if (!processes.size) {
  console.log(`No frontend dev server processes found on ports ${ports.join(', ')}.`);
  process.exit(0);
}

for (const [pid, port] of processes.entries()) {
  try {
    process.kill(Number(pid), 'SIGTERM');
    console.log(`Stopped frontend dev server process ${pid} on port ${port}.`);
  } catch (error) {
    if (error && error.code === 'ESRCH') {
      continue;
    }

    throw error;
  }
}

async function findPidsForPort(port) {
  try {
    const { stdout } = await execFileAsync('lsof', ['-ti', `:${port}`]);
    return stdout
      .split(/\s+/)
      .map((value) => value.trim())
      .filter(Boolean);
  } catch (error) {
    if (error && error.code === 1) {
      return [];
    }

    throw error;
  }
}

