
const express = require('express');
const session = require('express-session');
const path = require('path');
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const {
    getEquipmentStatus,
    canApproveBorrowing
} = require('./logic');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'equipment-system-development-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 1000 * 60 * 60 * 2
    }
}));

app.use(express.static(path.join(__dirname, '../app')));

// Authentication middleware
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({ error: 'Please log in first.' });
    }
    next();
}

function requirePersonnel(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'Personnel') {
        return res.status(403).json({ error: 'Personnel access required.' });
    }
    next();
}

function requireStudent(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'Student') {
        return res.status(403).json({ error: 'Student access required.' });
    }
    next();
}


function updateEquipmentStatus(equipmentId) {
    const item = db.prepare(`
        SELECT available_quantity, status
        FROM equipment
        WHERE equipment_id = ?
    `).get(equipmentId);

    if (!item) return;

    const status = getEquipmentStatus(
        item.available_quantity,
        item.status
    );

    db.prepare(`
        UPDATE equipment
        SET status = ?
        WHERE equipment_id = ?
    `).run(status, equipmentId);
}


// Home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../app/index.html'));
});

// JSON endpoint 1
app.get('/api/status', (req, res) => {
    res.json({
        status: 'success',
        message: 'Laboratory Equipment Borrowing System is running.'
    });
});

// JSON endpoint 2
app.get('/api/info', (req, res) => {
    const equipmentCount = db.prepare(
        'SELECT COUNT(*) AS total FROM equipment'
    ).get().total;

    res.json({
        system: 'Laboratory Equipment Borrowing and Monitoring System',
        version: '1.0.0',
        totalEquipment: equipmentCount
    });
});

// LOGIN
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            error: 'Email and password are required.'
        });
    }

    const user = db.prepare(
        'SELECT * FROM users WHERE email = ?'
    ).get(email.trim().toLowerCase());

    if (!user || !bcrypt.compareSync(password, user.password)) {
        return res.status(401).json({
            error: 'Invalid email or password.'
        });
    }

    req.session.regenerate((err) => {
        if (err) {
            return res.status(500).json({
                error: 'Could not create login session.'
            });
        }

        req.session.user = {
            user_id: user.user_id,
            full_name: user.full_name,
            email: user.email,
            role: user.role
        };

        res.json({
            message: 'Login successful.',
            user: req.session.user
        });
    });
});

// CURRENT USER
app.get('/api/me', requireLogin, (req, res) => {
    res.json(req.session.user);
});

// LOGOUT
app.post('/api/logout', requireLogin, (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed.' });
        }

        res.clearCookie('connect.sid');
        res.json({ message: 'Logged out successfully.' });
    });
});

// VIEW EQUIPMENT AND SEARCH
app.get('/api/equipment', requireLogin, (req, res) => {
    const search = (req.query.search || '').trim();

    const equipment = db.prepare(`
        SELECT * FROM equipment
        WHERE equipment_name LIKE ?
        ORDER BY equipment_name
    `).all(`%${search}%`);

    res.json(equipment);
});

// ADD EQUIPMENT
app.post('/api/equipment', requirePersonnel, (req, res) => {
    const { equipment_name, description, quantity, status } = req.body;

    if (!equipment_name || !Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).json({
            error: 'Valid equipment name and non-negative quantity are required.'
        });
    }

    const allowedStatuses = ['Available', 'Unavailable', 'Under Maintenance'];

if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid equipment status.' });
}

const finalStatus = quantity === 0 ? 'Unavailable' : status;

    const result = db.prepare(`
        INSERT INTO equipment
        (equipment_name, description, quantity, available_quantity, status)
        VALUES (?, ?, ?, ?, ?)
    `).run(
        equipment_name.trim(),
        description || '',
        quantity,
        quantity,
        finalStatus
    );

    res.status(201).json({
        message: 'Equipment added successfully.',
        equipment_id: result.lastInsertRowid
    });
});

// UPDATE EQUIPMENT
app.put('/api/equipment/:id', requirePersonnel, (req, res) => {
    const id = Number(req.params.id);
    const { equipment_name, description, quantity, status } = req.body;

    const allowedStatuses = ['Available', 'Unavailable', 'Under Maintenance'];

if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid equipment status.' });
}

    const item = db.prepare(
        'SELECT * FROM equipment WHERE equipment_id = ?'
    ).get(id);

    if (!item) {
        return res.status(404).json({ error: 'Equipment not found.' });
    }

    if (
        !equipment_name ||
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        quantity < item.quantity - item.available_quantity
    ) {
        return res.status(400).json({
            error: 'Invalid details. Quantity cannot be less than the borrowed quantity.'
        });
    }

    const available = status === 'Under Maintenance' ? 0 : quantity - (item.quantity - item.available_quantity);
    const finalStatus =
    available === 0 && status === 'Available'
        ? 'Unavailable'
        : status;

    db.prepare(`
        UPDATE equipment
        SET equipment_name = ?,
            description = ?,
            quantity = ?,
            available_quantity = ?,
            status = ?
        WHERE equipment_id = ?
    `).run(
        equipment_name.trim(),
        description || '',
        quantity,
        available,
        finalStatus,
        id
    );

    res.json({ message: 'Equipment updated successfully.' });
});

// DELETE EQUIPMENT
app.delete('/api/equipment/:id', requirePersonnel, (req, res) => {
    const id = Number(req.params.id);

    const item = db.prepare(
        'SELECT * FROM equipment WHERE equipment_id = ?'
    ).get(id);

    if (!item) {
        return res.status(404).json({ error: 'Equipment not found.' });
    }

    try {
        db.prepare(
            'DELETE FROM equipment WHERE equipment_id = ?'
        ).run(id);

        res.json({ message: 'Equipment deleted successfully.' });
    } catch (error) {
        res.status(409).json({
            error: 'Equipment cannot be deleted because it has borrowing records.'
        });
    }
});

// SUBMIT BORROWING REQUEST
app.post('/api/borrow', requireStudent, (req, res) => {
    const { equipment_id, quantity, return_date, purpose } = req.body;

    if (
        !Number.isInteger(Number(equipment_id)) ||
        !Number.isInteger(quantity) ||
        quantity <= 0 ||
        !return_date ||
        !purpose ||
        !Number.isFinite(Date.parse(return_date))
    ) {
        return res.status(400).json({
            error: 'Please provide valid equipment, quantity, purpose, and return date.'
        });
    }

    const equipment = db.prepare(
        'SELECT * FROM equipment WHERE equipment_id = ?'
    ).get(Number(equipment_id));

    if (!equipment || equipment.available_quantity < quantity) {
        return res.status(400).json({
            error: 'Equipment is unavailable or has insufficient quantity.'
        });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (return_date < today) {
        return res.status(400).json({
            error: 'Return date cannot be in the past.'
        });
    }

    const result = db.prepare(`
        INSERT INTO borrowing
        (user_id, equipment_id, quantity, borrow_date, return_date, status, purpose)
        VALUES (?, ?, ?, ?, ?, 'Pending', ?)
    `).run(
        req.session.user.user_id,
        Number(equipment_id),
        quantity,
        today,
        return_date,
        purpose.trim()
    );

    res.status(201).json({
        message: 'Borrowing request submitted.',
        borrowing_id: result.lastInsertRowid
    });
});

// VIEW BORROWING REQUESTS
app.get('/api/borrowings', requireLogin, (req, res) => {
    let requests;

    if (req.session.user.role === 'Personnel') {
        requests = db.prepare(`
            SELECT b.*, u.full_name, e.equipment_name
            FROM borrowing b
            JOIN users u ON b.user_id = u.user_id
            JOIN equipment e ON b.equipment_id = e.equipment_id
            ORDER BY b.borrowing_id DESC
        `).all();
    } else {
        requests = db.prepare(`
            SELECT b.*, u.full_name, e.equipment_name
            FROM borrowing b
            JOIN users u ON b.user_id = u.user_id
            JOIN equipment e ON b.equipment_id = e.equipment_id
            WHERE b.user_id = ?
            ORDER BY b.borrowing_id DESC
        `).all(req.session.user.user_id);
    }

    res.json(requests);
});

// APPROVE BORROWING REQUEST
app.patch('/api/borrowings/:id/approve', requirePersonnel, (req, res) => {
    const id = Number(req.params.id);

    const approve = db.transaction(() => {
        const request = db.prepare(
            'SELECT * FROM borrowing WHERE borrowing_id = ?'
        ).get(id);

        if (!request || request.status !== 'Pending') {
            throw new Error('Request not found or already processed.');
        }

        const equipment = db.prepare(
            'SELECT * FROM equipment WHERE equipment_id = ?'
        ).get(request.equipment_id);

        if (!canApproveBorrowing(request, equipment)) {
    throw new Error('Insufficient available equipment or invalid request.');
}

        db.prepare(`
            UPDATE borrowing SET status = 'Approved'
            WHERE borrowing_id = ?
        `).run(id);

        db.prepare(`
            UPDATE equipment
            SET available_quantity = available_quantity - ?
            WHERE equipment_id = ?
        `).run(request.quantity, request.equipment_id);

        updateEquipmentStatus(request.equipment_id);
    });

    try {
        approve();
        res.json({ message: 'Borrowing request approved.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// REJECT BORROWING REQUEST
app.patch('/api/borrowings/:id/reject', requirePersonnel, (req, res) => {
    const id = Number(req.params.id);

    const result = db.prepare(`
        UPDATE borrowing
        SET status = 'Rejected'
        WHERE borrowing_id = ? AND status = 'Pending'
    `).run(id);

    if (!result.changes) {
        return res.status(400).json({
            error: 'Request not found or already processed.'
        });
    }

    res.json({ message: 'Borrowing request rejected.' });
});

// RETURN EQUIPMENT
app.patch('/api/borrowings/:id/return', requirePersonnel, (req, res) => {
    const id = Number(req.params.id);

    const returnEquipment = db.transaction(() => {
        const request = db.prepare(
            'SELECT * FROM borrowing WHERE borrowing_id = ?'
        ).get(id);

        if (!request || !['Approved', 'Overdue'].includes(request.status)) {
            throw new Error('Request cannot be returned.');
        }

        db.prepare(`
            UPDATE borrowing SET status = 'Returned'
            WHERE borrowing_id = ?
        `).run(id);

        db.prepare(`
            UPDATE equipment
            SET available_quantity = MIN(quantity, available_quantity + ?)
            WHERE equipment_id = ?
        `).run(request.quantity, request.equipment_id);

        updateEquipmentStatus(request.equipment_id);
    });

    try {
        returnEquipment();
        res.json({ message: 'Equipment returned successfully.' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// SUMMARY
app.get('/api/summary', requirePersonnel, (req, res) => {
    const totalEquipment = db.prepare(
        'SELECT COUNT(*) AS total FROM equipment'
    ).get().total;

    const pendingRequests = db.prepare(
        "SELECT COUNT(*) AS total FROM borrowing WHERE status = 'Pending'"
    ).get().total;

    const approvedRequests = db.prepare(
        "SELECT COUNT(*) AS total FROM borrowing WHERE status = 'Approved'"
    ).get().total;

    res.json({
        totalEquipment,
        pendingRequests,
        approvedRequests
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});


