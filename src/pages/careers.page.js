function normalizeText(value) {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

async function optionalText(locator, selector) {
  if (!selector) return '';
  const element = locator.locator(selector).first();
  if ((await element.count()) === 0) return '';
  return normalizeText(await element.textContent());
}

async function optionalHref(locator, selector, baseUrl) {
  const element = locator.locator(selector).first();
  if ((await element.count()) === 0) return '';
  const href = await element.getAttribute('href');
  return href ? new URL(href, baseUrl).href : '';
}

function createJobKey(job) {
  return job.url || `${job.title.toLowerCase()}|${job.location.toLowerCase()}`;
}

/** Page Object for a configurable public careers listing page. */
export class CareersPage {
  constructor(page, settings) {
    this.page = page;
    this.settings = settings;
  }

  async open() {
    await this.page.goto(this.settings.targetUrl, { waitUntil: 'domcontentloaded' });
    await this.page.locator(this.settings.selectors.card).first().waitFor();
  }

  async extractJobs() {
    const { selectors } = this.settings;
    const cards = this.page.locator(selectors.card);
    const collectedAt = new Date().toISOString();
    const jobs = [];

    for (let index = 0; index < await cards.count(); index += 1) {
      const card = cards.nth(index);
      const title = await optionalText(card, selectors.title);
      if (!title) continue;

      jobs.push({
        title,
        location: await optionalText(card, selectors.location),
        postedDate: await optionalText(card, selectors.date),
        url: await optionalHref(card, selectors.link, this.settings.targetUrl),
        sourceUrl: this.settings.targetUrl,
        collectedAt,
      });
    }

    return [...new Map(jobs.map((job) => [createJobKey(job), job])).values()];
  }
}
