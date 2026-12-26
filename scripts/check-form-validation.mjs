#!/usr/bin/env node
// The register and contact forms check visitor text in the visitor's own tab, so a slow regular
// expression there hangs the page. validate.js 0.13.1 has such expressions in its email and url
// validators (CVE-2020-26308) and no fixed release, so the forms use their own linear patterns
// through its format validator (Curiosity-Corp/ignite-curiosity#38). This runs the real library
// and the real form scripts.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const FIELDS = [
  { script: 'js/custom.contact.validate.js', field: 'email', kind: 'email' },
  { script: 'js/custom.register.validate.js', field: 'Email', kind: 'email' },
  { script: 'js/custom.register.validate.js', field: 'Resume', kind: 'url' },
];
const MESSAGE = { email: 'is not a valid email', url: 'is not a valid url' };

function load(script) {
  const element = { addEventListener() {} };
  const context = vm.createContext({ document: { querySelectorAll: () => [], querySelector: () => element } });
  for (const file of ['js/validate.min.js', script]) vm.runInContext(readFileSync(file, 'utf8'), context, { filename: file });
  return { validate: context.validate, constraints: vm.runInContext('constraints', context) };
}

// What the form says about one value in one field: the error list, or undefined.
function check({ validate, constraints }, field, value) {
  return validate({ [field]: value }, { [field]: constraints[field] }, { fullMessages: false })?.[field];
}

// Values that make a backtracking expression slow, short ones first.
function hostile(n) {
  return [
    'a@[1.1.1.a:' + '\\'.repeat(n),
    'a@' + 'a'.repeat(n) + '!',
    'a@' + 'a.'.repeat(n) + '!',
    'a.'.repeat(n) + '!',
    '"' + '\\a'.repeat(n),
    'http://' + 'aaaaaaaa.'.repeat(n) + '!',
    'http://' + 'a-'.repeat(n) + '!',
    'http://' + ':'.repeat(n) + '@' + 'a'.repeat(n),
    'http://' + '@'.repeat(n) + ' ',
    'http://a.com/' + '/'.repeat(n) + ' ',
  ];
}

if (process.argv[2] === '--hostile') {
  for (const { script, field } of FIELDS) {
    const form = load(script);
    for (const n of [40, 2000, 100000]) for (const value of hostile(n)) check(form, field, value);
  }
  process.exit(0);
}

const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };

// Both lists must get the same answer from the form as from the library's own validator,
// so nothing changes for the addresses and links people really type.
const CORPUS = {
  email: {
    good: ['a@b.co', 'first.last@example.org', 'first+tag@mail.sub-domain.example.co.uk', "o'brien_{x}@example.io",
      'UPPER@EXAMPLE.COM', 'n@xn--bcher-kva.example', 'a@1.example', 'a@b--c.de'],
    bad: ['a', 'a@', '@b.co', 'a@b', 'a b@c.de', 'a..b@c.de', '.a@c.de', 'a.@c.de', 'a@-b.de', 'a@b-.de', 'a@b..de',
      'a@b.de.', ' a@b.de', 'a@b.de ', 'a@@b.de', 'é@example.com'],
  },
  url: {
    good: ['http://example.com', 'https://drive.google.com/file/d/1AbC_dEf-9/view?usp=sharing',
      'https://www.dropbox.com/s/abc/My_Resume.pdf?dl=0', 'https://contoso.sharepoint.com/:b:/g/personal/x/EaB?e=1#p=2',
      'HTTPS://EXAMPLE.COM', 'https://user:pw@example.com:8080/a', 'https://1drv.ms/b/s!AbC', 'http://8.8.8.8/cv.pdf',
      'https://bücher.example/lebenslauf', 'https://a-b.c--d.example.museum?x=1'],
    bad: ['example.com', 'www.example.com/cv', 'ftp://example.com/cv', 'https://', 'https://localhost/cv',
      'http://10.0.0.1/', 'http://127.0.0.1/', 'http://192.168.1.4/', 'http://172.16.0.1/', 'http://169.254.1.1/',
      'http://256.1.1.1/', 'https://example', 'https://-a.com', 'https://a-.com', 'https://a..com', 'https://example.c',
      'https://example.com:1/', 'https://exa mple.com', 'https://example.com/a b', ' https://example.com'],
  },
};

for (const { script, field, kind } of FIELDS) {
  const where = script + ' ' + field;
  const form = load(script);
  const rules = form.constraints[field];
  expect(!('email' in rules) && !('url' in rules), where + ': still runs the library\'s email or url validator');
  for (const [list, values] of Object.entries(CORPUS[kind])) {
    for (const value of values) {
      const got = check(form, field, value);
      const library = form.validate.single(value, { [kind]: true });
      expect(Boolean(library) === (list === 'bad'), where + ': corpus error, the library disagrees about ' + JSON.stringify(value));
      if (list === 'good') expect(got === undefined, where + ': rejects ' + JSON.stringify(value));
      else expect(got?.join() === MESSAGE[kind], where + ': ' + JSON.stringify(value) + ' gives ' + JSON.stringify(got));
    }
  }
  // The library turns an empty form field into null before any validator runs.
  const empty = check(form, field, null);
  if (kind === 'url') expect(empty === undefined, where + ': the optional field rejects an empty value');
  else expect(empty?.length === 1, where + ': an empty value must say only that it is required');
}

const probe = spawnSync(process.execPath, [fileURLToPath(import.meta.url), '--hostile'], { timeout: 30000, encoding: 'utf8' });
expect(probe.status === 0, 'hostile input did not finish in 30 s: ' + (probe.error?.code ?? probe.stderr));

if (errors.length) {
  for (const e of errors) console.error('ERROR: ' + e);
  process.exit(1);
}
console.log('OK: the form email and link checks are linear and agree with the library on ordinary values');
