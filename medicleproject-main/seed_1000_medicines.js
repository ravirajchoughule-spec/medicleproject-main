const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

async function seed() {
    const db = await open({
        filename: './database.sqlite',
        driver: sqlite3.Database
    });

    // Make sure gst column exists in stocks before seeding
    try {
        await db.run("ALTER TABLE stocks ADD COLUMN gst REAL DEFAULT 0");
        console.log("Added gst column to stocks table successfully.");
    } catch (e) {
        // Column already exists, ignore
    }

    console.log("Clearing existing stock and product tables to re-seed 1000+ medicines cleanly...");
    await db.run(`DELETE FROM stocks`);
    await db.run(`DELETE FROM product`);

    // Lists for generation
    const ingredients = [
        "Paracetamol", "Ibuprofen", "Amoxicillin", "Atorvastatin", "Metformin", 
        "Amlodipine", "Losartan", "Omeprazole", "Pantoprazole", "Cetirizine", 
        "Levocetirizine", "Gabapentin", "Azithromycin", "Albuterol", "Prednisone", 
        "Montelukast", "Lisinopril", "Simvastatin", "Ciprofloxacin", "Clopidogrel", 
        "Furosemide", "Duloxetine", "Ranitidine", "Famotidine", "Sildenafil", 
        "Tamsulosin", "Meloxicam", "Tramadol", "Carvedilol", "Spironolactone", 
        "Clindamycin", "Diclofenac", "Clotrimazole", "Mupirocin", "Hydrocortisone", 
        "Vitamin D3", "Vitamin C", "Folic Acid", "Calcium Carbonate", "Glimepiride"
    ];

    const brandPrefixes = [
        "Al", "Apo", "Bio", "Cip", "Cur", "Dr", "Eko", "Fit", "Gen", "Hel", 
        "Ind", "Jon", "Kop", "Life", "Med", "Nat", "Oxi", "Phar", "Rx", "Sun", 
        "Tri", "Uni", "Val", "Win", "Zen", "Zyd", "Cad", "Tor", "Lup", "Auro"
    ];

    const forms = [
        { type: "Tablet", packing: "10 Tab", gst: 12.0 },
        { type: "Tablet", packing: "15 Tab", gst: 12.0 },
        { type: "Capsule", packing: "10 Cap", gst: 12.0 },
        { type: "Capsule", packing: "30 Cap", gst: 12.0 },
        { type: "Syrup", packing: "100ml Bottle", gst: 12.0 },
        { type: "Syrup", packing: "200ml Bottle", gst: 12.0 },
        { type: "Ointment", packing: "15g Tube", gst: 12.0 },
        { type: "Ointment", packing: "30g Tube", gst: 12.0 }
    ];

    const strengths = ["5mg", "10mg", "20mg", "50mg", "100mg", "250mg", "500mg", "650mg", "1000mg"];

    console.log("Generating 1000+ distinct medicine records...");

    const today = new Date().toISOString().split('T')[0];
    let insertedCount = 0;
    
    // Generate systematically to achieve 1000+ combinations
    for (let ing of ingredients) {
        for (let prefix of brandPrefixes) {
            // Select a strength and a form based on simple modulo index rules to make it varied and realistic
            const strIndex = (ing.length + prefix.length) % strengths.length;
            const formIndex = (ing.charCodeAt(0) + prefix.charCodeAt(0)) % forms.length;

            const strength = strengths[strIndex];
            const form = forms[formIndex];

            // Build distinct medicine brand name
            const pname = `${prefix}${ing.slice(0, 4)} ${strength} ${form.type}`;

            // Generate unique batch ID
            const batchid = "B" + Math.floor(10000 + Math.random() * 90000).toString();
            
            // Expiry date (e.g. 2027 to 2029)
            const expYear = new Date().getFullYear() + Math.floor(Math.random() * 3) + 2;
            const expMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
            const exp = `${expYear}-${expMonth}-28`;

            // Quantities
            const qty = Math.floor(Math.random() * 180) + 30; // 30 to 210 in stock

            // Pricing - realistic MRP and purchase rate
            // Base MRP on strength and form
            const baseMrp = (form.type === "Syrup" || form.type === "Ointment") 
                ? (Math.floor(Math.random() * 120) + 70) 
                : (Math.floor(Math.random() * 60) + 20);
            
            const mrp = parseFloat(baseMrp.toFixed(2));
            const rate = parseFloat((mrp * 0.75).toFixed(2)); // rate is always lower (e.g. 75% of MRP)
            const amt = parseFloat((qty * rate).toFixed(2));

            const isExpired = "0";
            const party = 1; // Default Supplier ID

            // 1. Insert into stocks (physical stock inventory)
            await db.run(
                `INSERT INTO stocks (pname, packing, batchid, exp, qty, mrp, rate, amt, adddate, isExpired, party, gst) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [pname, form.packing, batchid, exp, qty, mrp, rate, amt, today, isExpired, party, form.gst]
            );

            // 2. Insert into product ledger (purchase registry)
            await db.run(
                `INSERT INTO product (pname, packing, batchid, exp, qty, mrp, rate, amt, adddate, isexpired, party, p_billid, ordered_qty, pending_qty, gst) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [pname, form.packing, batchid, exp, qty, mrp, rate, amt, today, "false", party, 1, qty, 0, form.gst]
            );

            insertedCount++;
        }
    }

    console.log(`Successfully generated and seeded ${insertedCount} medicines with correct GST (12% standard rates)!`);
    await db.close();
}

seed().catch(console.error);
