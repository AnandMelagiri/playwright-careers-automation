import path from 'node:path';
import { collectJobs } from './scraper.js';
import { loadSettings } from './config.js';
import { identifyNewJobs, loadHistory, saveHistory } from './history.js';
import { matchesFilters, writeReports } from './reporter.js';

async function main() {
  const settings = loadSettings();
  const headed = process.argv.includes('--headed') || !settings.runtime.headless;
  const outputDirectory = path.resolve(settings.runtime.outputDirectory);
  const historyPath = path.join(outputDirectory, 'seen-jobs.json');
  const runId = new Date().toISOString().replaceAll(/[:.]/g, '-');

  console.log(`Collecting jobs from ${settings.targetUrl}`);
  const jobs = await collectJobs(settings, { headed, debugDirectory: path.join(outputDirectory, 'debug', runId) });
  const matchingJobs = jobs.filter((job) => matchesFilters(job, settings.filters));
  const history = await loadHistory(historyPath);
  const newJobs = identifyNewJobs(matchingJobs, history).map((job) => ({ ...job, status: 'New' }));
  const reportJobs = matchingJobs.map((job) => ({ ...job, status: newJobs.some((newJob) => newJob.url === job.url && newJob.title === job.title) ? 'New' : 'Previously seen' }));
  const reports = await writeReports(reportJobs, outputDirectory);
  await saveHistory(historyPath, matchingJobs);

  console.log(`Collected: ${jobs.length}`);
  console.log(`Matching filters: ${matchingJobs.length}`);
  console.log(`New jobs: ${newJobs.length}`);
  console.log(`CSV report: ${reports.csvPath}`);
  console.log(`Excel report: ${reports.xlsxPath}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

