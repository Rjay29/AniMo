const assert = require('node:assert/strict');
const { mkdtemp, rm } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { afterEach, test } = require('node:test');
const { createClient } = require('@libsql/client');
const { migrateLocalDatabases } = require('../scripts/migrate-local-to-turso');

const temporaryDirectories = [];

async function createDatabaseFixture() {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'animo-turso-migration-test-'));
  temporaryDirectories.push(directory);

  const users = createClient({ url: 'file::memory:' });
  await users.executeMultiple(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT NOT NULL UNIQUE);
    CREATE TABLE profiles (user_id INTEGER PRIMARY KEY REFERENCES users(id), details BLOB);
    CREATE INDEX users_username_idx ON users(username);
    INSERT INTO users (id, username) VALUES (9, 'example-user');
    INSERT INTO profiles (user_id, details) VALUES (9, x'001122');
  `);

  const listings = createClient({ url: 'file::memory:' });
  await listings.executeMultiple(`
    CREATE TABLE listings (id TEXT PRIMARY KEY, data TEXT NOT NULL);
    INSERT INTO listings (rowid, id, data) VALUES (42, 'item-1', 'preserved');
  `);

  const ai = createClient({ url: 'file::memory:' });
  await ai.executeMultiple(`
    CREATE TABLE knowledge_records (id INTEGER PRIMARY KEY, content TEXT NOT NULL);
    INSERT INTO knowledge_records (id, content) VALUES (3, 'answer');
  `);

  return {
    directory,
    sourceClients: { users, listings, ai }
  };
}

afterEach(async () => {
  for (const directory of temporaryDirectories.splice(0)) {
    await rm(directory, { recursive: true, force: true });
  }
});

test('copies table schemas, rows, indexes, and BLOB values into an empty database', async () => {
  const { directory, sourceClients } = await createDatabaseFixture();
  const target = createClient({ url: 'file::memory:' });
  try {
    const summary = await migrateLocalDatabases({
      dataDirectory: directory,
      projectRoot: path.resolve(__dirname, '..'),
      sourceClients,
      targetClient: target,
      apply: true
    });

    assert.equal(summary.totalRows, 4);
    assert.deepEqual(
      (await target.execute('SELECT id, username FROM users')).rows.map((row) => [row.id, row.username]),
      [[9, 'example-user']]
    );
    assert.equal(
      Buffer.from((await target.execute('SELECT details FROM profiles')).rows[0].details).toString('hex'),
      '001122'
    );
    assert.equal((await target.execute({
      sql: 'SELECT rowid FROM listings WHERE id = ?',
      args: ['item-1']
    })).rows[0].rowid, 42);
    assert.equal((await target.execute(
      "SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'index' AND name = 'users_username_idx'"
    )).rows[0].count, 1);
    assert.equal((await target.execute('PRAGMA foreign_key_check')).rows.length, 0);
  } finally {
    target.close();
    for (const source of Object.values(sourceClients)) source.close();
  }
});

test('refuses to write into a non-empty target database', async () => {
  const { directory, sourceClients } = await createDatabaseFixture();
  const target = createClient({ url: 'file::memory:' });
  await target.execute('CREATE TABLE preexisting_data (value TEXT)');

  try {
    await assert.rejects(
      migrateLocalDatabases({
        dataDirectory: directory,
        projectRoot: path.resolve(__dirname, '..'),
        sourceClients,
        targetClient: target,
        apply: true
      }),
      /Turso database is not empty/
    );

    assert.equal((await target.execute(
      "SELECT COUNT(*) AS count FROM sqlite_master WHERE type = 'table' AND name = 'users'"
    )).rows[0].count, 0);
  } finally {
    target.close();
    for (const source of Object.values(sourceClients)) source.close();
  }
});
