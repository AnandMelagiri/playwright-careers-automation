import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { CareersPage } from './pages/careers.page.js';

async function saveHtml(page, debugDirectory, label) {
  await mkdir(debugDirectory, { recursive: true });
  await writeFile(path.join(debugDirectory, `${label}.html`), await page.content(), 'utf8');
}

/**
 * Extracts listings from the current page. Keeping this separate from browser
 * lifecycle management makes the behavior easy to test with a local fixture.
 */
export async function collectJobsFromPage(page, settings) {
  return new CareersPage(page, settings).extractJobs();
}

export async function collectJobs(settings, { headed = !settings.runtime.headless, debugDirectory }) {
  const launchOptions = { headless: !headed };
  const browserChannel = process.env.PLAYWRIGHT_CHANNEL?.trim();
  if (browserChannel) launchOptions.channel = browserChannel;

  const browser = await chromium.launch(launchOptions);
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  page.setDefaultTimeout(settings.runtime.navigationTimeoutMs);

  try {
    await page.goto(settings.targetUrl, { waitUntil: 'domcontentloaded' });
    await page.locator(settings.selectors.card).first().waitFor();
    return await collectJobsFromPage(page, settings);
  } catch (error) {
    await mkdir(debugDirectory, { recursive: true });
    await page.screenshot({ path: path.join(debugDirectory, 'failure.png'), fullPage: true });
    await saveHtml(page, debugDirectory, 'failure');
    throw new Error(`Collection failed: ${error.message}. Debug files were saved to ${debugDirectory}.`, { cause: error });
  } finally {
    await browser.close();
  }
}
