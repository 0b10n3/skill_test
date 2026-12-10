#!/usr/bin/env node
// Lint de composição de patterns (Épico 15; reescrito no Épico 48 para DESIGN.md v5.0 §6,
// "um pattern por tela"): nenhum arquivo pode usar mais de um dos três patterns do sistema —
// #01 Fronteira, #02 Constelação viva, #03 Eco do S — por qualquer porta de entrada:
// ThemedPattern (kind), componente do DS ou a geometria pura (@syntaxis/antd-theme/patterns).
// Varre também arquivos ainda não commitados (a peça nova é a que mais precisa do gate).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SCAN_DIRS = ['app', 'components'];
const PATTERNS = {
  fronteira: /kind="fronteira"|SyntaxisPatternFrontier|buildFrontier/,
  constelacao: /kind="constelacao"|SyntaxisPatternConstellation|buildConstellation/,
  eco: /kind="eco"|SyntaxisPatternSymbolEcho/,
};
// O próprio despachante referencia os três.
const EXCLUDED_FILES = ['components/brand/ThemedPattern.tsx'];

const files = execSync(
  `git ls-files --cached --others --exclude-standard -- ${SCAN_DIRS.join(' ')}`,
  { cwd: rootDir, encoding: 'utf-8' },
)
  .split('\n')
  .filter((file) => /\.tsx?$/.test(file) && !EXCLUDED_FILES.includes(file));

const violations = [];
for (const file of files) {
  const source = readFileSync(path.join(rootDir, file), 'utf-8');
  const used = Object.keys(PATTERNS).filter((name) => PATTERNS[name].test(source));
  if (used.length > 1) violations.push(`  ${file}: ${used.join(', ')}`);
}

if (violations.length > 0) {
  console.error('✗ lint-one-pattern-per-file: mais de um pattern na mesma peça:\n');
  console.error(violations.join('\n'));
  console.error('\nDESIGN.md v5.0 §6 — "um pattern por tela".');
  process.exit(1);
}
console.log(
  `✓ lint-one-pattern-per-file: ${files.length} arquivo(s), nenhum combina dois patterns.`,
);
