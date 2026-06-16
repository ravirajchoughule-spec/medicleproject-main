const fs = require("fs");

function swapAddPurchase() {
    let c = fs.readFileSync("client/src/pages/AddPurchase.jsx", "utf8");
    let p1 = c.indexOf("<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '24px' }}>");
    let p2 = c.indexOf("{/* Dynamic Items Panel */}");
    let p3 = c.indexOf("<button\n            type=\"submit\"\n            disabled={saving}");
    
    if (p1 !== -1 && p2 !== -1 && p3 !== -1) {
        let topGrid = c.substring(p1, p2);
        
        // Remove the topGrid from its original place
        let beforeGrid = c.substring(0, p1);
        let afterGrid = c.substring(p2);
        
        let newC = beforeGrid + afterGrid;
        
        // Now insert topGrid before p3 inside the new string
        let newP3 = newC.indexOf("<button\n            type=\"submit\"\n            disabled={saving}");
        
        let finalC = newC.substring(0, newP3) + topGrid + newC.substring(newP3);
        fs.writeFileSync("client/src/pages/AddPurchase.jsx", finalC);
        console.log("AddPurchase swapped");
    } else {
        console.log("AddPurchase markers not found");
    }
}

function swapBillingPage() {
    let c = fs.readFileSync("client/src/pages/BillingPage.jsx", "utf8");
    let p1 = c.indexOf("<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '24px' }}>");
    let p2 = c.indexOf("{/* Invoice builders rows */}");
    let p3 = c.indexOf("<button\n            type=\"submit\"\n            disabled={saving}");
    
    if (p1 !== -1 && p2 !== -1 && p3 !== -1) {
        let topGrid = c.substring(p1, p2);
        
        let beforeGrid = c.substring(0, p1);
        let afterGrid = c.substring(p2);
        
        let newC = beforeGrid + afterGrid;
        
        let newP3 = newC.indexOf("<button\n            type=\"submit\"\n            disabled={saving}");
        
        let finalC = newC.substring(0, newP3) + topGrid + newC.substring(newP3);
        fs.writeFileSync("client/src/pages/BillingPage.jsx", finalC);
        console.log("BillingPage swapped");
    } else {
        console.log("BillingPage markers not found");
    }
}

swapAddPurchase();
swapBillingPage();
