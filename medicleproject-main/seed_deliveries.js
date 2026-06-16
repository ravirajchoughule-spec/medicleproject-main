const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function seedDeliveries() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    console.log("Inserting dummy pending deliveries...");
    
    // Ensure vendor 1 exists
    await db.run(`INSERT INTO vendor(id, name, email, contact, ttl_purchases, website, contract_start, contract_status) 
                  VALUES(1, 'Global Pharma Suppliers', 'contact@globalpharma.com', '9876543210', 0, 'www.globalpharma.com', '2026-01-01', 'active') 
                  ON CONFLICT(id) DO NOTHING`);
                  
    // Ensure a product bill exists
    await db.run(`INSERT INTO product_bill(id, vendor, idate, total, net_ttl, payment_method, payment_status) 
                  VALUES(99, 1, '2026-06-01', 500, 500, 'Bank Transfer', 'Pending') 
                  ON CONFLICT(id) DO NOTHING`);
                  
    // Insert a pending delivery
    await db.run(`INSERT INTO product(pname, packing, batchid, exp, qty, mrp, rate, amt, adddate, isexpired, party, p_billid, ordered_qty, pending_qty) 
                  VALUES('Pending Aspirin 100mg', '10x10', 'B99999', '2028-12-31', 0, 100, 80, 800, '2026-06-01', 'false', 1, 99, 500, 500)`);
                  
    console.log("Successfully inserted dummy pending delivery!");
    await db.close();
}

seedDeliveries().catch(console.error);
