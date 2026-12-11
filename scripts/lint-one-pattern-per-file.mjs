#!/usr/bin/env node
// Lint de composição de patterns (Épico 15; reescrito no Épico 48 para DESIGN.md v5.0 §6,
// Patterns v2 de 11/12/2026, "um pattern por bloco"): nenhum arquivo pode usar os dois patterns
// do sistema — #04 Arranjo e #02 Do sinal ao sistema — por qualquer porta de entrada:
// componente do DS, camada SVG ou a geometria pura (@syntaxis/antd-theme/patterns).
// Varre também arquivos ainda não commitados (a peça nova é a que mais precisa do gate).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const SCAN_DIRS = ['app', 'components'];
const PATTERNS = {
  arranjo: /kind="arranjo"|SyntaxisPatternArranjo|SyntaxisArranjoLayer|buildArrangement/,
  sinal: /kind="sinal"|SyntaxisPatternSinal|SyntaxisSinalLayer|buildSignalField|buildDotChart/,
};
// A porta de entrada (BrandPattern) conhece os dois por definição; quem a usa declara `kind`.
const GATEWAY = 'components/brand/BrandPattern.tsx';

const files = execSync(
  `git ls-files --cached --others --exclude-standard -- ${SCAN_DIRS.join(' ')}`,
  { cwd: rootDir, encoding: 'utf-8' },
)
  .split('\n')
  .filter((file) => /\.tsx?$/.test(file) && file !== GATEWAY);

const violations = [];
for (const file of files) {
  const source = readFileSync(path.join(rootDir, file), 'utf-8');
  const used = Object.keys(PATTERNS).filter((name) => PATTERNS[name].test(source));
  if (used.length > 1) violations.push(`  ${file}: ${used.join(', ')}`);
}

if (violations.length > 0) {
  console.error('✗ lint-one-pattern-per-file: mais de um pattern na mesma peça:\n');
  console.error(violations.join('\n'));
  console.error('\nDESIGN.md v5.0 §6 — "um pattern por bloco, nunca os dois na mesma dobra".');
  process.exit(1);
}
console.log(
  `✓ lint-one-pattern-per-file: ${files.length} arquivo(s), nenhum combina dois patterns.`,
);
