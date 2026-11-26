// Dompet Keluarga: the hand-in program.
//
// The site itself is the static bundle under app/ (open app/index.html in a
// browser, on a desktop or a phone). This program hands it in the way the
// bounty asks: copy app/ and screenshots/ into the output directory and
// write dossier.json there with the kit's own builder, so the sealed
// scorer can rebuild the identical dossier from the identical files.
//
// Run locally the same way the grader runs it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps below mirror the scorer's own limits: at most 4 screenshots of
// 256 KiB, at most 993 entries and 16 MiB under app/, and the dossier text
// capped at 160 KiB.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, 'app'), join(outputDir, 'app'), { recursive: true });

  const shotsOut = join(outputDir, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  const shotsIn = join(repoDir, 'screenshots');
  if (existsSync(shotsIn)) {
    cpSync(shotsIn, shotsOut, { recursive: true });
  } else {
    // A site with no screenshots cannot be judged fairly; say so loudly
    // instead of handing in an empty folder.
    throw new Error('screenshots/ is missing: take the screenshots first');
  }

  const dossier = buildDossier(outputDir, DOSSIER_LIMITS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`handed in: app + screenshots + dossier.json (${dossier.length} bytes) -> ${outputDir}`);
}

handIn();
