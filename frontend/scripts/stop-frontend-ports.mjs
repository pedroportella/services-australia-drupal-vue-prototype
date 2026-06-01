import { execFile } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const defaultPorts = ['5173', '5174'];
const ports = process.argv.slice(2).length ? process.argv.slice(2) : defaultPorts;
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const processes = new Map();

for (const port of ports) {
  let pids = await findPidsForPort(port);

  if (await hasDockerPortProxy(pids)) {
    await stopDockerFrontendService(port);
    pids = await findPidsForPort(port);
  }

  for (const pid of pids) {
    if (await isDockerProcess(pid)) {
      console.warn(`Port ${port} is still owned by Docker process ${pid}; leaving it running.`);
      continue;
    }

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

async function hasDockerPortProxy(pids) {
  for (const pid of pids) {
    if (await isDockerProcess(pid)) {
      return true;
    }
  }

  return false;
}

async function isDockerProcess(pid) {
  try {
    const { stdout } = await execFileAsync('ps', ['-p', pid, '-o', 'comm=']);

    return stdout.toLowerCase().includes('docker');
  } catch (error) {
    if (error && error.code === 1) {
      return false;
    }

    throw error;
  }
}

async function stopDockerFrontendService(port) {
  try {
    await execFileAsync('docker', ['compose', 'stop', 'frontend'], { cwd: repoRoot });
    console.log(`Stopped Docker frontend service publishing port ${port}.`);
  } catch (error) {
    console.warn(`Could not stop Docker frontend service for port ${port}.`);
  }
}
