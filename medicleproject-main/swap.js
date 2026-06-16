const fs = require('fs');

function swapAddPurchase() {
    let c = fs.readFileSync('client/src/pages/AddPurchase.jsx', 'utf8');
    let p1 = c.indexOf('<div style={{ display: \'grid\', gridTemplateColumns: \'repeat(auto-fit, minmax(280px, 1fr))\', gap: \'24px\', marginBottom: \'24px\' }}>');
    let p2 = c.indexOf('{/* Dynamic Items Panel */}');
    let p3 = c.indexOf('<div style={{ marginTop: \'32px\', display: \'flex\', justifyContent: \'flex-end\', gap: \'16px\' }}>');
    
    if (p1 !== -1 && p2 !== -1 && p3 !== -1) {
        let topGrid = c.substring(p1, p2);
        let itemsPanel = c.substring(p2, p3);
        // Add marginBottom to itemsPanel to separate it from topGrid
        itemsPanel = itemsPanel.replace('className="card"', 'className="card" style={{ marginBottom: "24px" }}');
        // Remove marginBottom from topGrid
        topGrid = topGrid.replace('marginBottom: \'24px\' }}>', 'marginBottom: \'0\' }}>');
        
        c = c.substring(0, p1) + itemsPanel + topGrid + c.substring(p3);
        fs.writeFileSync('client/src/pages/AddPurchase.jsx', c);
        console.log('AddPurchase swapped');
    } else {
        console.log('AddPurchase markers not found');
    }
}

function swapBillingPage() {
    let c = fs.readFileSync('client/src/pages/BillingPage.jsx', 'utf8');
    let p1 = c.indexOf('<div style={{ display: \'grid\', gridTemplateColumns: \'repeat(auto-fit, minmax(280px, 1fr))\', gap: \'24px\', marginBottom: \'24px\' }}>');
    let p2 = c.indexOf('{/* Invoice builders rows */}');
    let p3 = c.indexOf('<div style={{ marginTop: \'32px\', display: \'flex\', justifyContent: \'flex-end\', gap: \'16px\' }}>');
    
    if (p1 !== -1 && p2 !== -1 && p3 !== -1) {
        let topGrid = c.substring(p1, p2);
        let itemsPanel = c.substring(p2, p3);
        // Add marginBottom to itemsPanel to separate it from topGrid
        itemsPanel = itemsPanel.replace('style={{ marginTop: \'24px\' }}', 'style={{ marginBottom: \'24px\' }}');
        // Remove marginBottom from topGrid
        topGrid = topGrid.replace('marginBottom: \'24px\' }}>', 'marginBottom: \'0\' }}>');
        
        c = c.substring(0, p1) + itemsPanel + topGrid + c.substring(p3);
        fs.writeFileSync('client/src/pages/BillingPage.jsx', c);
        console.log('BillingPage swapped');
    } else {
        console.log('BillingPage markers not found');
    }
}

swapAddPurchase();
swapBillingPage();
