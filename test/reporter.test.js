import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { matchesFilters, writeReports } from '../src/reporter.js';

const job = { title: 'Junior JavaScript Developer', location: 'Bengaluru, India' };

test('matches a configured keyword and location', () => {
  assert.equal(matchesFilters(job, { keywords: ['javascript'], locations: ['india'] }), true);
});

test('excludes jobs that do not match a configured keyword', () => {
  assert.equal(matchesFilters(job, { keywords: ['data analyst'], locations: [] }), false);
});

test('writes a CSV and Excel report with the expected listing', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'careers-report-'));

  try {
    const reports = await writeReports([{ ...job, status: 'New', postedDate: '2026-08-20', url: 'https://example.test/job' }], directory);
    const csv = await readFile(reports.csvPath, 'utf8');

    assert.match(csv, /"Status","Job Title"/);
    assert.match(csv, /"New","Junior JavaScript Developer"/);
    assert.ok((await stat(reports.xlsxPath)).size > 0);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
