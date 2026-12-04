const { createClient } = require('@libsql/client');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');

const dataDirectory = resolve(process.env.ANIMO_DATA_DIR || resolve(__dirname, '..', 'data'));
const remoteUrl = process.env.TURSO_DATABASE_URL?.trim();
const remoteToken = process.env.TURSO_AUTH_TOKEN?.trim();

if (Boolean(remoteUrl) !== Boolean(remoteToken)) {
  throw new Error('Set both TURSO_DATABASE_URL and TURSO_AUTH_TOKEN, or leave both unset for local SQLite files.');
}

if (!remoteUrl) mkdirSync(dataDirectory, { recursive: true });

const remoteClient = remoteUrl
  ? createClient({ url: remoteUrl, authToken: remoteToken })
  : null;
const clients = new Set(remoteClient ? [remoteClient] : []);

function createDatabase(name) {
  const client = remoteClient || createClient({ url: `file:${resolve(dataDirectory, `${name}.sqlite`)}` });
  clients.add(client);

  return {
    exec: async (sql) => client.executeMultiple(sql),
    batch: async (statements) => client.batch(statements, 'write'),
    prepare: (sql) => ({
      all: async (...args) => (await client.execute({ sql, args })).rows,
      get: async (...args) => (await client.execute({ sql, args })).rows[0],
      run: async (...args) => {
        const result = await client.execute({ sql, args });
        return {
          changes: result.rowsAffected,
          lastInsertRowid: result.lastInsertRowid === undefined ? undefined : Number(result.lastInsertRowid)
        };
      }
    })
  };
}

function closeDatabases() {
  for (const client of clients) client.close();
  clients.clear();
}

module.exports = {
  createDatabase,
  closeDatabases,
  dataDirectory,
  isRemote: Boolean(remoteUrl)
};
