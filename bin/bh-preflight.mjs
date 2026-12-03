#!/usr/bin/env node
// BlitzHash: one link as the last line in an interactive terminal. Written to stderr, so
// stdout (reports, --json, --md, files) is unchanged. Off when stderr is not a TTY, with
// --json/--quiet/--version, or with BLITZHASH_NO_FOOTER=1.
process.on('exit', () => {
  const args = process.argv.slice(2);
  const off = ['--json', '--quiet', '-q', '--silent', '--version', '-V'];
  if (!process.stderr.isTTY || process.env.BLITZHASH_NO_FOOTER || args.some((a) => off.includes(a))) return;
  process.stderr.write('\nWant a person to read your results? 15-minute launch review: https://blitzhash.com/check?utm_source=github&utm_medium=readme&utm_campaign=blitzhash-senior-engineer-skills\n');
});
// bh-preflight: read-only, offline launch-readiness scan of a local project folder.
import { resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { realpathSync } from 'node:fs';
import { scanProject, formatReport } from '../lib/preflight.mjs';
import { runDemo } from '../examples/demo.mjs';

const HELP = `bh-preflight: read-only launch-readiness scan of a local project (BlitzHash Senior Engineer Skills)

Usage: bh-preflight [dir] [--json] [--fail-under N] [--no-color]
       bh-preflight --demo

  dir            Project folder to scan (default: current folder)
  --json         Print machine-readable JSON
  --fail-under N Exit 1 if the score is below N (for CI)
  --no-color     Plain output
  --demo         Scan a built-in fake app (temp folder, fake keys) to see the report

Checks: hardcoded secrets, secrets behind NEXT_PUBLIC_/VITE_ prefixes, .env in git,
security headers, rate limits, auth on API routes, Stripe webhook signatures, CORS,
error monitoring, backup/restore runbook, build hygiene.
It only reads files. It never writes, never uses the network, and redacts any secret it finds.`;

export async function main(argv, io = { out: console.log, isTTY: process.stdout.isTTY }) {
  const args = [...argv];
  if (args.includes('-h') || args.includes('--help')) { io.out(HELP); return 0; }
  const json = args.includes('--json');
  const noColor = args.includes('--no-color') || !!process.env.NO_COLOR;
  if (args.includes('--demo')) { runDemo(io.out, io.isTTY && !noColor); return 0; }
  let failUnder = null;
  const fu = args.indexOf('--fail-under');
  if (fu >= 0) { failUnder = Number(args[fu + 1]); args.splice(fu, 2); if (Number.isNaN(failUnder)) throw new Error('--fail-under needs a number'); }
  const pos = args.filter((a) => !a.startsWith('--'));
  const dir = resolve(pos[0] || '.');
  const r = scanProject(dir);
  if (json) io.out(JSON.stringify(r, null, 2));
  else io.out(formatReport(r, { color: io.isTTY && !noColor, name: basename(dir) }));
  if (failUnder != null && r.score < failUnder) return 1;
  return 0;
}

// npx/npm run the bin through a symlink (node_modules/.bin), so compare real paths.
const isEntry = (() => {
  try { return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href; } catch { return false; }
})();
if (isEntry) {
  main(process.argv.slice(2)).then((code) => process.exit(code), (e) => { console.error(`bh-preflight: ${e.message}`); process.exit(2); });
}
