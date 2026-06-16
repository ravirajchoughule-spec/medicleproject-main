let express = require('express');
let route = express.Router();
var exe = require("./connection.js");

// Helper to escape single quotes for string fields in raw SQL queries
function esc(str) {
    if (str === undefined || str === null) return '';
    return String(str).replace(/'/g, "''");
}

// Middleware to check administrative session protected paths
function checkAdmin(req, res, next) {
    if (req.session.uid) {
        next();
    } else {
        res.status(401).json({ success: false, message: 'Unauthorized session credentials' });
    }
}

// Internal function to flag expired stock items dynamically
let expireMed = async () => {
    try {
        let med = await exe(`select * from stocks`);
        for (let i of med) {
            let e = new Date(i.exp).getTime();
            let n = new Date().getTime();
            let es = e / 1000;
            let em = es / 60;
            let eh = em / 60;
            let ed = eh / 24;

            let ns = n / 1000;
            let nm = ns / 60;
            let nh = nm / 60;
            let nd = nh / 24;
            
            if (Math.floor(ed - nd) <= 0) {
                await exe(`update stocks set isExpired='${1}' where id='${i.id}'`);
            }
        }
    } catch (err) {
        console.error('Failed to run dynamic expiry updates:', err);
    }
}

// ----------------------------------------------------
// Authentication REST JSON APIs
// ----------------------------------------------------

route.get("/api/check-session", async (req, res) => {
    if (req.session.uid) {
        try {
            let d = await exe(`select * from userlogin where id='${req.session.uid}'`);
            if (d.length > 0) {
                res.json({ success: true, user: d[0] });
            } else {
                res.json({ success: false });
            }
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    } else {
        res.json({ success: false });
    }
});

route.post("/api/login", async (req, res) => {
    try {
        let d = await exe(`select * from userlogin where username='${req.body.username}' and password='${req.body.password}'`);
        if (d.length == 0) {
            res.status(400).json({ success: false, message: 'Wrong username or password' });
        } else {
            req.session.uid = d[0].id;
            res.json({ success: true, user: d[0] });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.get("/api/logout", (req, res) => {
    req.session.uid = undefined;
    res.json({ success: true });
});

// ----------------------------------------------------
// Dashboard Metrics REST API
// ----------------------------------------------------

route.get("/api/dashboard", checkAdmin, async (req, res) => {
    try {
        await expireMed();
        var img = await exe(`select * from userlogin`);
        var ttl = await exe(`select count(*) as ttlcount from customer`);
        var ttp = await exe(`select count(*) as ttlparty from vendor`);
        let tsell = await exe(`select *,(select net_ttl from bill_det where bill_det.bill_id=bill.id) as exp from bill`);
        let texp = await exe(`select * from product_bill`);
        let tprof = await exe(`select * from bill where pdate='${new Date().toISOString().slice(0,10)}'`);
        
        let ttl_sell = 0;
        let ttl_exp = 0;
        let ttl_pr = 0;

        for (let i of tprof) {
            let orders = await exe(`select *,(select rate from stocks where stocks.id=order_list.product) as rate from order_list where bill_id='${i.id}'`);
            for (let j of orders) {
                let pr = Number(j.mrp || 0) - Number(j.rate || 0);
                ttl_pr = Number(ttl_pr) + Number(pr);
            }
        }

        for (let i of tsell) {
            if (i.pdate == new Date().toISOString().slice(0, 10)) {
                ttl_sell = Number(ttl_sell) + Number(i.exp || 0);
            }
        }
        for (let i of texp) {
            if (i.idate == new Date().toISOString().slice(0, 10)) {
                ttl_exp = Number(ttl_exp) + Number(i.net_ttl || 0);
            }
        }

        var data3 = await exe(`select count(*) as ttl_m from stocks where qty > 0`);
        var data4 = await exe(`select count(*) as ttl_b from bill`);
        var data5 = await exe(`select count(*) as ttlo from stocks where qty=0`);
        var data6 = await exe(`select count(*) as ttle from stocks where isExpired=1`);

        res.json({
            success: true,
            img: img[0],
            ttl: ttl[0],
            ttp: ttp[0],
            ttl_sell,
            ttl_exp,
            ttl_pr,
            ttl_med: data3[0],
            ttl_bill: data4[0],
            ttl_out: data5[0],
            ttlexp: data6[0]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Shop Settings & User Profile JSON APIs
// ----------------------------------------------------

route.get("/api/medical-details", checkAdmin, async (req, res) => {
    try {
        var data = await exe(`select * from mdetails`);
        res.json({ success: true, data: data[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/medical-details", checkAdmin, async (req, res) => {
    try {
        var d = req.body;
        await exe(`update mdetails set m_email = '${d.m_email}', m_mobile = '${d.m_mobile}', m_address = '${d.m_address}' where m_id = '1'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/update-user", checkAdmin, async (req, res) => {
    try {
        if (req.files != null && req.files.img != null) {
            req.body.image = new Date().getTime() + req.files.img.name;
            await req.files.img.mv("public/userimage/" + req.body.image);
            await exe(`update userlogin set image='${req.body.image}' where id='1'`);
        }

        await exe(`update userlogin set username='${req.body.username}', password='${req.body.password}' where id='1'`);
        let d = await exe(`select * from userlogin where id='1'`);
        res.json({ success: true, user: d[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Customer Registry JSON APIs
// ----------------------------------------------------

route.get("/api/customers", checkAdmin, async (req, res) => {
    try {
        var clist = await exe(`select * from customer`);
        res.json({ success: true, clist });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/customers", checkAdmin, async (req, res) => {
    try {
        var d = req.body;
        await exe(`insert into customer(cname, cemail, ccontact, cadd) values('${esc(d.cname)}', '${esc(d.cemail)}', '${esc(d.ccontact)}', '${esc(d.cadd)}')`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/customers/:id", checkAdmin, async (req, res) => {
    try {
        var d = req.body;
        await exe(`update customer set cname = '${esc(d.cname)}', cemail = '${esc(d.cemail)}', ccontact = '${esc(d.ccontact)}', cadd = '${esc(d.cadd)}' where cid ='${req.params.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.delete("/api/customers/:id", checkAdmin, async (req, res) => {
    try {
        await exe(`delete from customer where cid='${req.params.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Suppliers / Vendors JSON APIs
// ----------------------------------------------------

route.get("/api/parties", checkAdmin, async (req, res) => {
    try {
        let d = await exe('select * from vendor');
        res.json({ success: true, data: d });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/parties", checkAdmin, async (req, res) => {
    try {
        await exe(`insert into vendor(name, email, contact, ttl_purchases, website, contract_start, contract_end, contract_status) 
            values('${esc(req.body.name)}', '${esc(req.body.email)}', '${esc(req.body.contact)}', '${0}', '${esc(req.body.website)}', '${new Date().toISOString().slice(0,10)}', 'null', 'active')`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/parties/:id", checkAdmin, async (req, res) => {
    try {
        const { name, email, contact, website, contract_status } = req.body;
        if (contract_status === 'expire') {
            await exe(`update vendor set name='${esc(name)}', email='${esc(email)}', contact='${esc(contact)}', website='${esc(website)}', contract_status='${esc(contract_status)}', contract_end='${new Date().toISOString().slice(0,10)}' where id='${req.params.id}'`);
        } else {
            await exe(`update vendor set name='${esc(name)}', email='${esc(email)}', contact='${esc(contact)}', website='${esc(website)}', contract_status='${esc(contract_status)}' where id='${req.params.id}'`);
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.delete("/api/parties/:id", checkAdmin, async (req, res) => {
    try {
        await exe(`delete from vendor where id='${req.params.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.get("/api/parties/orders/:id", checkAdmin, async (req, res) => {
    try {
        let d = await exe(`select * from product_bill where vendor='${req.params.id}'`);
        let ven = await exe(`select * from vendor where id='${req.params.id}'`);
        res.json({ success: true, data: d, v: ven[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Stocks & Inventory JSON APIs
// ----------------------------------------------------

route.get("/api/stocks", checkAdmin, async (req, res) => {
    try {
        let stocks = await exe(`select *,(select name from vendor where vendor.id=stocks.party) as party_name from stocks`);
        res.json({ success: true, p: stocks });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.delete("/api/stocks/:id", checkAdmin, async (req, res) => {
    try {
        await exe(`delete from stocks where id='${req.params.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Purchases & Receipts JSON APIs
// ----------------------------------------------------

route.get("/api/purchases", checkAdmin, async (req, res) => {
    try {
        let p = await exe(`select *,(select name from vendor where vendor.id=product.party) as party_name from product`);
        let ttl = await exe(`select * from product_bill`);
        res.json({ success: true, p, ttl });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/purchases", checkAdmin, async (req, res) => {
    try {
        let x = req.body;
        let par = await exe(`select * from vendor where id='${x.vid}'`);
        await exe(`update vendor set ttl_purchases=${par[0].ttl_purchases + 1} where id='${x.vid}'`);
        
        let pbill = await exe(`insert into product_bill(vendor, idate, total, gst, discount, net_ttl, payment_method, payment_status, upi_id) 
            values('${x.vid}', '${x.date}', '${x.ttl}', '${x.gst}', '${x.disc}', '${x.net_ttl}', '${esc(x.payment_method || 'Cash')}', '${esc(x.payment_status || 'Paid')}', '${esc(x.upi_id || '')}')`);
        
        for (let i = 0; i < x.pname.length; i++) {
            // Escape single quotes for string fields to prevent SQL injection or syntax query failure
            const cleanPname = String(x.pname[i]).replace(/'/g, "''");
            const cleanPacking = String(x.packing[i]).replace(/'/g, "''");
            const cleanBid = String(x.bid[i]).replace(/'/g, "''");
            const itemGst = x.item_gst ? x.item_gst[i] : 0;

            // Register in product ledger with ordered and pending delivery counts
            await exe(`insert into product(pname, packing, batchid, exp, qty, mrp, rate, amt, adddate, isexpired, party, p_billid, ordered_qty, pending_qty, gst) 
                values('${cleanPname}', '${cleanPacking}', '${cleanBid}', '${x.exp[i]}', '${x.qty[i]}', '${x.mrp[i]}', '${x.rate[i]}', '${x.amt[i]}', '${new Date(x.date).toISOString().slice(0,10)}', '${false}', '${x.vid}', '${pbill.insertId}', '${x.ordered_qty[i]}', '${x.pending_qty[i]}', '${itemGst}')`);
            
            // Stocks table represents actual physical items received and ready to sell
            if (Number(x.qty[i]) > 0) {
                await exe(`insert into stocks(pname, packing, batchid, exp, qty, mrp, rate, amt, adddate, isExpired, party) 
                    values('${cleanPname}', '${cleanPacking}', '${cleanBid}', '${x.exp[i]}', '${x.qty[i]}', '${x.mrp[i]}', '${x.rate[i]}', '${x.amt[i]}', '${new Date().toISOString().slice(0,10)}', '${false}', '${x.vid}')`);
            }
        }
        res.send(pbill.insertId + "");
    } catch (err) {
        res.status(500).send(err.message);
    }
});

route.get("/api/purchases/:id", checkAdmin, async (req, res) => {
    try {
        var details = await exe(`select * from mdetails where m_id = '1'`);
        let bill_d = await exe(`select *,(select name from vendor where vendor.id=product_bill.vendor) as vname from product_bill where id='${req.params.id}'`);
        let prod = await exe(`select * from product where p_billid='${req.params.id}'`);
        res.json({
            success: true,
            b_data: bill_d[0],
            prod: prod,
            details: details[0]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.delete("/api/purchases/:id", checkAdmin, async (req, res) => {
    try {
        await exe(`delete from product where id='${req.params.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.delete("/api/purchases/bill/:bid/:vid", checkAdmin, async (req, res) => {
    try {
        await exe(`delete from product_bill where id='${req.params.bid}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Purchase Deliveries Tracking JSON APIs
// ----------------------------------------------------

route.get("/api/deliveries", checkAdmin, async (req, res) => {
    try {
        let d = await exe(`select *,(select name from vendor where vendor.id=product.party) as party_name from product where pending_qty > 0`);
        res.json({ success: true, data: d });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/deliveries/receive", checkAdmin, async (req, res) => {
    try {
        const { product_id, receive_qty } = req.body;
        let prod = await exe(`select * from product where id='${product_id}'`);
        if (prod.length === 0) {
            return res.status(400).json({ success: false, message: 'Purchase item record not found.' });
        }
        
        let p = prod[0];
        let r_qty = Number(receive_qty);
        
        if (r_qty > p.pending_qty) {
            return res.status(400).json({ success: false, message: `Cannot receive more than pending quantity (${p.pending_qty} items).` });
        }
        
        let new_received = Number(p.qty) + r_qty;
        let new_pending = Number(p.pending_qty) - r_qty;
        
        // 1. Update purchase product ledger
        await exe(`update product set qty = ${new_received}, pending_qty = ${new_pending} where id = '${product_id}'`);
        
        // 2. Increment active physical inventory (stocks)
        const cleanPname = String(p.pname).replace(/'/g, "''");
        const cleanPacking = String(p.packing).replace(/'/g, "''");
        const cleanBid = String(p.batchid).replace(/'/g, "''");

        let stock_item = await exe(`select * from stocks where pname='${cleanPname}' and batchid='${cleanBid}' and party='${p.party}'`);
        if (stock_item.length > 0) {
            await exe(`update stocks set qty = qty + ${r_qty} where id = '${stock_item[0].id}'`);
        } else {
            await exe(`insert into stocks(pname, packing, batchid, exp, qty, mrp, rate, amt, adddate, isExpired, party) 
                values('${cleanPname}', '${cleanPacking}', '${cleanBid}', '${p.exp}', '${r_qty}', '${p.mrp}', '${p.rate}', '${p.rate * r_qty}', '${new Date().toISOString().slice(0,10)}', '${false}', '${p.party}')`);
        }
        
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Sales & Checkout Invoice JSON APIs
// ----------------------------------------------------

route.get("/api/sales", checkAdmin, async (req, res) => {
    try {
        let bill = await exe('select *,(select cname from customer where customer.cid=bill.cid) as cname,(select net_ttl from bill_det where bill_det.bill_id=bill.id) as ttl from bill');
        res.json({ success: true, bill });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/sales", checkAdmin, async (req, res) => {
    try {
        let d = req.body;
        let b = await exe(`insert into bill(pdate, cid) values('${new Date().toISOString().slice(0,10)}', '${d.cid}')`);

        for (let i = 0; i < d.product.length; i++) {
            const itemGst = d.item_gst ? d.item_gst[i] : 0;
            await exe(`insert into order_list(product, bid, mrp, qty, total, bill_id, up, gst) values('${d.product[i]}', '${d.bid[i]}', '${d.mrp[i]}', '${d.qty[i]}', '${d.total[i]}', '${b.insertId}', '${d.up[i]}', '${itemGst}')`);
            let qt = await exe(`select * from stocks where id='${d.product[i]}'`);
            
            if (d.isPack[i] === 'false') {
                await exe(`update stocks set qty='${((qt[0].packing.split(" ")[0] * qt[0].qty) - d.qty[i]) / qt[0].packing.split(" ")[0]}' where id='${d.product[i]}'`);
            } else {
                await exe(`update stocks set qty='${qt[0].qty - d.qty[i]}' where id='${d.product[i]}'`);
            }
        }
        await exe(`insert into bill_det(disc, ttl, net_ttl, pmtd, psts, pmny, rmny, bill_id, gst) values('${d.discount}', '${d.ttl_amt}', '${d.net_ttl}', '${d.pmtd}', '${d.psts}', '${d.pmny}', '${d.rmny}', '${b.insertId}', '${d.gst}')`);

        res.send(b.insertId + "");
    } catch (err) {
        res.status(500).send(err.message);
    }
});

route.get("/api/sales/:id", checkAdmin, async (req, res) => {
    try {
        var details = await exe(`select * from mdetails where m_id = '1'`);
        let bill = await exe(`select * from bill where id='${req.params.id}'`);
        let cus = await exe(`select * from customer where cid='${bill[0].cid}'`);
        let med = await exe(`select *,(select pname from stocks where order_list.product=stocks.id) as pname,(select packing from stocks where order_list.product=stocks.id) as pack from order_list where bill_id='${req.params.id}'`);
        let det = await exe(`select * from bill_det where bill_id='${req.params.id}'`);
        
        res.json({
            success: true,
            bill: bill[0],
            cus: cus[0],
            med: med,
            det: det[0],
            details: details[0]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.delete("/api/sales/:id", checkAdmin, async (req, res) => {
    try {
        await exe(`delete from bill where id='${req.params.id}'`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Financial Reports JSON APIs
// ----------------------------------------------------

route.get("/api/reports/sales", checkAdmin, async (req, res) => {
    try {
        let bill = await exe(`select *, (select net_ttl from bill_det where bill_det.bill_id=bill.id) as exp, (select cname from customer where customer.cid=bill.cid) as cname from bill`);
        let bar = [];
        let lastExp = 0;
        let lastm = new Date().getMonth() - 1;
        if (lastm < 0) lastm = 11;
        let curExp = 0;

        for (let b of bill) {
            if ((new Date(b.pdate).getMonth()) == (new Date().getMonth())) {
                bar.push(b);
                curExp = Number(curExp) + (b.exp || 0);
            } else if (lastm == new Date(b.pdate).getMonth()) {
                lastExp = Number(lastExp) + (b.exp || 0);
            }
        }
        res.json({ success: true, bill: bar, lastexp: lastExp, curExp: curExp });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.get("/api/reports/expenses", checkAdmin, async (req, res) => {
    try {
        const start = req.query.start;
        const end = req.query.end;
        let query = `select *,(select name from vendor where product.party=vendor.id) as vendor from product`;
        if (start && end) {
            query += ` where adddate >= '${start}' and adddate <= '${end}'`;
        }
        let list = await exe(query);
        let bar = [];
        let lastExp = 0;
        let lastm = new Date().getMonth() - 1;
        if (lastm < 0) lastm = 11;
        let curExp = 0;

        for (let b of list) {
            if (start && end) {
                bar.push(b);
                curExp = Number(curExp) + b.amt;
            } else {
                if ((new Date(b.adddate).getMonth()) == (new Date().getMonth())) {
                    bar.push(b);
                    curExp = Number(curExp) + b.amt;
                } else if (lastm == new Date(b.adddate).getMonth()) {
                    lastExp = Number(lastExp) + b.amt;
                }
            }
        }
        res.json({ success: true, list: bar, lastexp: lastExp, curExp: curExp });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Customer Credit Ledger JSON APIs
// ----------------------------------------------------

route.get("/api/credits", checkAdmin, async (req, res) => {
    try {
        var customer = await exe(`select * from credit`);
        var c_ttl = await exe(`select sum(credit_amount) as c_ttl from cd_transaction`);
        var d_ttl = await exe(`select sum(debit_amount) as d_ttl from cd_transaction`);
        
        res.json({
            success: true,
            customer,
            c_ttl: c_ttl[0],
            d_ttl: d_ttl[0]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/credits", checkAdmin, async (req, res) => {
    try {
        var d = req.body;
        await exe(`insert into credit (c_name, c_mobile, c_add) values ('${esc(d.c_name)}','${esc(d.c_mobile)}','${esc(d.c_add)}')`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.get("/api/credits/:credit_id", checkAdmin, async (req, res) => {
    try {
        var customer = await exe(`SELECT * FROM credit where credit_id = '${req.params.credit_id}'`);
        var allcust = await exe(`select * from cd_transaction where credit_id = '${req.params.credit_id}'`);
        var sum = await exe(`select sum(credit_amount) as c_amount from cd_transaction where credit_id = '${req.params.credit_id}'`);
        var sum1 = await exe(`select sum(debit_amount) as d_amount from cd_transaction where credit_id = '${req.params.credit_id}'`);
        
        res.json({
            success: true,
            data: customer[0],
            allcust,
            c_amount: sum[0],
            d_amount: sum1[0]
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/credits/add-value", checkAdmin, async (req, res) => {
    try {
        var d = req.body;
        await exe(`insert into cd_transaction (credit_id, note, credit_amount, date, debit_amount) 
            values ('${d.credit_id}', '${esc(d.note)}', '${d.credit_amount}', '${new Date().toISOString().slice(0,10)}', '${d.debit_amount}')`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Note Memos & Notifications JSON APIs
// ----------------------------------------------------

route.get("/api/notes", checkAdmin, async (req, res) => {
    try {
        let d = await exe(`select * from notes`);
        let got = 0, give = 0;
        let noti = [];
        
        for (let i of d) {
            if (i.payment_type == 'true') {
                got = Number(got) + Number(i.amount);
                if (new Date(i.notify).toISOString().slice(0, 10) == new Date().toISOString().slice(0, 10)) {
                    noti.push(i);
                }
            } else if (i.payment_type == 'false') {
                give = Number(give) + Number(i.amount);
                if (new Date(i.notify).toISOString().slice(0, 10) == new Date().toISOString().slice(0, 10)) {
                    noti.push(i);
                }
            }
        }
        res.json({ success: true, data: d, got, give, noti });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/notes", checkAdmin, async (req, res) => {
    try {
        let d = req.body;
        await exe(`insert into notes(name, mobile, person, address, payment_type, amount, notify, note, isRead) 
            values('${esc(d.name)}', '${esc(d.mobile)}', '${esc(d.person)}', '${esc(d.add)}', '${d.payment_type}', '${d.amount}', '${d.notification}', '${esc(d.note)}', 'false')`);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// Admin Online Customer Orders APIs
// ----------------------------------------------------

route.get("/api/admin/customer-orders", checkAdmin, async (req, res) => {
    try {
        const data = await exe(`select user_orders.*, users.name as customer_name, users.email as customer_email, users.mobile as customer_mobile 
            from user_orders left join users on user_orders.user_id = users.id order by user_orders.id desc`);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.get("/api/admin/customer-orders/pending-count", checkAdmin, async (req, res) => {
    try {
        const countRes = await exe(`select count(*) as count from user_orders where order_status='Pending'`);
        res.json({ success: true, count: countRes[0].count });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.get("/api/admin/customer-orders/:id", checkAdmin, async (req, res) => {
    try {
        const orderId = req.params.id;
        const order = await exe(`select user_orders.*, users.name as customer_name, users.email as customer_email, users.mobile as customer_mobile 
            from user_orders left join users on user_orders.user_id = users.id where user_orders.id = '${orderId}'`);
        
        if (order.length === 0) {
            return res.status(404).json({ success: false, message: 'Order record not found.' });
        }
        
        const items = await exe(`select * from user_order_items where order_id='${orderId}'`);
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

route.post("/api/admin/customer-orders/update-status", checkAdmin, async (req, res) => {
    try {
        const { order_id, order_status } = req.body;
        
        // 1. Fetch current order info
        const order = await exe(`select * from user_orders where id=${order_id}`);
        if (order.length === 0) {
            return res.status(404).json({ success: false, message: 'Order not found.' });
        }
        
        const currentStatus = order[0].order_status;
        const userId = order[0].user_id;

        if (currentStatus === 'Cancelled') {
            return res.status(400).json({ success: false, message: 'Cannot update status of a cancelled order.' });
        }

        if (order_status === 'Cancelled') {
            // Handle return of stocks to inventory
            const items = await exe(`select * from user_order_items where order_id=${order_id}`);
            for (const item of items) {
                await exe(`update stocks set qty = qty + ${item.qty} where id=${item.stock_id}`);
            }
            await exe(`update user_orders set order_status='Cancelled', payment_status='Refunded' where id=${order_id}`);
            
            // Insert notification
            await exe(`insert into user_notifications(user_id, title, message, type) 
                values(${userId}, 'Order Cancelled & Refunded', 'Your order #${order_id} has been cancelled by the administrator. Any payment was marked for refund.', 'warning')`);
        } else {
            let paymentStatus = order[0].payment_status;
            if (order_status === 'Confirmed' || order_status === 'Delivered') {
                paymentStatus = 'Paid';
            }
            
            await exe(`update user_orders set order_status='${esc(order_status)}', payment_status='${paymentStatus}' where id=${order_id}`);
            
            // Prepare appropriate message
            let title = 'Order Status Updated';
            let msg = `Your order #${order_id} has been transitioned to status: ${order_status}.`;
            let type = 'info';

            if (order_status === 'Confirmed') {
                title = 'Order Confirmed!';
                msg = `Admin has verified your payment receipt and confirmed order #${order_id}.`;
                type = 'success';
            } else if (order_status === 'Shipped') {
                title = 'Order Handed to Courier!';
                msg = `Your prescription package for order #${order_id} has been packed and handed to our courier partner.`;
                type = 'order';
            } else if (order_status === 'Delivered') {
                title = 'Order Delivered successfully!';
                msg = `Your package for order #${order_id} has been dropped at your destination. Thank you for choosing Medicle!`;
                type = 'success';
            }

            await exe(`insert into user_notifications(user_id, title, message, type) 
                values(${userId}, '${esc(title)}', '${esc(msg)}', '${type}')`);
        }

        res.json({ success: true, message: 'Order status updated successfully!' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ----------------------------------------------------
// System Administrators Management APIs
// ----------------------------------------------------

route.get("/api/admin_users", checkAdmin, async (req, res) => {
    try {
        let users = await exe(`select id, username, image from userlogin`);
        res.json({ success: true, users });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.post("/api/admin_users", checkAdmin, async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ success: false, message: 'Username and password required' });
        }
        
        let check = await exe(`select id from userlogin where username='${esc(username)}'`);
        if (check.length > 0) {
            return res.status(400).json({ success: false, message: 'Username already exists' });
        }

        let result = await exe(`insert into userlogin(username, password) values('${esc(username)}', '${esc(password)}')`);
        res.json({ success: true, message: 'Administrator added successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.put("/api/admin_users/:id", checkAdmin, async (req, res) => {
    try {
        const id = req.params.id;
        const { username, password } = req.body;
        
        let check = await exe(`select id from userlogin where username='${esc(username)}' and id != ${id}`);
        if (check.length > 0) {
            return res.status(400).json({ success: false, message: 'Username already in use by another admin' });
        }

        let query = `update userlogin set username='${esc(username)}'`;
        if (password && password.trim() !== '') {
            query += `, password='${esc(password)}'`;
        }
        query += ` where id=${id}`;
        
        await exe(query);
        res.json({ success: true, message: 'Administrator updated successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

route.delete("/api/admin_users/:id", checkAdmin, async (req, res) => {
    try {
        const id = Number(req.params.id);
        if (id === 1) {
            return res.status(403).json({ success: false, message: 'The primary system administrator cannot be deleted.' });
        }
        if (id === req.session.uid) {
            return res.status(403).json({ success: false, message: 'You cannot delete your own active account.' });
        }
        
        await exe(`delete from userlogin where id=${id}`);
        res.json({ success: true, message: 'Administrator deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

module.exports = route;