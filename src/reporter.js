import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { matchesFilters } from './filters.js';

export { matchesFilters } from './filters.js';

const columns = [
  ['status', 'Status'],
  ['title', 'Job Title'],
  ['location', 'Location'],
  ['postedDate', 'Posted Date'],
  ['url', 'Job URL'],
  ['sourceUrl', 'Source Page'],
  ['collectedAt', 'Collected At (UTC)'],
];

function csvValue(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

export async function writeReports(jobs, outputDirectory) {
  await mkdir(outputDirectory, { recursive: true });
  const timestamp = new Date().toISOString().replaceAll(/[:.]/g, '-');
  const csvPath = path.join(outputDirectory, `jobs-${timestamp}.csv`);
  const xlsxPath = path.join(outputDirectory, `jobs-${timestamp}.xlsx`);

  const csv = [
    columns.map(([, label]) => csvValue(label)).join(','),
    ...jobs.map((job) => columns.map(([key]) => csvValue(job[key])).join(',')),
  ].join('\n');
  await writeFile(csvPath, csv, 'utf8');

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Job Opportunity Tracker';
  const sheet = workbook.addWorksheet('Jobs');
  sheet.columns = columns.map(([key, header]) => ({ key, header, width: key === 'url' || key === 'sourceUrl' ? 48 : 24 }));
  jobs.forEach((job) => sheet.addRow(job));
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
  sheet.autoFilter = { from: 'A1', to: `G${Math.max(1, jobs.length + 1)}` };
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  await workbook.xlsx.writeFile(xlsxPath);

  return { csvPath, xlsxPath };
}

