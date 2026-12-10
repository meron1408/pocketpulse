// Reset the password of an EXISTING administrator. Run on the server computer,
// from the project folder:
//   node server/recover-admin.js
import fs from 'node:fs';
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!fs.existsSync('package.json')) stop('Run this from the project folder. Nothing was changed.');
if (!process.stdin.isTTY || !process.stdout.isTTY) stop('Run this in an interactive terminal. Nothing was changed.');
if (!fs.existsSync('server/adey.db')) stop('Database server/adey.db not found. Nothing was changed.');

// initDatabase() is deliberately not called: recovery must not change the schema or clean up data.
const { db, hashPassword } = await import('./database.js');

let hidden = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) process.stdout.write(chunk, encoding);
    done();
  },
});
const rl = readline.createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
rl.on('SIGINT', () => stop('\nCancelled. Nothing was changed.'));
let finished = false;
rl.on('close', () => {
  if (!finished) stop('\nInput closed. Nothing was changed.');
});

async function ask(question, secret = false) {
  hidden = false;
  const answer = rl.question(question);
  hidden = secret;
  const value = await answer;
  hidden = false;
  if (secret) process.stdout.write('\n');
  return value;
}

const findAdmin = (email) =>
  db.prepare("SELECT id, email FROM users WHERE lower(email) = ? AND role = 'admin'").all(email);

const email = (await ask('Email of the existing admin: ')).trim().toLowerCase();
const matches = findAdmin(email);
if (matches.length !== 1) stop('No single administrator has that email. Nothing was changed.');
const admin = matches[0];

const password = await ask('New password (12+ characters, hidden): ', true);
if (password.length < 12) stop('Password is too short. Nothing was changed.');
if (password !== (await ask('Repeat new password: ', true))) stop('Passwords do not match. Nothing was changed.');

console.log(`This resets the password for ${admin.email} and signs that admin out everywhere.`);
if ((await ask('Type RESET to confirm: ')) !== 'RESET') stop('Not confirmed. Nothing was changed.');
finished = true;
rl.close();

const { hash, salt } = hashPassword(password);

// Both changes succeed together or not at all.
try {
  db.exec('BEGIN IMMEDIATE');
  const updated = db
    .prepare("UPDATE users SET password_hash = ?, salt = ? WHERE id = ? AND role = 'admin'")
    .run(hash, salt, admin.id);
  if (updated.changes !== 1) throw new Error('The administrator changed during recovery.');
  const removed = db.prepare('DELETE FROM sessions WHERE user_id = ?').run(admin.id);
  db.exec('COMMIT');
  console.log(`Password reset. Sessions ended: ${removed.changes}.`);
} catch (err) {
  if (db.isTransaction) db.exec('ROLLBACK');
  stop(`Recovery failed. Nothing was changed. (${err.message})`);
}
