import 'dotenv/config';

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required. Copy .env.example to .env and configure it.`);
  }
  return value;
}

function commaSeparated(name) {
  return (process.env[name] ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

function integer(name, fallback) {
  const value = process.env[name]?.trim();
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return parsed;
}

function boolean(name, fallback) {
  const value = process.env[name]?.trim().toLowerCase();
  if (!value) return fallback;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new Error(`${name} must be true or false.`);
}

export function loadSettings() {
  const targetUrl = required('TARGET_URL');
  try {
    new URL(targetUrl);
  } catch {
    throw new Error('TARGET_URL must be a complete URL, such as https://careers.example.com');
  }

  return {
    targetUrl,
    selectors: {
      card: required('JOB_CARD_SELECTOR'),
      title: required('JOB_TITLE_SELECTOR'),
      location: process.env.JOB_LOCATION_SELECTOR?.trim() ?? '',
      date: process.env.JOB_DATE_SELECTOR?.trim() ?? '',
      link: process.env.JOB_LINK_SELECTOR?.trim() || 'a',
    },
    filters: {
      keywords: commaSeparated('KEYWORDS'),
      locations: commaSeparated('LOCATIONS'),
    },
    runtime: {
      headless: boolean('HEADLESS', true),
      navigationTimeoutMs: integer('NAVIGATION_TIMEOUT_MS', 20_000),
      outputDirectory: process.env.OUTPUT_DIR?.trim() || 'output',
      browserChannel: process.env.PLAYWRIGHT_CHANNEL?.trim() || '',
    },
  };
}
