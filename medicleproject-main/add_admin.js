const exe = require('./routes/connection.js');

async function addAdmin() {
    try {
        const result = await exe(`INSERT INTO userlogin (username, password) VALUES ('RAVI', )`);
        console.log('Successfully added administrator!');
        console.log(result);
    } catch (err) {
        console.error('Error adding admin:', err);
    }
}

addAdmin();
