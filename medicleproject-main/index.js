let express = require('express');
let app = express();
let path = require('path');
let bodyparser = require('body-parser');
let session = require('express-session');
let upload = require('express-fileupload');

// Setup administrative session store
app.use(session({
    secret: "medical_billing_secret_1234",
    saveUninitialized: true,
    resave: true
}));

// Setup request body parse parameters
app.use(upload());
app.use(bodyparser.json()); // Support JSON post bodies from React
app.use(bodyparser.urlencoded({ extended: true }));

// Serve static useravatar images from uploads folder
app.use(express.static("public/"));

// Load API endpoints
let admin = require('./routes/admin');
let user = require('./routes/user');
app.use("/", admin);
app.use("/", user);

// Serve compiled Vite React static production assets
app.use(express.static(path.join(__dirname, "client/dist")));

// Fallback all non-API routing paths to React Router SPA mount
app.get('*', (req, res, next) => {
    if (req.url.startsWith('/api') || req.url.startsWith('/userimage')) {
        return next();
    }
    res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

// Launch server on configured port
const PORT = 8082;
app.listen(PORT, () => {
    console.log(`Express API Server listening successfully on port ${PORT}`);
});