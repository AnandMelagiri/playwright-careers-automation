import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { collectJobsFromPage } from '../../src/scraper.js';

const fixtureHtml = await readFile(new URL('../fixtures/careers.html', import.meta.url), 'utf8');
const settings = {
  targetUrl: 'https://example.test/careers',
  selectors: {
    card: '.job-card',
    title: '.job-title',
    location: '.job-location',
    date: '.job-date',
    link: '.job-link',
  },
};

test.describe('careers listing extraction', () => {
  test('extracts normalized listing data and removes duplicates', async ({ page }) => {
    await page.setContent(fixtureHtml);

    const jobs = await collectJobsFromPage(page, settings);

    expect(jobs).toHaveLength(2);
    expect(jobs[0]).toMatchObject({
      title: 'Senior Automation Engineer',
      location: 'Bengaluru, India',
      postedDate: '2026-08-20',
      url: 'https://example.test/jobs/automation-engineer',
      sourceUrl: 'https://example.test/careers',
    });
  });

  test('supports cards with optional fields missing', async ({ page }) => {
    await page.setContent('<article class="job-card"><h2 class="job-title">QA Engineer</h2></article>');

    const jobs = await collectJobsFromPage(page, settings);

    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({ title: 'QA Engineer', location: '', postedDate: '', url: '' });
  });
});
