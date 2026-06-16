const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function update() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    console.log("Updating default administrator profile image inside database.sqlite...");
    await db.run(`UPDATE userlogin SET image = 'my_photo.webp' WHERE id = 1`);
    console.log("Database update complete.");
    await db.close();
}

update().catch(console.error);
