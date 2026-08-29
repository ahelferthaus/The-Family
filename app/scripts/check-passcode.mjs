#!/usr/bin/env node
/**
 * Checks the passcode module. Run with `npm run check:passcode`.
 *
 * This app has no test runner, and adding one to verify a single module would
 * be a heavier decision than it deserves. Node 22.6+ strips TypeScript types on
 * import, so the real module runs here with no build step and no dependency.
 *
 * Why this file exists at all: everything else in this app is visible. If a
 * chore renders wrong you see it. A passcode that silently accepts the wrong
 * input, or quietly stores plaintext, looks exactly like one that works. These
 * are the properties that have to be asserted rather than eyeballed.
 */

import {
  hashPasscode,
  validatePasscode,
  verifyPasscode,
} from '../src/lib/passcode.ts';

let failures = 0;
let total = 0;

function check(name, actual, expected) {
  const ok = actual === expected;
  total += 1;
  if (!ok) failures += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${ok ? '' : ` — got ${actual}, wanted ${expected}`}`);
}

const record = await hashPasscode('7391');

// The basics: the right code opens the section and nothing else does.
check('correct passcode verifies', await verifyPasscode('7391', record), true);
check('wrong passcode rejected', await verifyPasscode('7392', record), false);
check('empty passcode rejected', await verifyPasscode('', record), false);
check('prefix of the passcode rejected', await verifyPasscode('739', record), false);

// The one that matters most, because it would never show on screen.
check('plaintext is never stored', JSON.stringify(record).includes('7391'), false);

// Per-member salt. Without it, two members who pick the same code are visibly
// the same in storage, which tells a curious sibling exactly what to type.
const second = await hashPasscode('7391');
check('same code produces a different salt', record.salt === second.salt, false);
check('same code produces a different hash', record.hash === second.hash, false);
check('both records still verify', await verifyPasscode('7391', second), true);

// Guard rails on what may be chosen.
check('too-short code rejected', validatePasscode('123') !== null, true);
check('repeated-digit code rejected', validatePasscode('1111') !== null, true);
check('common code rejected', validatePasscode('1234') !== null, true);
check('reasonable code accepted', validatePasscode('7391'), null);
check('long passphrase accepted', validatePasscode('kitchen-table-2026'), null);

// Verification reads the iteration count from the stored record. If it used the
// current constant instead, raising the work factor later would lock out every
// member who set a code before the change.
check(
  'a record with a different iteration count does not verify',
  await verifyPasscode('7391', { ...record, iterations: 1000 }),
  false,
);

console.log(
  failures === 0
    ? `\nAll ${total} checks passed.`
    : `\n${failures} of ${total} check(s) failed.`,
);
process.exit(failures === 0 ? 0 : 1);
