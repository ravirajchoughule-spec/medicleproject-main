const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function seed() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    console.log("Clearing existing stocks to re-seed cleanly...");
    await db.run(`DELETE FROM stocks`);

    console.log("Seeding medicines with properly categorized names into stocks table...");

    const medicines = [
        // Tablets
        { pname: "Paracetamol 500mg Tablet", packing: "10x10", mrp: 50, rate: 40 },
        { pname: "Ibuprofen 400mg Tablet", packing: "10x10", mrp: 60, rate: 45 },
        { pname: "Cetirizine 10mg Tablet", packing: "10x10", mrp: 35, rate: 25 },
        { pname: "Azithromycin 500mg Tablet", packing: "5x3", mrp: 150, rate: 120 },
        { pname: "Aspirin 75mg Tablet", packing: "14x1", mrp: 30, rate: 20 },
        { pname: "Atorvastatin 10mg Tablet", packing: "10x10", mrp: 140, rate: 110 },
        { pname: "Amlodipine 5mg Tablet", packing: "10x10", mrp: 75, rate: 60 },
        { pname: "Losartan 50mg Tablet", packing: "10x10", mrp: 85, rate: 70 },
        
        // Capsules
        { pname: "Amoxicillin 250mg Capsule", packing: "10x10", mrp: 120, rate: 100 },
        { pname: "Omeprazole 20mg Capsule", packing: "10x10", mrp: 80, rate: 65 },
        { pname: "Pantoprazole 40mg Capsule", packing: "10x10", mrp: 95, rate: 75 },
        { pname: "Vitamin B Complex Capsule", packing: "10x10", mrp: 50, rate: 40 },
        { pname: "Fish Oil 1000mg Capsule", packing: "30x1", mrp: 300, rate: 250 },
        { pname: "Doxycycline 100mg Capsule", packing: "10x10", mrp: 110, rate: 90 },

        // Syrups
        { pname: "Cough Relief Syrup", packing: "100ml Bottle", mrp: 85, rate: 70 },
        { pname: "Paracetamol Paediatric Syrup", packing: "60ml Bottle", mrp: 40, rate: 30 },
        { pname: "Ambroxol Expectorant Syrup", packing: "100ml Bottle", mrp: 90, rate: 75 },
        { pname: "Antacid Digestion Syrup", packing: "200ml Bottle", mrp: 120, rate: 100 },
        { pname: "Multivitamin Syrup", packing: "200ml Bottle", mrp: 150, rate: 125 },
        { pname: "Lactulose Solution Syrup", packing: "150ml Bottle", mrp: 180, rate: 150 },

        // Ointments
        { pname: "Diclofenac Pain Relief Ointment", packing: "30g Tube", mrp: 65, rate: 50 },
        { pname: "Clotrimazole Anti-Fungal Ointment", packing: "20g Tube", mrp: 55, rate: 45 },
        { pname: "Mupirocin Antibacterial Ointment", packing: "15g Tube", mrp: 120, rate: 100 },
        { pname: "Hydrocortisone Skin Ointment", packing: "15g Tube", mrp: 85, rate: 70 },
        { pname: "Silver Sulfadiazine Burn Ointment", packing: "50g Tube", mrp: 95, rate: 80 },
        { pname: "Povidone Iodine Ointment", packing: "20g Tube", mrp: 45, rate: 35 }
    ];

    const today = new Date().toISOString().split('T')[0];

    for (let i = 0; i < medicines.length; i++) {
        const m = medicines[i];
        const batchid = "B" + Math.floor(Math.random() * 100000).toString().padStart(5, '0');
        const expYear = new Date().getFullYear() + Math.floor(Math.random() * 3) + 1;
        const exp = expYear + "-12-31";
        const qty = Math.floor(Math.random() * 50) + 10;
        const amt = qty * m.rate;
        const isExpired = "0";
        const party = 1;

        await db.run(
            `INSERT INTO stocks (pname, packing, batchid, exp, qty, mrp, rate, amt, adddate, isExpired, party) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [m.pname, m.packing, batchid, exp, qty, m.mrp, m.rate, amt, today, isExpired, party]
        );
    }

    console.log(`Successfully added ${medicines.length} categorized medicines.`);
    await db.close();
}

seed().catch(console.error);
