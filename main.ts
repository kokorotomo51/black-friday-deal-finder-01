// Deal Lantern's hand-in: copies the static site (app/) and its screenshots
// into the grader's output directory, then writes the dossier the judge
// reads, using the kit's vendored library exactly as shipped. Runs the same
// way in the grader and locally: set MAKEFUN_OUTPUT_DIR to aim it at a
// local folder instead of /output.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function handIn() {
  mkdirSync(outDir, { recursive: true });

  const appSource = join(repoRoot, "app");
  const appTarget = join(outDir, "app");
  cpSync(appSource, appTarget, { recursive: true });

  const shotsSource = join(repoRoot, "screenshots");
  const shotsTarget = join(outDir, "screenshots");
  mkdirSync(shotsTarget, { recursive: true });
  if (existsSync(shotsSource)) {
    const shots = readdirSync(shotsSource).filter((name) => !name.startsWith("."));
    for (const name of shots) {
      cpSync(join(shotsSource, name), join(shotsTarget, name));
    }
  }

  const dossier = buildDossier(outDir, dossierCaps);
  writeFileSync(join(outDir, "dossier.json"), dossier);
}

handIn();
