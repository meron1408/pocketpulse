// One-time setup of the first administrator. Run from the project folder:
//   node server/create-admin.js
import fs from 'node:fs';
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import crypto from 'node:crypto';

function stop(message) {
  console.error(message);
  process.exit(1);
}

if (!fs.existsSync('package.json')) stop('Run this from the project folder. Nothing was changed.');
if (!process.stdin.isTTY) stop('Run this in an interactive terminal. Nothing was changed.');

const { db, initDatabase, hashPassword } = await import('./database.js');
initDatabase();

const adminExists = () => db.prepare("SELECT 1 FROM users WHERE role = 'admin'").get();
const emailExists = (email) => db.prepare('SELECT 1 FROM users WHERE lower(email) = ?').get(email);

if (adminExists()) {
  console.log('An admin already exists. No accounts were changed.');
  process.exit(0);
}

let hidden = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) process.stdout.write(chunk, encoding);
    done();
  },
});
const rl = readline.createInterface({ input: process.stdin, output, terminal: true, historySize: 0 });
rl.on('SIGINT', () => stop('\nCancelled. No accounts were changed.'));

async function ask(question, secret = false) {
  hidden = false;
  const answer = rl.question(question);
  hidden = secret;
  const value = await answer;
  hidden = false;
  if (secret) process.stdout.write('\n');
  return value;
}

const email = (await ask('Admin email: ')).trim().toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) stop('Invalid email. No accounts were changed.');
if (emailExists(email)) stop('That email is already registered. No accounts were changed.');

const password = await ask('Password (12+ characters, hidden): ', true);
if (password.length < 12) stop('Password is too short. No accounts were changed.');
if (password !== (await ask('Repeat password: ', true))) stop('Passwords do not match. No accounts were changed.');
rl.close();

const { hash, salt } = hashPassword(password);

// Lock the database and check again, so two setups running at once cannot both succeed.
db.exec('BEGIN IMMEDIATE');
if (adminExists() || emailExists(email)) {
  db.exec('ROLLBACK');
  stop('An admin or this email was added meanwhile. No accounts were changed.');
}
db.prepare(`INSERT INTO users (id, name, email, password_hash, salt, role)
            VALUES (?, 'System Admin', ?, ?, ?, 'admin')`)
  .run(`usr_${crypto.randomUUID()}`, email, hash, salt);
db.exec('COMMIT');

console.log('Admin created.');
