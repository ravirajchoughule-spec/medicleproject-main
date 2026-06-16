const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

let dbPromise = open({
    filename: './database.sqlite',
    driver: sqlite3.Database
});

async function exe(query) {
    const db = await dbPromise;
    // For SELECT queries, return all rows
    if (query.trim().toUpperCase().startsWith('SELECT') || query.trim().toUpperCase().startsWith('SHOW') || query.trim().toUpperCase().startsWith('PRAGMA')) {
        return await db.all(query);
    } else {
        // For INSERT/UPDATE/DELETE/ALTER
        const result = await db.run(query);
        // Simulate mysql return object partially if needed, but returning result is often enough
        result.insertId = result.lastID;
        return result;
    }
}

module.exports = exe;