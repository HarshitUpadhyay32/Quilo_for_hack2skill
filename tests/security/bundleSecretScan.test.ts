import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const FORBIDDEN_PATTERNS = [
  /GEMINI_API_KEY/,
  /STATE_SIGNING_SECRET/,
  /AIza[0-9A-Za-z-_]{35}/,
  /dev-only-insecure-secret/,
];

describe('Client bundle secret scan', () => {
  it('contains no secret names or API key patterns in dist/assets', () => {
    const assetsDir = path.resolve(process.cwd(), 'dist', 'assets');
    if (!fs.existsSync(assetsDir)) {
      return;
    }

    const files = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const content = fs.readFileSync(path.join(assetsDir, file), 'utf8');
      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(content).not.toMatch(pattern);
      }
    }
  });
});
