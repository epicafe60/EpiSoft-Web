/**
 * Usage: pnpm carry-over --from episoft --to episoft_sim [--dry-run] [--keep-emails]
 *
 * DATABASE_URL gives the server and the account (the owner of the schema); the two database names
 * replace its own. E-mails are switched off in the new database unless --keep-emails is given.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { runCarryOver } from '../carry-over/carry-over';
import { createDb, createPool, loadEnv, REPO_ROOT, requireEnv } from '../index';

loadEnv();
const { values: args } = parseArgs({
  args: process.argv.slice(2).filter((a) => a !== '--'),
  options: {
    from: { type: 'string' },
    to: { type: 'string' },
    'dry-run': { type: 'boolean', default: false },
    'keep-emails': { type: 'boolean', default: false },
  },
});
if (!args.from || !args.to) throw new Error('Indiquez --from <base en service> et --to <neuve>.');

const urlOf = (database: string) => {
  const url = new URL(requireEnv('DATABASE_URL'));
  url.pathname = `/${database}`;
  return url.toString();
};
// Labelled « legacy » like the import: these rows are explained by this operation (AUD-01).
const source = createPool(urlOf(args.from), 1, 'legacy');
const target = createPool(urlOf(args.to), 1, 'legacy');
try {
  const report = await runCarryOver(createDb(source), createDb(target), {
    emails: args['keep-emails'] ? 'keep' : 'off',
    dryRun: args['dry-run'],
  });
  const lines = [
    `Reprise de « ${args.from} » vers « ${args.to} »${args['dry-run'] ? ' (essai : rien écrit)' : ''}`,
    '',
    ...report.counts.map((c) => `${c.what} : ${c.carried}${c.note ? ` (${c.note})` : ''}`),
    '',
    `À lire (${report.warnings.length}) :`,
    ...report.warnings.map((w) => `- ${w}`),
    '',
    `Produits qui différent de la base en service, non recopiés (${report.products.length}) :`,
    ...report.products.map((p) => `- ${p.code} ${p.name} : ${p.difference}`),
  ];
  const dir = join(REPO_ROOT, 'exports');
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  const path = join(dir, `reprise-${stamp}${args['dry-run'] ? '-essai' : ''}.txt`);
  writeFileSync(path, `${lines.join('\n')}\n`, 'utf8');
  console.log(lines.slice(0, lines.length - report.products.length).join('\n'));
  console.log(`Rapport : ${path}`);
} finally {
  await source.end();
  await target.end();
}
