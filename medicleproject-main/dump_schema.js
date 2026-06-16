const mysql = require('mysql');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'medical_db'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting: ' + err.stack);
    process.exit(1);
  }
  console.log('Connected to MySQL.');

  connection.query('SHOW TABLES', (error, results) => {
    if (error) throw error;

    let tables = results.map(row => Object.values(row)[0]);
    if (tables.length === 0) {
        console.log("No tables found.");
        process.exit(0);
    }

    let dumped = 0;
    tables.forEach(table => {
        connection.query(`SHOW CREATE TABLE ${table}`, (e, res) => {
            if (e) throw e;
            console.log(res[0]['Create Table'] + ';\n');
            dumped++;
            if (dumped === tables.length) {
                process.exit(0);
            }
        });
    });
  });
});
