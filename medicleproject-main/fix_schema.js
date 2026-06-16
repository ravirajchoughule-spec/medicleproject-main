const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function fix() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    console.log("Dropping conflicting user tables...");
    const tables = [
        'users',
        'user_addresses',
        'user_orders',
        'user_order_items',
        'wishlist',
        'user_notifications'
    ];

    for (let t of tables) {
        await db.run(`DROP TABLE IF EXISTS ${t}`);
        console.log(`Dropped ${t}`);
    }

    console.log("Tables dropped. The server will recreate them with the correct schema automatically.");
    await db.close();
}

fix().catch(console.error);
