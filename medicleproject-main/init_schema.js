const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function init() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    console.log("Initializing SQLite Database Schema...");

    // Admin Users
    await db.exec(`
        CREATE TABLE IF NOT EXISTS userlogin (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            password TEXT,
            image TEXT
        );
    `);

    // Insert default admin if not exists
    const adminExists = await db.get(`SELECT * FROM userlogin WHERE id=1`);
    if (!adminExists) {
        await db.run(`INSERT INTO userlogin (id, username, password, image) VALUES (1, 'admin', 'admin', 'my_photo.webp')`);
    }

    // Medical details
    await db.exec(`
        CREATE TABLE IF NOT EXISTS mdetails (
            m_id INTEGER PRIMARY KEY AUTOINCREMENT,
            m_email TEXT,
            m_mobile TEXT,
            m_address TEXT
        );
    `);
    const mdetailsExists = await db.get(`SELECT * FROM mdetails WHERE m_id=1`);
    if (!mdetailsExists) {
        await db.run(`INSERT INTO mdetails (m_id, m_email, m_mobile, m_address) VALUES (1, 'admin@store.com', '0000000000', 'Store Address')`);
    }

    await db.exec(`
        CREATE TABLE IF NOT EXISTS customer (
            cid INTEGER PRIMARY KEY AUTOINCREMENT,
            cname TEXT,
            cemail TEXT,
            ccontact TEXT,
            cadd TEXT
        );

        CREATE TABLE IF NOT EXISTS vendor (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT,
            contact TEXT,
            ttl_purchases INTEGER,
            website TEXT,
            contract_start TEXT,
            contract_end TEXT,
            contract_status TEXT
        );

        CREATE TABLE IF NOT EXISTS product_bill (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vendor INTEGER,
            idate TEXT,
            total REAL,
            gst REAL,
            discount REAL,
            net_ttl REAL,
            payment_method TEXT DEFAULT 'Cash',
            payment_status TEXT DEFAULT 'Paid',
            upi_id TEXT DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS product (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pname TEXT,
            packing TEXT,
            batchid TEXT,
            exp TEXT,
            qty INTEGER,
            mrp REAL,
            rate REAL,
            amt REAL,
            adddate TEXT,
            isexpired TEXT,
            party INTEGER,
            p_billid INTEGER,
            ordered_qty INTEGER DEFAULT 0,
            pending_qty INTEGER DEFAULT 0,
            gst REAL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS stocks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pname TEXT,
            packing TEXT,
            batchid TEXT,
            exp TEXT,
            qty REAL,
            mrp REAL,
            rate REAL,
            amt REAL,
            adddate TEXT,
            isExpired TEXT,
            party INTEGER,
            gst REAL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS bill (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            pdate TEXT,
            cid INTEGER
        );

        CREATE TABLE IF NOT EXISTS bill_det (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            disc REAL,
            ttl REAL,
            net_ttl REAL,
            pmtd TEXT,
            psts TEXT,
            pmny REAL,
            rmny REAL,
            bill_id INTEGER,
            gst REAL
        );

        CREATE TABLE IF NOT EXISTS order_list (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product INTEGER,
            bid TEXT,
            mrp REAL,
            qty REAL,
            total REAL,
            bill_id INTEGER,
            up REAL,
            gst REAL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS credit (
            credit_id INTEGER PRIMARY KEY AUTOINCREMENT,
            c_name TEXT,
            c_mobile TEXT,
            c_add TEXT
        );

        CREATE TABLE IF NOT EXISTS cd_transaction (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            credit_id INTEGER,
            note TEXT,
            credit_amount REAL,
            date TEXT,
            debit_amount REAL
        );

        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            mobile TEXT,
            person TEXT,
            address TEXT,
            payment_type TEXT,
            amount REAL,
            notify TEXT,
            note TEXT,
            isRead TEXT
        );
    `);

    // We also run the user.js schema here to ensure they exist on startup
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            mobile VARCHAR(50) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            image VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        CREATE TABLE IF NOT EXISTS user_addresses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INT NOT NULL,
            title VARCHAR(50) NOT NULL,
            address_line VARCHAR(255) NOT NULL,
            city VARCHAR(100) NOT NULL,
            state VARCHAR(100) NOT NULL,
            pincode VARCHAR(20) NOT NULL,
            is_default TINYINT(1) DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS user_orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INT NOT NULL,
            address_id INT NOT NULL,
            order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            subtotal DECIMAL(10,2) NOT NULL,
            delivery_charges DECIMAL(10,2) NOT NULL,
            tax DECIMAL(10,2) NOT NULL,
            total_amount DECIMAL(10,2) NOT NULL,
            payment_method VARCHAR(50) NOT NULL,
            payment_status VARCHAR(50) DEFAULT 'Pending',
            order_status VARCHAR(50) DEFAULT 'Pending',
            upi_txn_id VARCHAR(100) NULL
        );
        CREATE TABLE IF NOT EXISTS user_order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INT NOT NULL,
            stock_id INT NOT NULL,
            pname VARCHAR(255) NOT NULL,
            qty INT NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            total DECIMAL(10,2) NOT NULL
        );
        CREATE TABLE IF NOT EXISTS wishlist (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INT NOT NULL,
            stock_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (user_id, stock_id)
        );
        CREATE TABLE IF NOT EXISTS user_notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INT NOT NULL,
            title VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            type VARCHAR(50) DEFAULT 'info',
            is_read TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `);

    console.log("Schema initialized successfully.");
    await db.close();
}

init().catch(console.error);
