// Proves scripts/check-forms.mjs can fail: a form that posts anywhere but this site's own
// form host is refused, even when that host resolves (Curiosity-Corp/ignite-curiosity#20).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = [
  'register.html', 'contact.html', 'js/custom.register.validate.js',
  'js/jquery.validate.js', 'js/custom.contact.validate.js',
];
const OWN = 'action="https://forms.ignitecuriosity.org/api/form"';

// Runs the check on a copy of the two pages, with `page`'s form action replaced.
function check(page, action) {
  const dir = mkdtempSync(join(tmpdir(), 'check-forms-'));
  try {
    for (const file of FILES) cpSync(join(ROOT, file), join(dir, file));
    if (page) {
      const src = readFileSync(join(dir, page), 'utf8');
      assert.ok(src.includes(OWN), `${page} does not contain ${OWN}`);
      writeFileSync(join(dir, page), src.replace(OWN, () => `action="${action}"`));
    }
    const run = spawnSync(process.execPath, [join(ROOT, 'scripts/check-forms.mjs')], { cwd: dir, encoding: 'utf8' });
    return { status: run.status, output: run.stdout + run.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('the published pages pass', () => {
  const { status, output } = check();
  assert.equal(status, 0, output);
});

for (const page of ['register.html', 'contact.html']) {
  for (const action of ['https://example.org/api/form', 'https://forms.ignitecuriosity.org.example.org/api/form']) {
    test(`${page} posting to ${action} fails`, () => {
      const { status, output } = check(page, action);
      assert.equal(status, 1, output);
      assert.match(output, new RegExp(`${page}: form posts to \\S+, not to this site's own form host`));
    });
  }
}
