const { execFileSync } = require('node:child_process');
const { existsSync, readdirSync } = require('node:fs');
const path = require('node:path');
const { createClient } = require('@libsql/client');

const databaseNames = ['users', 'listings', 'ai'];
const batchSize = 50;

function quoteIdentifier(identifier) {
  return `"${identifier.replaceAll('"', '""')}"`;
}

function getRowidColumn(table, columns) {
  if (/WITHOUT\s+ROWID/i.test(table.sql)) return null;
  if (columns.some((column) => column.pk && (column.type || '').trim().toUpperCase() === 'INTEGER')) return null;

  const columnNames = new Set(columns.map((column) => column.name.toLowerCase()));
  const rowidName = ['rowid', '_rowid_', 'oid'].find((name) => !columnNames.has(name));
  if (!rowidName) {
    throw new Error(`Migration stopped: ${table.name} hides every SQLite rowid alias.`);
  }
  let alias = '__animo_migration_rowid__';
  while (columnNames.has(alias)) alias = `_${alias}`;
  return { name: rowidName, alias };
}

function countFiles(directory) {
  if (!existsSync(directory)) return 0;
  return readdirSync(directory, { withFileTypes: true }).reduce((total, entry) => {
    const entryPath = path.join(directory, entry.name);
    return total + (entry.isDirectory() ? countFiles(entryPath) : 1);
  }, 0);
}

async function validateLocalMedia(sources, dataDirectory, projectRoot) {
  const uploads = countFiles(path.join(dataDirectory, 'uploads'));
  const farmerDocuments = countFiles(path.join(dataDirectory, 'farmer-documents'));
  if (uploads || farmerDocuments) {
    throw new Error(
      `Migration stopped: found ${uploads} local upload file(s) and ${farmerDocuments} farmer document file(s). ` +
      'These files need a separate verified media migration before deployment.'
    );
  }

  const staticReferences = new Set();
  for (const source of sources) {
    const queries = source.name === 'listings'
      ? [['listings', 'image_path']]
      : source.name === 'users'
        ? [['profiles', 'profile_picture']]
        : [];
    for (const [tableName, columnName] of queries) {
      if (!source.objects.some((object) => object.type === 'table' && object.name === tableName)) continue;
      const columns = (await source.client.execute(`PRAGMA table_info(${quoteIdentifier(tableName)})`))
        .rows.map((column) => column.name);
      if (!columns.includes(columnName)) continue;
      const sql = `SELECT ${quoteIdentifier(columnName)} AS image FROM ${quoteIdentifier(tableName)}`;
      for (const row of (await source.client.execute(sql)).rows) {
        if (typeof row.image !== 'string' || !row.image.startsWith('/shared/assets/')) continue;
        const frontendRoot = path.resolve(projectRoot, 'frontend');
        const file = path.resolve(frontendRoot, `.${row.image}`);
        if (!file.startsWith(`${frontendRoot}${path.sep}`) || !existsSync(file)) {
          throw new Error('Migration stopped: a referenced static image is missing from frontend assets.');
        }
        staticReferences.add(path.relative(projectRoot, file).replaceAll('\\', '/'));
      }
    }
  }

  if (staticReferences.size) {
    let trackedFiles;
    try {
      trackedFiles = new Set(execFileSync(
        'git',
        ['ls-files', '--', 'frontend/shared/assets'],
        { cwd: projectRoot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
      ).split(/\r?\n/).filter(Boolean));
    } catch {
      throw new Error('Migration stopped: Git could not verify that referenced images will be deployed.');
    }
    const untrackedCount = [...staticReferences].filter((file) => !trackedFiles.has(file)).length;
    if (untrackedCount) {
      throw new Error(
        `Migration stopped: ${untrackedCount} referenced image file(s) are not tracked by Git and would not deploy.`
      );
    }
  }
}

async function migrateLocalDatabases({
  dataDirectory,
  projectRoot = path.resolve(__dirname, '..'),
  sourceClients,
  targetClient,
  adminUsername,
  apply = false
}) {
  if (apply && !targetClient) throw new Error('A Turso client is required when applying the migration.');
  const sources = [];
  const ownsSourceClients = !sourceClients;
  try {
    for (const name of databaseNames) {
      let client;
      if (sourceClients) {
        client = sourceClients[name];
        if (!client) throw new Error(`Source client is missing for the ${name} database.`);
      } else {
        const file = path.join(dataDirectory, `${name}.sqlite`);
        if (!existsSync(file)) throw new Error(`Local database is missing: data/${name}.sqlite`);
        client = createClient({ url: `file:${file}` });
      }
      sources.push({ name, client });
    }

    if (adminUsername) {
      const username = adminUsername.trim().toLowerCase();
      const configured = (await sources[0].client.execute({
        sql: 'SELECT role FROM users WHERE lower(username) = ?',
        args: [username]
      })).rows[0];
      if (configured && configured.role !== 'admin') {
        throw new Error('Migration stopped: ANIMO_ADMIN_USERNAME belongs to a non-admin account in the local database.');
      }
    }

    const schemaObjects = [];
    const tableDetails = [];
    for (const source of sources) {
      const objects = (await source.client.execute(`
        SELECT type, name, tbl_name, sql
        FROM sqlite_master
        WHERE type IN ('table', 'index', 'view', 'trigger')
          AND name NOT LIKE 'sqlite_%'
        ORDER BY type, name
      `)).rows.filter((row) => row.sql);
      source.objects = objects;
      schemaObjects.push(...objects.map((object) => ({ ...object, source: source.name })));

      const tables = objects.filter((object) => object.type === 'table');
      for (const table of tables) {
        const count = Number((await source.client.execute(
          `SELECT COUNT(*) AS count FROM ${quoteIdentifier(table.name)}`
        )).rows[0].count);
        const columns = (await source.client.execute(
          `PRAGMA table_info(${quoteIdentifier(table.name)})`
        )).rows;
        const foreignKeys = (await source.client.execute(
          `PRAGMA foreign_key_list(${quoteIdentifier(table.name)})`
        )).rows;
        const violations = (await source.client.execute(
          `PRAGMA foreign_key_check(${quoteIdentifier(table.name)})`
        )).rows.length;
        if (violations) {
          throw new Error(`Migration stopped: ${source.name}.${table.name} has ${violations} foreign-key violation(s).`);
        }
        tableDetails.push({
          source,
          table,
          count,
          columns: columns.map((column) => column.name),
          rowidColumn: getRowidColumn(table, columns),
          foreignKeys
        });
      }
    }

    const objectNames = new Set();
    for (const object of schemaObjects) {
      const key = object.name.toLowerCase();
      if (objectNames.has(key)) {
        throw new Error(`Migration stopped: source schemas contain a colliding object named "${object.name}".`);
      }
      objectNames.add(key);
    }

    await validateLocalMedia(sources, dataDirectory, projectRoot);

    let targetObjects = [];
    if (targetClient) {
      targetObjects = (await targetClient.execute(`
        SELECT name FROM sqlite_master
        WHERE type IN ('table', 'index', 'view', 'trigger')
          AND name NOT LIKE 'sqlite_%'
      `)).rows;
      if (targetObjects.length) {
        throw new Error(
          'Migration stopped: the Turso database is not empty. Use a new empty database; this script never overwrites remote data.'
        );
      }
    }

    const totalRows = tableDetails.reduce((total, table) => total + table.count, 0);
    const summary = {
      databases: sources.map((source) => ({
        name: source.name,
        tables: source.objects.filter((object) => object.type === 'table').length,
        rows: tableDetails.filter((table) => table.source === source).reduce((total, table) => total + table.count, 0)
      })),
      totalRows,
      targetEmpty: targetClient ? targetObjects.length === 0 : null
    };
    if (!apply) return summary;

    for (const object of schemaObjects.filter((item) => item.type === 'table')) {
      await targetClient.execute(object.sql);
    }
    for (const object of schemaObjects.filter((item) => item.type === 'index')) {
      await targetClient.execute(object.sql);
    }

    const tableByName = new Map(tableDetails.map((detail) => [detail.table.name.toLowerCase(), detail]));
    const dependencies = new Map();
    for (const detail of tableDetails) {
      const refs = new Set();
      for (const key of detail.foreignKeys) {
        const referenced = key.table.toLowerCase();
        if (!tableByName.has(referenced)) {
          throw new Error(`Migration stopped: ${detail.table.name} references a table missing from the source databases.`);
        }
        if (referenced === detail.table.name.toLowerCase()) {
          throw new Error(`Migration stopped: self-referencing table ${detail.table.name} needs a manual migration.`);
        }
        refs.add(referenced);
      }
      dependencies.set(detail.table.name.toLowerCase(), refs);
    }

    const pending = new Set(tableDetails.map((table) => table.table.name.toLowerCase()));
    const orderedTables = [];
    while (pending.size) {
      const ready = [...pending].filter((name) =>
        [...dependencies.get(name)].every((dependency) => !pending.has(dependency))
      );
      if (!ready.length) throw new Error('Migration stopped: source tables contain cyclic foreign-key dependencies.');
      for (const name of ready) {
        pending.delete(name);
        orderedTables.push(tableByName.get(name));
      }
    }

    for (const detail of orderedTables) {
      const rowidSelect = detail.rowidColumn
        ? `${quoteIdentifier(detail.rowidColumn.name)} AS ${quoteIdentifier(detail.rowidColumn.alias)}, `
        : '';
      const rows = (await detail.source.client.execute(
        `SELECT ${rowidSelect}* FROM ${quoteIdentifier(detail.table.name)}`
      )).rows;
      if (!detail.columns.length || !rows.length) continue;
      const insertColumns = detail.rowidColumn
        ? [detail.rowidColumn.name, ...detail.columns]
        : detail.columns;
      const columnsSql = insertColumns.map(quoteIdentifier).join(', ');
      const placeholders = insertColumns.map(() => '?').join(', ');
      const sql = `INSERT INTO ${quoteIdentifier(detail.table.name)} (${columnsSql}) VALUES (${placeholders})`;
      for (let offset = 0; offset < rows.length; offset += batchSize) {
        const statements = rows.slice(offset, offset + batchSize).map((row) => ({
          sql,
          args: detail.rowidColumn
            ? [row[detail.rowidColumn.alias], ...detail.columns.map((column) => row[column])]
            : detail.columns.map((column) => row[column])
        }));
        await targetClient.batch(statements, 'write');
      }
    }

    for (const object of schemaObjects.filter((item) => item.type === 'view' || item.type === 'trigger')) {
      await targetClient.execute(object.sql);
    }

    for (const detail of tableDetails) {
      const targetCount = Number((await targetClient.execute(
        `SELECT COUNT(*) AS count FROM ${quoteIdentifier(detail.table.name)}`
      )).rows[0].count);
      if (targetCount !== detail.count) {
        throw new Error(`Migration verification failed for ${detail.source.name}.${detail.table.name}.`);
      }
    }
    const targetViolations = (await targetClient.execute('PRAGMA foreign_key_check')).rows.length;
    if (targetViolations) {
      throw new Error(`Migration verification found ${targetViolations} foreign-key violation(s) in Turso.`);
    }
    return summary;
  } finally {
    if (ownsSourceClients) {
      for (const source of sources) await source.client.close();
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.length === 1 && args[0] === '--apply';
  if (args.length && !apply && !(args.length === 1 && args[0] === '--dry-run')) {
    throw new Error('Usage: node scripts/migrate-local-to-turso.js [--dry-run|--apply]');
  }
  try {
    process.loadEnvFile(path.resolve(__dirname, '..', '.env'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  let targetClient;
  if (apply) {
    const url = process.env.TURSO_DATABASE_URL?.trim();
    const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
    if (!url || !authToken) throw new Error('Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in your private local .env file.');
    if (!url.startsWith('libsql://') && !url.startsWith('https://')) {
      throw new Error('TURSO_DATABASE_URL must be a remote Turso/libSQL URL.');
    }
    targetClient = createClient({ url, authToken });
  }

  try {
    const summary = await migrateLocalDatabases({
      dataDirectory: path.resolve(process.env.ANIMO_DATA_DIR || path.resolve(__dirname, '..', 'data')),
      targetClient,
      adminUsername: process.env.ANIMO_ADMIN_USERNAME,
      apply
    });
    for (const database of summary.databases) {
      console.log(`${database.name}: ${database.tables} tables, ${database.rows} rows`);
    }
    console.log(`Total local records checked: ${summary.totalRows}`);
    if (apply) {
      console.log('Migration completed and row counts verified. The local databases were not changed.');
    } else {
      console.log('Dry run only. No data was written. Use --apply with an empty Turso database to migrate.');
    }
  } finally {
    if (targetClient) await targetClient.close();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(`Turso migration failed: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { migrateLocalDatabases };
