# Playwright Careers Automation

I built this project to practice putting together a maintainable Playwright framework. It reads job listings from a public careers page, filters the results, keeps track of jobs seen on previous runs, and writes CSV and Excel reports.

The site selectors are kept in `.env`, so the same code can be used with different careers pages. No company-specific selectors are stored in the source code. This project only reads public pages; it does not log in or submit applications.

Main parts of the project:

- Playwright with a Page Object for the careers page
- Node.js unit tests for configuration, filtering, history, and reports
- Browser tests using a local HTML fixture
- Screenshots and saved HTML when a collection fails
- GitHub Actions for running the checks on every push and pull request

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

## Setup

You need Node.js 22 or newer.

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
```

The browser tests do not need a real website or `.env` file. Run them first to check the installation:

```powershell
npm test                 # unit tests + Playwright browser tests
npm run test:unit        # fast Node.js tests only
npm run test:e2e         # Playwright tests only
npm run lint             # JavaScript syntax validation
```

If Playwright cannot start its bundled browser on your machine, you can use an installed Chrome browser:

```powershell
$env:PLAYWRIGHT_CHANNEL = "chrome"
npm run test:e2e
```

The same setting is used by the careers collector, so keep it set before running `npm start` on machines where bundled Chromium cannot launch.

To run the collector against a real careers page, edit `.env` and set the page URL and CSS selectors. For example:

```env
TARGET_URL=https://careers.example.com/jobs
JOB_CARD_SELECTOR=.job-card
JOB_TITLE_SELECTOR=.job-title
JOB_LOCATION_SELECTOR=.job-location
JOB_DATE_SELECTOR=.job-date
JOB_LINK_SELECTOR=a
KEYWORDS=automation,qa
LOCATIONS=india
```

Each careers site has different HTML, so there is no single CSS selector that works everywhere. Use the browser developer tools to inspect one complete job card and find the selectors for its title, location, date, and link. Only the values in `.env` need to change when you switch sites; the JavaScript framework stays the same. Only use pages you are allowed to automate, and prefer an official API when one is available.

Run the collector:

```powershell
npm start
npm run start:headed     # useful while discovering selectors
```

Reports are written to `output/`. The list of previously seen jobs is stored in `output/seen-jobs.json`. If collection fails, a screenshot and the captured page HTML are saved under `output/debug/<run-id>/`.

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
| `PLAYWRIGHT_CHANNEL` | No | `chrome` | Installed browser channel when bundled Chromium cannot launch |

## GitHub Actions

The workflow in `.github/workflows/ci.yml` runs on pushes to `main` or `master` and on pull requests. It:

1. Node.js 22 setup and dependency installation
2. Playwright Chromium installation
3. JavaScript syntax checks
4. Unit and browser test suites
5. Uploads the Playwright HTML report when the run finishes
