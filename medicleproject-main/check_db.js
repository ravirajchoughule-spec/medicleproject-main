const fs = require('fs');

const content = fs.readFileSync('routes/admin.js', 'utf8');
const lines = content.split('\n');

console.log("--- Mentions of user_orders in routes/admin.js ---");
lines.forEach((line, idx) => {
    if (line.includes('user_orders') || line.includes('user_order_items')) {
        console.log(`${idx + 1}: ${line.trim()}`);
    }
});
