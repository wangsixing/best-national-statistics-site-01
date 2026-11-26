// NationLens — dossier builder.
//
// The finished site lives in app/ and its captures in screenshots/, both
// beside this file. This program stages copies of them in the output
// directory and asks the kit library to describe the staged copy as the
// dossier the scorer compares against:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// With no MAKEFUN_OUTPUT_DIR set it writes to /output. Node 22, standard
// library only; the only project code it pulls in is the kit library under
// vendor/.

import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where this file lives: app/ and screenshots/ sit beside it.
const projectRoot = dirname(fileURLToPath(import.meta.url));
const appDir = join(projectRoot, 'app');
const shotsDir = join(projectRoot, 'screenshots');

// The scorer's caps for this bounty: how much source text the dossier may
// hold, how many screenshots and how big each may be, and how big app/ may
// be in files and bytes.
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Copy a directory tree file by file, so the staged copy is exactly what
// sits beside this file (plain files and directories only — a link or a
// special file stops the build instead of being staged silently).
function stageTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let copied = 0;
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      copied += stageTree(src, dst);
    } else if (entry.isFile()) {
      copyFileSync(src, dst);
      copied++;
    } else {
      throw new Error(`refusing to stage ${src}: not a plain file or directory`);
    }
  }
  return copied;
}

function main(): void {
  if (!existsSync(appDir)) throw new Error(`no app/ beside main.ts (looked in ${appDir})`);
  if (!existsSync(shotsDir)) throw new Error(`no screenshots/ beside main.ts (looked in ${shotsDir})`);
  const shots = readdirSync(shotsDir).filter((n) => /\.(png|jpe?g)$/i.test(n));
  if (shots.length === 0) throw new Error('screenshots/ holds no PNG or JPEG capture');
  console.log(`staging ${shots.length} screenshot(s): ${shots.join(', ')}`);

  mkdirSync(outDir, { recursive: true });
  const appFiles = stageTree(appDir, join(outDir, 'app'));
  const shotFiles = stageTree(shotsDir, join(outDir, 'screenshots'));
  console.log(`staged ${appFiles} app file(s) and ${shotFiles} screenshot(s) into ${outDir}`);

  const dossier = Buffer.from(buildDossier(outDir, dossierCaps));
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  console.log(`wrote ${dossierPath} (${dossier.length.toLocaleString('en-US')} bytes)`);
}

try {
  main();
} catch (err) {
  console.error(`dossier build failed: ${(err as Error).message}`);
  process.exit(1);
}
