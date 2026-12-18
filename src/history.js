import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

function keyFor(job) {
  return job.url || `${job.title.toLowerCase()}|${job.location.toLowerCase()}`;
}

export async function loadHistory(historyPath) {
  try {
    const saved = JSON.parse(await readFile(historyPath, 'utf8'));
    return Array.isArray(saved.jobs) ? saved.jobs : [];
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw new Error(`Unable to read history: ${error.message}`, { cause: error });
  }
}

export function identifyNewJobs(currentJobs, history) {
  const known = new Set(history.map(keyFor));
  return currentJobs.filter((job) => !known.has(keyFor(job)));
}

export async function saveHistory(historyPath, jobs) {
  await mkdir(path.dirname(historyPath), { recursive: true });
  await writeFile(historyPath, JSON.stringify({ jobs, updatedAt: new Date().toISOString() }, null, 2), 'utf8');
}

