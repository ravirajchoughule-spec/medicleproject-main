const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function check() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    const tables = await db.all("SELECT name FROM sqlite_master WHERE type='table'");
    console.log("--- Tables in SQLite ---");
    for (let t of tables) {
        console.log(`\nTable: ${t.name}`);
        const columns = await db.all(`PRAGMA table_info(${t.name})`);
        for (let col of columns) {
            console.log(`  - ${col.name} (${col.type}) ${col.notnull ? 'NOT NULL' : ''} ${col.dflt_value ? 'DEFAULT ' + col.dflt_value : ''}`);
        }
    }
    await db.close();
}

check().catch(console.error);
