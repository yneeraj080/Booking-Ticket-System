/**
 * Runs the backend and frontend test suites with coverage and writes the results
 * to docs/TEST_REPORT.md.   Usage: npm run test:report   (Postgres must be running)
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const stripAnsi = (text) => text.replace(/\x1b\[[0-9;]*m/g, '');

// Keep machine-specific absolute paths (and the user name inside them) out of the committed report.
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rootPatterns = [root, root.replaceAll('\\', '/')].map((path) => new RegExp(escapeRegExp(path), 'gi'));
const relativisePaths = (text) => rootPatterns.reduce((out, pattern) => out.replace(pattern, '.'), text);

function runSuite(workspace) {
  const result = spawnSync('npx vitest run --coverage --reporter=verbose --coverage.reporter=text', {
    cwd: join(root, workspace),
    encoding: 'utf8',
    shell: true,
    env: { ...process.env, FORCE_COLOR: '0' },
  });
  const output = relativisePaths(stripAnsi(`${result.stdout}\n${result.stderr}`))
    .split('\n')
    .filter((line) => !/^\s*(Environment variables|Prisma schema|Datasource|\d+ migrations? found|No pending migrations)/.test(line))
    .join('\n')
    .trim();
  return { output, passed: result.status === 0 };
}

const suites = [
  ['Backend (Express + PostgreSQL, Vitest + Supertest)', 'backend'],
  ['Frontend (React, Vitest + Testing Library)', 'frontend'],
];

let report = `# Test report\n\nGenerated ${new Date().toISOString()} with \`npm run test:report\`.\n`;
let allPassed = true;

for (const [title, workspace] of suites) {
  console.log(`Running ${workspace} tests...`);
  const { output, passed } = runSuite(workspace);
  allPassed &&= passed;
  report += `\n## ${title}\n\nResult: **${passed ? 'PASSED' : 'FAILED'}**\n\n\`\`\`text\n${output}\n\`\`\`\n`;
}

mkdirSync(join(root, 'docs'), { recursive: true });
writeFileSync(join(root, 'docs', 'TEST_REPORT.md'), report);
console.log(`Wrote docs/TEST_REPORT.md (${allPassed ? 'all suites passed' : 'FAILURES'})`);
process.exitCode = allPassed ? 0 : 1;
