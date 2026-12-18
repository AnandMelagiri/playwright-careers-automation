import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSettings } from '../src/config.js';

const original = { ...process.env };

test.after(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in original)) delete process.env[key];
  }
  Object.assign(process.env, original);
});

test('loads selectors, filters, and runtime settings', () => {
  Object.assign(process.env, {
    TARGET_URL: 'https://www.accenture.com/in-en/careers/jobsearch',
    JOB_CARD_SELECTOR: '.card',
    JOB_TITLE_SELECTOR: '.title',
    JOB_LOCATION_SELECTOR: '.location',
    JOB_DATE_SELECTOR: '.date',
    JOB_LINK_SELECTOR: 'a',
    KEYWORDS: 'automation, qa',
    LOCATIONS: 'India',
    HEADLESS: 'false',
    NAVIGATION_TIMEOUT_MS: '15000',
    OUTPUT_DIR: 'artifacts',
  });

  const settings = loadSettings();

  assert.equal(settings.runtime.headless, false);
  assert.equal(settings.runtime.navigationTimeoutMs, 15000);
  assert.deepEqual(settings.filters, { keywords: ['automation', 'qa'], locations: ['india'] });
  assert.equal(settings.runtime.outputDirectory, 'artifacts');
});
