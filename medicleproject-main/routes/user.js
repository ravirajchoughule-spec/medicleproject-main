const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const exe = require('./connection');

const JWT_SECRET = 'online_pharmacy_customer_portal_secret_9988';

// ----------------------------------------------------
// Self-Executing DB Migrations for Customer Tables
// ----------------------------------------------------
(async () => {
    try {
        // 1. Users Table
        await exe(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            mobile VARCHAR(50) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            image VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);

        // 2. Addresses Table
        await exe(`CREATE TABLE IF NOT EXISTS user_addresses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INT NOT NULL,
            title VARCHAR(50) NOT NULL,
            address_line VARCHAR(255) NOT NULL,
            city VARCHAR(100) NOT NULL,
            state VARCHAR(100) NOT NULL,
            pincode VARCHAR(20) NOT NULL,
            is_default TINYINT(1) DEFAULT 0
        )`);

        // 3. Customer Orders Table
        await exe(`CREATE TABLE IF NOT EXISTS user_orders (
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
        )`);

        // 4. Order Line Items Table
        await exe(`CREATE TABLE IF NOT EXISTS user_order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INT NOT NULL,
            stock_id INT NOT NULL,
            pname VARCHAR(255) NOT NULL,
            qty INT NOT NULL,
            price DECIMAL(10,2) NOT NULL,
            total DECIMAL(10,2) NOT NULL
        )`);

        // 5. Saved Wishlist Table
        await exe(`CREATE TABLE IF NOT EXISTS wishlist (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INT NOT NULL,
            stock_id INT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (user_id, stock_id)
        )`);

        // 6. Customer Live Notifications Table
        await exe(`CREATE TABLE IF NOT EXISTS user_notifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INT NOT NULL,
            title VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            type VARCHAR(50) DEFAULT 'info',
            is_read TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`);

        console.log("Customer Portal MySQL tables verified/created successfully.");
    } catch (err) {
        console.error("User Schema Migration Error:", err);
    }
})();

// Helper to escape single quotes in SQL queries
function esc(str) {
    if (str === undefined || str === null) return '';
    return String(str).replace(/'/g, "''");
}

// SHA256 Password hashing helper
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// User JWT Auth Guard Middleware
function checkUser(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ success: false, message: 'Unauthenticated customer session.' });
    }

    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ success: false, message: 'Expired or invalid customer session token.' });
        }
        req.user = decoded;
        next();
    });
}

// ----------------------------------------------------
// Authentication APIs
// ----------------------------------------------------

router.post("/api/user/register", async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;
        
        if (!name || !email || !mobile || !password) {
            return res.status(400).json({ success: false, message: 'Please provide all registration fields.' });
        }

        // Check duplicates
        const existingEmail = await exe(`select id from users where email='${esc(email)}'`);
        if (existingEmail.length > 0) {
            return res.status(400).json({ success: false, message: 'Email address already registered.' });
        }

        const existingMobile = await exe(`select id from users where mobile='${esc(mobile)}'`);
        if (existingMobile.length > 0) {
            return res.status(400).json({ success: false, message: 'Mobile number already registered.' });
        }

        // Hash and insert
        const hashed = hashPassword(password);
        const regResult = await exe(`insert into users(name, email, mobile, password) values('${esc(name)}', '${esc(email)}', '${esc(mobile)}', '${hashed}')`);
        const regUserId = regResult.insertId;
        
        // Write a welcome notification in the database
        await exe(`insert into user_notifications(user_id, title, message, type) 
            values(${regUserId}, 'Welcome to Medicle Pharmacy!', 'Your customer registration is confirmed. Access physical medicines, custom order checkouts, and print tracking reports.', 'info')`);
        
        res.json({ success: true, message: 'Registration completed successfully!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/api/user/login", async (req, res) => {
    try {
        const { loginKey, password } = req.body; // loginKey can be email OR mobile number
        
        if (!loginKey || !password) {
            return res.status(400).json({ success: false, message: 'Please enter credentials.' });
        }

        const hashed = hashPassword(password);
        
        // Match email OR mobile
        const users = await exe(`select * from users where (email='${esc(loginKey)}' or mobile='${esc(loginKey)}') and password='${hashed}'`);
        
        if (users.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid credentials or wrong password.' });
        }

        const user = users[0];
        
        // Issue JWT token
        const token = jwt.sign({
            id: user.id,
            name: user.name,
            email: user.email,
            mobile: user.mobile
        }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                mobile: user.mobile,
                image: user.image
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get("/api/user/profile", checkUser, async (req, res) => {
    try {
        const profile = await exe(`select id, name, email, mobile, image, created_at from users where id='${req.user.id}'`);
        if (profile.length === 0) {
            return res.status(404).json({ success: false, message: 'Customer record not found.' });
        }
        res.json({ success: true, user: profile[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/api/user/profile/update", checkUser, async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;
        const userId = req.user.id;

        // Check email duplicate
        if (email) {
            const check = await exe(`select id from users where email='${esc(email)}' and id != ${userId}`);
            if (check.length > 0) return res.status(400).json({ success: false, message: 'Email already in use.' });
        }

        // Check mobile duplicate
        if (mobile) {
            const check = await exe(`select id from users where mobile='${esc(mobile)}' and id != ${userId}`);
            if (check.length > 0) return res.status(400).json({ success: false, message: 'Mobile already in use.' });
        }

        let query = `update users set name='${esc(name)}', email='${esc(email)}', mobile='${esc(mobile)}'`;
        
        if (password && password.trim() !== '') {
            query += `, password='${hashPassword(password)}'`;
        }

        // Handle uploaded image file if present
        if (req.files && req.files.img) {
            const filename = new Date().getTime() + "_" + req.files.img.name;
            await req.files.img.mv("public/userimage/" + filename);
            query += `, image='${filename}'`;
        }

        query += ` where id=${userId}`;
        await exe(query);

        const updated = await exe(`select id, name, email, mobile, image from users where id=${userId}`);
        res.json({ success: true, user: updated[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Medicines Catalog APIs
// ----------------------------------------------------

router.get("/api/user/medicines", async (req, res) => {
    try {
        const { search, category, sort } = req.query;
        let query = `select * from stocks where isExpired = 0`;
        
        if (search) {
            query += ` and (pname like '%${esc(search)}%' or packing like '%${esc(search)}%')`;
        }
        
        if (category && category !== 'All') {
            query += ` and (packing like '%${esc(category)}%' or pname like '%${esc(category)}%')`;
        }

        if (sort === 'low-high') {
            query += ` order by mrp asc`;
        } else if (sort === 'high-low') {
            query += ` order by mrp desc`;
        } else {
            query += ` order by id desc`;
        }

        const data = await exe(query);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get("/api/user/medicines/:id", async (req, res) => {
    try {
        const medicine = await exe(`select * from stocks where id='${req.params.id}'`);
        if (medicine.length === 0) {
            return res.status(404).json({ success: false, message: 'Medicine stock item not found.' });
        }
        res.json({ success: true, data: medicine[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Addresses APIs
// ----------------------------------------------------

router.get("/api/user/addresses", checkUser, async (req, res) => {
    try {
        const list = await exe(`select * from user_addresses where user_id='${req.user.id}' order by is_default desc, id desc`);
        res.json({ success: true, data: list });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/api/user/addresses", checkUser, async (req, res) => {
    try {
        const { title, address_line, city, state, pincode, is_default } = req.body;
        const user_id = req.user.id;

        const isDefaultVal = is_default ? 1 : 0;
        
        if (isDefaultVal === 1) {
            // Set others to non-default
            await exe(`update user_addresses set is_default = 0 where user_id=${user_id}`);
        }

        await exe(`insert into user_addresses(user_id, title, address_line, city, state, pincode, is_default) 
            values(${user_id}, '${esc(title)}', '${esc(address_line)}', '${esc(city)}', '${esc(state)}', '${esc(pincode)}', ${isDefaultVal})`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.delete("/api/user/addresses/:id", checkUser, async (req, res) => {
    try {
        await exe(`delete from user_addresses where id='${req.params.id}' and user_id='${req.user.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Wishlist APIs
// ----------------------------------------------------

router.get("/api/user/wishlist", checkUser, async (req, res) => {
    try {
        // Fetch wishlisted stocks details
        const list = await exe(`select wishlist.id as wish_id, stocks.* from wishlist 
            join stocks on wishlist.stock_id = stocks.id where wishlist.user_id = '${req.user.id}'`);
        res.json({ success: true, data: list });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/api/user/wishlist", checkUser, async (req, res) => {
    try {
        const { stock_id } = req.body;
        const user_id = req.user.id;

        const exists = await exe(`select id from wishlist where user_id=${user_id} and stock_id=${stock_id}`);
        if (exists.length > 0) {
            // Remove
            await exe(`delete from wishlist where user_id=${user_id} and stock_id=${stock_id}`);
            res.json({ success: true, status: 'removed' });
        } else {
            // Add
            await exe(`insert into wishlist(user_id, stock_id) values(${user_id}, ${stock_id})`);
            res.json({ success: true, status: 'added' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Checkout & Orders APIs
// ----------------------------------------------------

router.post("/api/user/orders", checkUser, async (req, res) => {
    try {
        const { address_id, subtotal, delivery_charges, tax, total_amount, payment_method, cartItems } = req.body;
        const user_id = req.user.id;

        if (!cartItems || cartItems.length === 0) {
            return res.status(400).json({ success: false, message: 'Cart items cannot be empty.' });
        }

        // 1. Insert order ledger
        const order = await exe(`insert into user_orders(user_id, address_id, subtotal, delivery_charges, tax, total_amount, payment_method, payment_status, order_status) 
            values(${user_id}, ${address_id}, ${subtotal}, ${delivery_charges}, ${tax}, ${total_amount}, '${esc(payment_method)}', 'Pending', 'Pending')`);

        const orderId = order.insertId;

        // 2. Insert items and decrement stocks inventory
        for (const item of cartItems) {
            await exe(`insert into user_order_items(order_id, stock_id, pname, qty, price, total) 
                values(${orderId}, ${item.id}, '${esc(item.pname)}', ${item.quantity}, ${item.mrp}, ${item.mrp * item.quantity})`);
            
            // Subtract active stocks warehouse levels
            await exe(`update stocks set qty = max(0, qty - ${item.quantity}) where id = ${item.id}`);
        }

        // Write order notification in database
        await exe(`insert into user_notifications(user_id, title, message, type) 
            values(${user_id}, 'Order Placed Successfully!', 'Order #${orderId} has been successfully registered. Please scan the QR code to confirm UPI payment.', 'order')`);

        res.json({ success: true, orderId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get("/api/user/orders", checkUser, async (req, res) => {
    try {
        const orders = await exe(`select * from user_orders where user_id='${req.user.id}' order by id desc`);
        res.json({ success: true, data: orders });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.get("/api/user/orders/:id", checkUser, async (req, res) => {
    try {
        const order = await exe(`select * from user_orders where id='${req.params.id}' and user_id='${req.user.id}'`);
        if (order.length === 0) {
            return res.status(404).json({ success: false, message: 'Order record not found.' });
        }
        
        const items = await exe(`select * from user_order_items where order_id='${req.params.id}'`);
        const address = await exe(`select * from user_addresses where id='${order[0].address_id}'`);
        
        res.json({
            success: true,
            order: order[0],
            items,
            address: address[0]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/api/user/orders/payment", checkUser, async (req, res) => {
    try {
        const { order_id, upi_txn_id, success } = req.body;
        const user_id = req.user.id;

        if (success) {
            // Transition status to paid and confirmed
            await exe(`update user_orders set payment_status='Paid', order_status='Confirmed', upi_txn_id='${esc(upi_txn_id)}' 
                where id=${order_id} and user_id=${user_id}`);
            res.json({ success: true, message: 'Payment successfully processed!' });
        } else {
            await exe(`update user_orders set payment_status='Failed', order_status='Pending' where id=${order_id} and user_id=${user_id}`);
            res.json({ success: false, message: 'Payment reported as failed.' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/api/user/orders/cancel/:id", checkUser, async (req, res) => {
    try {
        const orderId = req.params.id;
        const user_id = req.user.id;

        // Check if order is eligible for cancellation (e.g. still Pending or Confirmed)
        const order = await exe(`select * from user_orders where id=${orderId} and user_id=${user_id}`);
        if (order.length === 0) return res.status(404).json({ success: false, message: 'Order not found.' });

        const status = order[0].order_status;
        if (status === 'Shipped' || status === 'Out For Delivery' || status === 'Delivered') {
            return res.status(400).json({ success: false, message: 'Cannot cancel shipped or delivered orders.' });
        }

        // Return stocks to active inventory
        const items = await exe(`select * from user_order_items where order_id=${orderId}`);
        for (const item of items) {
            await exe(`update stocks set qty = qty + ${item.qty} where id=${item.stock_id}`);
        }

        await exe(`update user_orders set order_status='Cancelled', payment_status='Refunded' where id=${orderId}`);
        res.json({ success: true, message: 'Order has been successfully cancelled.' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Analytics APIs
// ----------------------------------------------------

router.get("/api/user/analytics", checkUser, async (req, res) => {
    try {
        const user_id = req.user.id;

        // Total spending and orders counts
        const stats = await exe(`select count(*) as total_orders, coalesce(sum(total_amount), 0) as total_spent from user_orders 
            where user_id=${user_id} and payment_status='Paid'`);

        // Spending by month logs
        const monthly = await exe(`select strftime('%m-%Y', order_date) as month, sum(total_amount) as amount 
            from user_orders where user_id=${user_id} and payment_status='Paid' group by month order by min(order_date)`);

        // Category purchasing weights (mapped from packing description terms)
        const categories = await exe(`select user_order_items.pname, sum(user_order_items.qty) as qty 
            from user_order_items join user_orders on user_order_items.order_id = user_orders.id 
            where user_orders.user_id=${user_id} and user_orders.payment_status='Paid' group by pname limit 5`);

        res.json({
            success: true,
            summary: stats[0],
            monthly,
            categories
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Customer Notifications APIs
// ----------------------------------------------------

router.get("/api/user/notifications", checkUser, async (req, res) => {
    try {
        const data = await exe(`select * from user_notifications where user_id='${req.user.id}' order by id desc`);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.post("/api/user/notifications/read-all", checkUser, async (req, res) => {
    try {
        await exe(`update user_notifications set is_read = 1 where user_id='${req.user.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

router.delete("/api/user/notifications/:id", checkUser, async (req, res) => {
    try {
        await exe(`delete from user_notifications where id='${req.params.id}' and user_id='${req.user.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = router;
