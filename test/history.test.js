import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { identifyNewJobs, loadHistory, saveHistory } from '../src/history.js';

test('identifies unseen jobs by URL', () => {
  const current = [{ title: 'QA Engineer', location: 'Remote', url: 'https://example.test/qa' }];
  const history = [{ title: 'Old title', location: 'Remote', url: 'https://example.test/qa' }];

  assert.deepEqual(identifyNewJobs(current, history), []);
});

test('persists and reloads job history', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'careers-automation-'));
  const historyPath = path.join(directory, 'seen-jobs.json');
  const jobs = [{ title: 'QA Engineer', location: 'Remote', url: 'https://example.test/qa' }];

  try {
    await saveHistory(historyPath, jobs);
    assert.deepEqual(await loadHistory(historyPath), jobs);
    assert.match(await readFile(historyPath, 'utf8'), /updatedAt/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
