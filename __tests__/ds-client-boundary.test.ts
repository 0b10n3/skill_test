import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Épico 48: o @syntaxis/antd-theme é um barrel. Um Server Component que importa dele registra
// todos os componentes client do DS (ECharts incluso) no bundle da página — a landing foi de
// ~300 kB para ~1 MB de First Load JS. Quem importa o barrel precisa ser 'use client'.
describe('fronteira client do design system', () => {
  it("todo arquivo que importa '@syntaxis/antd-theme' começa com 'use client'", () => {
    const root = path.resolve(__dirname, '..');
    const files = execSync('git ls-files --cached --others --exclude-standard -- app components', {
      cwd: root,
      encoding: 'utf-8',
    })
      .split('\n')
      .filter((file) => file.endsWith('.tsx'));
    const offenders = files.filter((file) => {
      const source = readFileSync(path.join(root, file), 'utf-8');
      return source.includes("from '@syntaxis/antd-theme'") && !source.startsWith("'use client'");
    });
    expect(offenders).toEqual([]);
  });
});
