# Playwright Careers Automation

Portfolio-ready browser automation framework built with Node.js and Playwright. It collects public careers listings, applies configurable filters, detects newly seen roles, and creates CSV and Excel reports.

The project demonstrates the practices expected from an automation engineer with around three years of experience:

- Page Object Model for browser interaction
- Data-driven selectors and filters through environment configuration
- Deterministic unit and end-to-end tests
- Duplicate detection and persisted testable state
- Failure screenshots and HTML debug artifacts
- CI execution with Playwright browser installation and report artifacts
- Readable test design with positive and edge-case coverage

## Architecture

```text
src/main.js
  ├── config.js              environment validation
  ├── pages/careers.page.js  Page Object Model and listing extraction
  ├── scraper.js             browser lifecycle and failure artifacts
  ├── filters.js             keyword/location business rules
  ├── history.js             persisted new-listing detection
  └── reporter.js            CSV and Excel report generation

test/
  ├── e2e/careers.spec.js    Playwright browser tests using a local fixture
  ├── fixtures/              deterministic HTML test data
  └── *.test.js              unit tests for config, filtering, history, and reports
```

## Quick start

Requirements: Node.js 22+.

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
```

Configure `.env` with a public careers page and its selectors. Only automate pages you are authorized to access and whose terms permit this use. Prefer an official API when one is available.

Run the checks:

```powershell
npm test                 # unit tests + Playwright browser tests
npm run test:unit        # fast Node.js tests only
npm run test:e2e         # Playwright tests only
npm run lint             # JavaScript syntax validation
```

If a local machine has a managed Playwright browser policy, an installed Chrome or Edge channel can be selected without changing the tests:

```powershell
$env:PLAYWRIGHT_CHANNEL = "chrome"
npm run test:e2e
```

Run the collector after setting the target selectors:

```powershell
npm start
npm run start:headed     # useful while discovering selectors
```

Reports are written to `output/`. If collection fails, the run stores a screenshot and the captured page HTML under `output/debug/<run-id>/`.

## Configuration

| Variable | Required | Example | Purpose |
| --- | --- | --- | --- |
| `TARGET_URL` | Yes | `https://careers.example.com/jobs` | Public listing page |
| `JOB_CARD_SELECTOR` | Yes | `.job-card` | One complete listing card |
| `JOB_TITLE_SELECTOR` | Yes | `.job-title` | Title within a card |
| `JOB_LOCATION_SELECTOR` | No | `.job-location` | Location within a card |
| `JOB_DATE_SELECTOR` | No | `time` | Posting date within a card |
| `JOB_LINK_SELECTOR` | No | `a` | Details link within a card |
| `KEYWORDS` | No | `automation,qa` | Comma-separated title/location filters |
| `LOCATIONS` | No | `india,remote` | Comma-separated location filters |
| `HEADLESS` | No | `true` | Headless browser mode |
| `NAVIGATION_TIMEOUT_MS` | No | `20000` | Positive timeout in milliseconds |
| `OUTPUT_DIR` | No | `output` | Report and history directory |

## GitHub Actions

Every push to `main`/`master` and every pull request runs:

1. Node.js 22 setup and dependency installation
2. Playwright Chromium installation
3. JavaScript syntax checks
4. Unit and browser test suites
5. Playwright HTML report upload, including failure traces when available

## Portfolio talking points

This project is intentionally small enough to understand but shows practical automation ownership: isolating browser lifecycle from page behavior, validating configuration early, keeping tests deterministic, preserving useful failure evidence, and making the same suite runnable locally and in CI.
